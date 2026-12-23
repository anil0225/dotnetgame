import {
  DistrictId,
  PlayerState,
  SnapshotDiff,
  SnapshotFile,
} from '../types/game';

const APP_VERSION = '1.0.0';
const SYNC_PREFIX = 'DNQ1:';

/**
 * Deterministic 64-bit-ish dual FNV-1a checksum in hex so snapshot verification
 * works synchronously in every browser (including non-HTTPS local file previews).
 */
export function computeChecksum(payload: PlayerState): string {
  const canonical = stableStringify(payload);
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < canonical.length; i++) {
    const c = canonical.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + ((i * 31) & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${part1}${part2}`;
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(',')}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys
    .map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`)
    .join(',')}}`;
}

export function createSnapshotFile(state: PlayerState): SnapshotFile {
  return {
    format: 'dotnetquest-snapshot',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    appVersion: APP_VERSION,
    checksum: computeChecksum(state),
    payload: state,
  };
}

export function downloadSnapshotJson(state: PlayerState): string {
  const snapshot = createSnapshotFile(state);
  const json = JSON.stringify(snapshot, null, 2);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const safeName = (state.playerName || 'learner')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-|-$/g, '');
  const filename = `dotnetquest-snapshot-${safeName || 'learner'}-${dateStamp}.json`;

  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return filename;
}

export function encodeCompactSyncCode(state: PlayerState): string {
  const snapshot = createSnapshotFile(state);
  const json = JSON.stringify(snapshot);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 = btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `${SYNC_PREFIX}${b64}`;
}

export interface ParsedSnapshotResult {
  ok: true;
  snapshot: SnapshotFile;
}

export interface ParsedSnapshotError {
  ok: false;
  error: string;
}

export function parseSnapshotInput(
  rawInput: string
): ParsedSnapshotResult | ParsedSnapshotError {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, error: 'Snapshot input is empty.' };
  }

  let jsonText = trimmed;

  if (trimmed.startsWith(SYNC_PREFIX)) {
    try {
      const b64 = trimmed
        .slice(SYNC_PREFIX.length)
        .replace(/-/g, '+')
        .replace(/_/g, '/');
      const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
      const binary = atob(padded);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      jsonText = new TextDecoder().decode(bytes);
    } catch {
      return {
        ok: false,
        error: 'Invalid compact sync code. Make sure you copied the full DNQ1:... string.',
      };
    }
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return {
      ok: false,
      error: 'Could not parse snapshot JSON. Please upload a valid DotNetQuest snapshot file.',
    };
  }

  if (
    !parsed ||
    typeof parsed !== 'object' ||
    (parsed as SnapshotFile).format !== 'dotnetquest-snapshot'
  ) {
    return {
      ok: false,
      error: 'Unrecognized file format. Expected a DotNetQuest snapshot (.json).',
    };
  }

  const snap = parsed as SnapshotFile;
  if (snap.schemaVersion !== 1 || !snap.payload || typeof snap.payload !== 'object') {
    return {
      ok: false,
      error: `Unsupported snapshot schema version (${String(snap.schemaVersion)}).`,
    };
  }

  const expected = computeChecksum(snap.payload);
  if (snap.checksum !== expected) {
    return {
      ok: false,
      error: 'Snapshot integrity check failed (file was modified or corrupted).',
    };
  }

  return { ok: true, snapshot: snap };
}

export function countCompletedMissions(state: PlayerState): number {
  return Object.values(state.districts).reduce(
    (sum, d) => sum + (d?.completedMissionIds?.length || 0),
    0
  );
}

export function countMasteredDistricts(state: PlayerState): number {
  return Object.values(state.districts).filter((d) => Boolean(d?.masteredAt)).length;
}

export function computeSnapshotDiff(
  current: PlayerState,
  incoming: PlayerState
): SnapshotDiff {
  return {
    currentXp: current.xp,
    incomingXp: incoming.xp,
    currentMissions: countCompletedMissions(current),
    incomingMissions: countCompletedMissions(incoming),
    currentMastered: countMasteredDistricts(current),
    incomingMastered: countMasteredDistricts(incoming),
    currentReviews: Object.keys(current.reviews).length,
    incomingReviews: Object.keys(incoming.reviews).length,
    currentUpdatedAt: current.updatedAt,
    incomingUpdatedAt: incoming.updatedAt,
    incomingPlayerName: incoming.playerName,
  };
}

/**
 * Smart Merge combines progress from two devices without losing work:
 * - Unions unlocked districts, simulator completions, and completed missions
 * - Keeps the highest XP, streak, and best accuracy
 * - For each SM-2 review card, keeps the most recently reviewed schedule
 */
export function smartMergeStates(
  current: PlayerState,
  incoming: PlayerState,
  allDistrictIds: DistrictId[]
): PlayerState {
  const mergedDistricts = { ...current.districts };

  for (const id of allDistrictIds) {
    const a = current.districts[id];
    const b = incoming.districts[id];
    if (!a && b) {
      mergedDistricts[id] = { ...b };
      continue;
    }
    if (a && !b) {
      mergedDistricts[id] = { ...a };
      continue;
    }
    if (a && b) {
      const missionSet = new Set([
        ...(a.completedMissionIds || []),
        ...(b.completedMissionIds || []),
      ]);
      const masteredAt =
        a.masteredAt && b.masteredAt
          ? Math.min(a.masteredAt, b.masteredAt)
          : a.masteredAt || b.masteredAt;
      mergedDistricts[id] = {
        districtId: id,
        unlocked: a.unlocked || b.unlocked,
        simulatorCompleted: a.simulatorCompleted || b.simulatorCompleted,
        completedMissionIds: Array.from(missionSet),
        masteredAt,
        bestAccuracy: Math.max(a.bestAccuracy || 0, b.bestAccuracy || 0),
      };
    }
  }

  const mergedReviews = { ...current.reviews };
  for (const [cardId, incRev] of Object.entries(incoming.reviews || {})) {
    const curRev = mergedReviews[cardId];
    if (!curRev || incRev.lastReviewedAt >= curRev.lastReviewedAt) {
      mergedReviews[cardId] = { ...incRev };
    }
  }

  const latestDate =
    incoming.lastActiveDate > current.lastActiveDate
      ? incoming.lastActiveDate
      : current.lastActiveDate;

  return {
    ...current,
    playerName:
      incoming.updatedAt > current.updatedAt && incoming.playerName
        ? incoming.playerName
        : current.playerName,
    createdAt: Math.min(current.createdAt, incoming.createdAt),
    updatedAt: Date.now(),
    xp: Math.max(current.xp, incoming.xp),
    streakDays: Math.max(current.streakDays, incoming.streakDays),
    lastActiveDate: latestDate,
    placementCompleted: current.placementCompleted || incoming.placementCompleted,
    placementTier:
      incoming.placementTier && current.placementTier
        ? (Math.max(incoming.placementTier, current.placementTier) as 1 | 2 | 3)
        : incoming.placementTier || current.placementTier,
    welcomeDismissed: current.welcomeDismissed || incoming.welcomeDismissed,
    defeatedBossTiers: Array.from(
      new Set([
        ...(current.defeatedBossTiers || []),
        ...(incoming.defeatedBossTiers || []),
      ])
    ) as (1 | 2 | 3)[],
    earnedToolIds: Array.from(
      new Set([
        ...(current.earnedToolIds || []),
        ...(incoming.earnedToolIds || []),
      ])
    ) as DistrictId[],
    forgeCoins: Math.max(current.forgeCoins || 0, incoming.forgeCoins || 0),
    bestCrisisScore: Math.max(
      current.bestCrisisScore || 0,
      incoming.bestCrisisScore || 0
    ),
    interviewsPassed: Math.max(
      current.interviewsPassed || 0,
      incoming.interviewsPassed || 0
    ),
    notes: {
      ...(current.notes || {}),
      ...(incoming.notes || {}),
    },
    districts: mergedDistricts,
    reviews: mergedReviews,
    settings: {
      ...current.settings,
      freeRoam: current.settings.freeRoam || incoming.settings.freeRoam,
    },
  };
}
