import { CardReviewState, DistrictId, PlayerState } from '../types/game';

export const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * SM-2 quality ratings:
 * 1 = Again (forgot)
 * 3 = Hard
 * 4 = Good
 * 5 = Easy
 */
export type ReviewQuality = 1 | 3 | 4 | 5;

export function getEffectiveNow(state: PlayerState): number {
  return Date.now() + (state.settings.simulatedDaysOffset || 0) * MS_PER_DAY;
}

export function createInitialCardState(
  cardId: string,
  districtId: DistrictId,
  now: number
): CardReviewState {
  return {
    cardId,
    districtId,
    repetitions: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    nextReviewAt: now,
    lastReviewedAt: 0,
  };
}

/**
 * Classic SM-2 spaced repetition step with sane minimum intervals
 * so learners build long-term retention across days, weeks, and months.
 */
export function applySm2Review(
  prev: CardReviewState,
  quality: ReviewQuality,
  now: number
): CardReviewState {
  let { repetitions, intervalDays, easeFactor } = prev;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) {
      intervalDays = quality === 5 ? 3 : 1;
    } else if (repetitions === 1) {
      intervalDays = quality === 5 ? 7 : 5;
    } else {
      const bonus = quality === 5 ? 1.25 : quality === 3 ? 0.85 : 1.0;
      intervalDays = Math.max(1, Math.round(intervalDays * easeFactor * bonus));
    }
    repetitions += 1;
  }

  easeFactor =
    easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (easeFactor < 1.3) easeFactor = 1.3;
  if (easeFactor > 3.0) easeFactor = 3.0;

  return {
    ...prev,
    repetitions,
    intervalDays,
    easeFactor: Number(easeFactor.toFixed(2)),
    lastReviewedAt: now,
    nextReviewAt: now + intervalDays * MS_PER_DAY,
  };
}

export type DistrictHealthStatus = 'locked' | 'active' | 'fresh' | 'drifting' | 'fading';

export interface DistrictHealth {
  status: DistrictHealthStatus;
  freshness: number; // 0..1
  dueCount: number;
  totalCards: number;
}

/**
 * Computes visual memory freshness for a 3D district.
 * Mastered districts glow brightly when fresh, and gently drift/dim
 * as SM-2 review deadlines pass — creating a true "Living Memory Palace".
 */
export function computeDistrictHealth(
  districtId: DistrictId,
  cardIds: string[],
  state: PlayerState,
  now: number
): DistrictHealth {
  const prog = state.districts[districtId];
  const isUnlocked = prog?.unlocked || state.settings.freeRoam;

  if (!isUnlocked) {
    return { status: 'locked', freshness: 0, dueCount: 0, totalCards: cardIds.length };
  }

  if (!prog?.masteredAt) {
    return { status: 'active', freshness: 0.75, dueCount: 0, totalCards: cardIds.length };
  }

  let dueCount = 0;
  let freshnessSum = 0;

  for (const cardId of cardIds) {
    const rev = state.reviews[cardId];
    if (!rev) {
      // Newly mastered card scheduled 1 day after mastery
      const fallbackDue = prog.masteredAt + MS_PER_DAY;
      if (now >= fallbackDue) {
        dueCount += 1;
        const overdueDays = (now - fallbackDue) / MS_PER_DAY;
        freshnessSum += Math.max(0.15, Math.exp(-overdueDays / 5));
      } else {
        freshnessSum += 1;
      }
      continue;
    }

    if (now >= rev.nextReviewAt) {
      dueCount += 1;
      const overdueDays = (now - rev.nextReviewAt) / MS_PER_DAY;
      const stability = Math.max(2, rev.intervalDays * 1.4);
      freshnessSum += Math.max(0.12, Math.exp(-overdueDays / stability));
    } else {
      const remaining = (rev.nextReviewAt - now) / Math.max(MS_PER_DAY, rev.intervalDays * MS_PER_DAY);
      freshnessSum += 0.78 + 0.22 * Math.min(1, remaining);
    }
  }

  const freshness = cardIds.length > 0 ? freshnessSum / cardIds.length : 1;

  let status: DistrictHealthStatus = 'fresh';
  if (freshness < 0.45) status = 'fading';
  else if (dueCount > 0 || freshness < 0.78) status = 'drifting';

  return { status, freshness, dueCount, totalCards: cardIds.length };
}

export function formatInterval(days: number): string {
  if (days <= 0) return 'Now';
  if (days === 1) return '1 day';
  if (days < 30) return `${days} days`;
  const months = Math.round(days / 30);
  return months === 1 ? '1 month' : `${months} months`;
}
