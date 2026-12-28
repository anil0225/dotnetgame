import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import {
  ALL_DISTRICT_IDS,
  DISTRICTS,
  DISTRICT_MAP,
  RECALL_CARD_MAP,
} from '../data/districts';
import {
  applySm2Review,
  createInitialCardState,
  getEffectiveNow,
  MS_PER_DAY,
  ReviewQuality,
} from '../engine/sm2';
import { sfx } from '../engine/sfx';
import { smartMergeStates } from '../engine/snapshot';
import { DistrictId, DistrictProgress, PlayerState, Tier } from '../types/game';

const STORAGE_KEY = 'dotnetquest3d_v1_state';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createInitialPlayerState(): PlayerState {
  const now = Date.now();
  const districts = {} as Record<DistrictId, DistrictProgress>;
  for (const d of DISTRICTS) {
    districts[d.id] = {
      districtId: d.id,
      unlocked: d.prerequisites.length === 0,
      simulatorCompleted: false,
      completedMissionIds: [],
      bestAccuracy: 0,
    };
  }
  return {
    schemaVersion: 1,
    playerName: 'DotNet Explorer',
    createdAt: now,
    updatedAt: now,
    xp: 0,
    streakDays: 1,
    lastActiveDate: todayIso(),
    placementCompleted: false,
    placementTier: null,
    welcomeDismissed: false,
    defeatedBossTiers: [],
    earnedToolIds: [],
    forgeCoins: 0,
    bestCrisisScore: 0,
    interviewsPassed: 0,
    notes: {},
    districts,
    reviews: {},
    settings: {
      soundEnabled: true,
      lowGraphics: false,
      freeRoam: false,
      simulatedDaysOffset: 0,
    },
  };
}

function hydrateState(): PlayerState {
  const fallback = createInitialPlayerState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    if (!parsed || parsed.schemaVersion !== 1) return fallback;

    const mergedDistricts = { ...fallback.districts };
    for (const id of ALL_DISTRICT_IDS) {
      if (parsed.districts?.[id]) {
        mergedDistricts[id] = {
          ...fallback.districts[id],
          ...parsed.districts[id],
          completedMissionIds: Array.isArray(parsed.districts[id].completedMissionIds)
            ? parsed.districts[id].completedMissionIds
            : [],
        };
      }
    }

    // Update streak if returning on a new day
    const today = todayIso();
    let streakDays = parsed.streakDays || 1;
    const lastActive = parsed.lastActiveDate || today;
    if (lastActive !== today) {
      const diffMs = new Date(today).getTime() - new Date(lastActive).getTime();
      const diffDays = Math.round(diffMs / MS_PER_DAY);
      if (diffDays === 1) streakDays += 1;
      else if (diffDays > 1) streakDays = 1;
    }

    return {
      ...fallback,
      ...parsed,
      streakDays,
      lastActiveDate: today,
      districts: mergedDistricts,
      reviews: parsed.reviews || {},
      settings: {
        ...fallback.settings,
        ...(parsed.settings || {}),
      },
    };
  } catch {
    return fallback;
  }
}

type Action =
  | { type: 'COMPLETE_SIMULATOR'; districtId: DistrictId }
  | { type: 'EARN_TOOL'; districtId: DistrictId; xp: number; coins: number }
  | { type: 'COMPLETE_MISSION'; districtId: DistrictId; missionId: string; xp: number }
  | { type: 'REVIEW_CARD'; cardId: string; quality: ReviewQuality }
  | { type: 'AWARD_CRISIS_XP'; amount: number; score?: number }
  | { type: 'DEFEAT_BOSS'; tier: Tier; xp: number }
  | { type: 'COMPLETE_INTERVIEW'; passed: boolean; xp: number }
  | { type: 'SAVE_NOTE'; districtId: string; text: string }
  | { type: 'DISMISS_WELCOME' }
  | { type: 'APPLY_PLACEMENT'; tier: Tier }
  | { type: 'TOGGLE_FREE_ROAM' }
  | { type: 'TOGGLE_SOUND' }
  | { type: 'TOGGLE_LOW_GRAPHICS' }
  | { type: 'SET_PLAYER_NAME'; name: string }
  | { type: 'SIMULATE_DAYS'; deltaDays: number }
  | { type: 'RESET_SIMULATED_DAYS' }
  | { type: 'REPLACE_STATE'; next: PlayerState }
  | { type: 'MERGE_STATE'; incoming: PlayerState }
  | { type: 'RESET_PROGRESS' };

function unlockDependents(
  districts: Record<DistrictId, DistrictProgress>,
  completedId: DistrictId
): Record<DistrictId, DistrictProgress> {
  const next = { ...districts };
  for (const def of DISTRICTS) {
    if (def.prerequisites.includes(completedId)) {
      const allMet = def.prerequisites.every(
        (pre) =>
          Boolean(next[pre]?.masteredAt) ||
          (next[pre]?.completedMissionIds.length || 0) >= 2
      );
      if (allMet && !next[def.id].unlocked) {
        next[def.id] = { ...next[def.id], unlocked: true };
      }
    }
  }
  return next;
}

function reducer(state: PlayerState, action: Action): PlayerState {
  const now = getEffectiveNow(state);
  const realNow = Date.now();

  switch (action.type) {
    case 'EARN_TOOL': {
      const prevTools = state.earnedToolIds || [];
      const already = prevTools.includes(action.districtId);
      const nextTools = already ? prevTools : [...prevTools, action.districtId];
      const hasSpanBlade = nextTools.includes('zero-alloc-express');
      const bonusXp = already ? 0 : Math.round(action.xp * (hasSpanBlade ? 1.25 : 1));
      const cur = state.districts[action.districtId];
      return {
        ...state,
        xp: state.xp + bonusXp,
        forgeCoins: (state.forgeCoins || 0) + (already ? 0 : action.coins),
        earnedToolIds: nextTools,
        updatedAt: realNow,
        districts: cur
          ? {
              ...state.districts,
              [action.districtId]: { ...cur, unlocked: true },
            }
          : state.districts,
      };
    }

    case 'COMPLETE_SIMULATOR': {
      const cur = state.districts[action.districtId];
      if (!cur || cur.simulatorCompleted) return state;
      const updatedDistrict: DistrictProgress = {
        ...cur,
        unlocked: true,
        simulatorCompleted: true,
      };
      return {
        ...state,
        xp: state.xp + 60,
        updatedAt: realNow,
        districts: {
          ...state.districts,
          [action.districtId]: updatedDistrict,
        },
      };
    }

    case 'COMPLETE_MISSION': {
      const cur = state.districts[action.districtId];
      const def = DISTRICT_MAP[action.districtId];
      if (!cur || !def) return state;

      const alreadyDone = cur.completedMissionIds.includes(action.missionId);
      const nextCompleted = alreadyDone
        ? cur.completedMissionIds
        : [...cur.completedMissionIds, action.missionId];

      const allMissionsDone = nextCompleted.length >= def.missions.length;
      const newlyMastered = allMissionsDone && !cur.masteredAt;

      const nextDistrict: DistrictProgress = {
        ...cur,
        unlocked: true,
        completedMissionIds: nextCompleted,
        masteredAt: cur.masteredAt || (allMissionsDone ? now : undefined),
        bestAccuracy: Math.max(
          cur.bestAccuracy,
          Math.round((nextCompleted.length / def.missions.length) * 100)
        ),
      };

      let nextDistricts: Record<DistrictId, DistrictProgress> = {
        ...state.districts,
        [action.districtId]: nextDistrict,
      };

      // Unlock downstream districts once >=2 missions or mastery achieved
      if (nextCompleted.length >= 2 || allMissionsDone) {
        nextDistricts = unlockDependents(nextDistricts, action.districtId);
      }

      // Seed SM-2 cards for this district when mastered (first due in 1 day so district glows fresh!)
      const nextReviews = { ...state.reviews };
      if (newlyMastered) {
        for (const card of def.recallCards) {
          if (!nextReviews[card.id]) {
            nextReviews[card.id] = {
              cardId: card.id,
              districtId: def.id,
              repetitions: 1,
              intervalDays: 1,
              easeFactor: 2.5,
              lastReviewedAt: now,
              nextReviewAt: now + MS_PER_DAY,
            };
          }
        }
      }

      const bonusXp = newlyMastered ? 150 : 0;
      const hasSpanBlade = (state.earnedToolIds || []).includes('zero-alloc-express');
      const baseXp = (alreadyDone ? 15 : action.xp) + bonusXp;
      const totalGain = Math.round(baseXp * (hasSpanBlade ? 1.25 : 1));

      return {
        ...state,
        xp: state.xp + totalGain,
        forgeCoins: (state.forgeCoins || 0) + (alreadyDone ? 5 : 25),
        updatedAt: realNow,
        districts: nextDistricts,
        reviews: nextReviews,
      };
    }

    case 'REVIEW_CARD': {
      const card = RECALL_CARD_MAP[action.cardId];
      if (!card) return state;
      const prev =
        state.reviews[action.cardId] ||
        createInitialCardState(action.cardId, card.districtId, now);
      const updated = applySm2Review(prev, action.quality, now);
      const xpGain = action.quality >= 4 ? 35 : action.quality === 3 ? 20 : 10;
      return {
        ...state,
        xp: state.xp + xpGain,
        updatedAt: realNow,
        reviews: {
          ...state.reviews,
          [action.cardId]: updated,
        },
      };
    }

    case 'AWARD_CRISIS_XP':
      return {
        ...state,
        xp: state.xp + Math.max(0, Math.round(action.amount)),
        bestCrisisScore: Math.max(state.bestCrisisScore || 0, action.score || 0),
        updatedAt: realNow,
      };

    case 'DEFEAT_BOSS': {
      const prevBosses = state.defeatedBossTiers || [];
      const already = prevBosses.includes(action.tier);
      const nextBosses = already ? prevBosses : [...prevBosses, action.tier];
      // Defeating a tier boss also unlocks the first district of the next tier!
      const nextDistricts = { ...state.districts };
      if (action.tier === 1) {
        nextDistricts['linq-factory'] = { ...nextDistricts['linq-factory'], unlocked: true };
      } else if (action.tier === 2) {
        nextDistricts['clr-gc-island'] = { ...nextDistricts['clr-gc-island'], unlocked: true };
      } else if (action.tier === 3) {
        nextDistricts['resilience-bastion'] = {
          ...nextDistricts['resilience-bastion'],
          unlocked: true,
        };
      }
      return {
        ...state,
        xp: state.xp + (already ? 60 : action.xp),
        defeatedBossTiers: nextBosses,
        districts: nextDistricts,
        updatedAt: realNow,
      };
    }

    case 'COMPLETE_INTERVIEW':
      return {
        ...state,
        xp: state.xp + action.xp,
        interviewsPassed:
          (state.interviewsPassed || 0) + (action.passed ? 1 : 0),
        updatedAt: realNow,
      };

    case 'SAVE_NOTE':
      return {
        ...state,
        notes: {
          ...(state.notes || {}),
          [action.districtId]: action.text,
        },
        updatedAt: realNow,
      };

    case 'DISMISS_WELCOME':
      return {
        ...state,
        welcomeDismissed: true,
        updatedAt: realNow,
      };

    case 'APPLY_PLACEMENT': {
      const nextDistricts = { ...state.districts };
      for (const def of DISTRICTS) {
        if (def.tier <= action.tier) {
          nextDistricts[def.id] = {
            ...nextDistricts[def.id],
            unlocked: true,
          };
        }
      }
      return {
        ...state,
        placementCompleted: true,
        placementTier: action.tier,
        xp: state.xp + (state.placementCompleted ? 0 : 100),
        updatedAt: realNow,
        districts: nextDistricts,
      };
    }

    case 'TOGGLE_FREE_ROAM':
      return {
        ...state,
        updatedAt: realNow,
        settings: { ...state.settings, freeRoam: !state.settings.freeRoam },
      };

    case 'TOGGLE_SOUND':
      return {
        ...state,
        updatedAt: realNow,
        settings: { ...state.settings, soundEnabled: !state.settings.soundEnabled },
      };

    case 'TOGGLE_LOW_GRAPHICS':
      return {
        ...state,
        updatedAt: realNow,
        settings: { ...state.settings, lowGraphics: !state.settings.lowGraphics },
      };

    case 'SET_PLAYER_NAME':
      return {
        ...state,
        playerName: action.name.slice(0, 32) || 'DotNet Explorer',
        updatedAt: realNow,
      };

    case 'SIMULATE_DAYS':
      return {
        ...state,
        settings: {
          ...state.settings,
          simulatedDaysOffset: Math.max(
            0,
            (state.settings.simulatedDaysOffset || 0) + action.deltaDays
          ),
        },
      };

    case 'RESET_SIMULATED_DAYS':
      return {
        ...state,
        settings: { ...state.settings, simulatedDaysOffset: 0 },
      };

    case 'REPLACE_STATE':
      return {
        ...action.next,
        updatedAt: realNow,
      };

    case 'MERGE_STATE':
      return smartMergeStates(state, action.incoming, ALL_DISTRICT_IDS);

    case 'RESET_PROGRESS':
      return createInitialPlayerState();

    default:
      return state;
  }
}

interface GameContextValue {
  state: PlayerState;
  dispatch: React.Dispatch<Action>;
  level: number;
  levelProgress: number;
  architectTitle: string;
  totalStars: number;
  maxStars: number;
  effectiveNow: number;
}

export function getArchitectTitle(xp: number, bossesDefeated: number): string {
  if (xp >= 5800 || bossesDefeated >= 4) return 'Cloud Staff .NET Architect';
  if (xp >= 4200 || bossesDefeated >= 3) return 'Principal .NET Architect';
  if (xp >= 2600 || bossesDefeated >= 2) return 'Runtime Sentinel';
  if (xp >= 1400 || bossesDefeated >= 1) return 'Pattern Artisan';
  if (xp >= 500) return 'Async Navigator';
  return 'CLR Initiate';
}

export function computeDistrictStars(
  state: PlayerState,
  districtId: DistrictId
): number {
  const prog = state.districts[districtId];
  const def = DISTRICT_MAP[districtId];
  if (!prog || !def) return 0;
  let stars = 0;
  if (prog.simulatorCompleted) stars += 1;
  if (prog.completedMissionIds.length >= def.missions.length) stars += 1;
  const hasReviewed = def.recallCards.some(
    (c) => (state.reviews[c.id]?.repetitions || 0) >= 1
  );
  if (hasReviewed || (state.defeatedBossTiers || []).includes(def.tier)) stars += 1;
  return stars;
}

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, undefined, hydrateState);

  useEffect(() => {
    sfx.setEnabled(state.settings.soundEnabled);
  }, [state.settings.soundEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in private browsing
    }
  }, [state]);

  const value = useMemo<GameContextValue>(() => {
    const level = Math.floor(state.xp / 400) + 1;
    const levelProgress = ((state.xp % 400) / 400) * 100;
    const effectiveNow = getEffectiveNow(state);
    const architectTitle = getArchitectTitle(
      state.xp,
      (state.defeatedBossTiers || []).length
    );
    const totalStars = ALL_DISTRICT_IDS.reduce(
      (sum, id) => sum + computeDistrictStars(state, id),
      0
    );
    const maxStars = ALL_DISTRICT_IDS.length * 3;
    return {
      state,
      dispatch,
      level,
      levelProgress,
      architectTitle,
      totalStars,
      maxStars,
      effectiveNow,
    };
  }, [state]);

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
