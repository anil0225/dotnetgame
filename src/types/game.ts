export type Tier = 1 | 2 | 3 | 4;

export type DistrictId =
  | 'type-foundry'
  | 'oop-citadel'
  | 'generics-arena'
  | 'linq-factory'
  | 'async-harbor'
  | 'di-hub'
  | 'design-patterns'
  | 'clr-gc-island'
  | 'concurrency-foundry'
  | 'aspnet-gateway'
  | 'efcore-vault'
  | 'zero-alloc-express'
  | 'resilience-bastion'
  | 'grpc-streaming-hub'
  | 'microservices-mesh'
  | 'observability-aspire';

export interface SimulationStep {
  id: string;
  title: string;
  activeLines: number[]; // 1-based line numbers highlighted in C# snippet
  narrative: string;
  memoryInspector: {
    label: string;
    value: string;
    tone?: 'cyan' | 'purple' | 'emerald' | 'amber' | 'rose';
  }[];
  visualCue: string; // Tells the 3D simulator which animation state to render
}

export interface PredictMission {
  id: string;
  kind: 'predict';
  title: string;
  prompt: string;
  code: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  xp: number;
}

export interface FillBlankMission {
  id: string;
  kind: 'fill-blank';
  title: string;
  prompt: string;
  /** Use {{0}}, {{1}} placeholders inside code */
  codeTemplate: string;
  blanks: {
    answer: string;
    hint: string;
  }[];
  tokenBank: string[];
  explanation: string;
  xp: number;
}

export interface BugFixMission {
  id: string;
  kind: 'bug-fix';
  title: string;
  prompt: string;
  codeLines: string[];
  bugLineIndex: number; // 0-based index into codeLines
  fixes: {
    code: string;
    label: string;
    isCorrect: boolean;
  }[];
  explanation: string;
  xp: number;
}

export interface WireOrderMission {
  id: string;
  kind: 'wire-order';
  title: string;
  prompt: string;
  items: {
    id: string;
    label: string;
    detail: string;
  }[];
  /** Ordered list of item IDs representing the valid pipeline/sequence */
  correctOrder: string[];
  explanation: string;
  xp: number;
}

export type Mission =
  | PredictMission
  | FillBlankMission
  | BugFixMission
  | WireOrderMission;

export interface RecallCard {
  id: string;
  districtId: DistrictId;
  question: string;
  codeSnippet?: string;
  answer: string;
  memoryHook: string;
}

export interface CodexSection {
  heading: string;
  bullets: string[];
  snippet?: string;
}

export interface DistrictDefinition {
  id: DistrictId;
  order: number;
  tier: Tier;
  name: string;
  subtitle: string;
  accentColor: string;
  position: [number, number, number];
  prerequisites: DistrictId[];
  summary: string;
  memoryPalaceAnchor: string;
  simulatorCode: string;
  simulatorSteps: SimulationStep[];
  missions: Mission[];
  recallCards: RecallCard[];
  codex: CodexSection[];
}

/** SM-2 spaced repetition state per recall card */
export interface CardReviewState {
  cardId: string;
  districtId: DistrictId;
  repetitions: number;
  intervalDays: number;
  easeFactor: number; // default 2.5, min 1.3
  nextReviewAt: number; // epoch ms
  lastReviewedAt: number; // epoch ms
}

export interface DistrictProgress {
  districtId: DistrictId;
  unlocked: boolean;
  simulatorCompleted: boolean;
  completedMissionIds: string[];
  masteredAt?: number;
  bestAccuracy: number; // 0..100
}

export interface PlayerSettings {
  soundEnabled: boolean;
  lowGraphics: boolean;
  freeRoam: boolean;
  simulatedDaysOffset: number; // Allows learner to preview/test SM-2 visual drift
}

export interface PlayerState {
  schemaVersion: 1;
  playerName: string;
  createdAt: number;
  updatedAt: number;
  xp: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  placementCompleted: boolean;
  placementTier: Tier | null;
  welcomeDismissed?: boolean;
  defeatedBossTiers?: Tier[];
  earnedToolIds?: DistrictId[];
  forgeCoins?: number;
  bestCrisisScore?: number;
  interviewsPassed?: number;
  notes?: Record<string, string>;
  districts: Record<DistrictId, DistrictProgress>;
  reviews: Record<string, CardReviewState>;
  settings: PlayerSettings;
}

export interface SnapshotFile {
  format: 'dotnetquest-snapshot';
  schemaVersion: 1;
  exportedAt: string;
  appVersion: string;
  checksum: string;
  payload: PlayerState;
}

export interface SnapshotDiff {
  currentXp: number;
  incomingXp: number;
  currentMissions: number;
  incomingMissions: number;
  currentMastered: number;
  incomingMastered: number;
  currentReviews: number;
  incomingReviews: number;
  incomingUpdatedAt: number;
  currentUpdatedAt: number;
  incomingPlayerName: string;
}

export interface PlacementQuestion {
  id: string;
  tier: Tier;
  prompt: string;
  code?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
