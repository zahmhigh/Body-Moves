export type SessionEntry = {
  id: string;
  dateISO: string;
  roundsCompleted: 2 | 3;
  totalDurationSec: number;
  plankTargetSec: number;
  plankAchievedSec: number;
  modifiedPushups: boolean;
  anchorLine: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export type Settings = {
  defaultRounds: 2 | 3;
  audioEnabled: boolean;
  timezone: string;
  reminder?: {
    hour: number;
    minute: number;
    enabled: boolean;
  };
};

export type Metrics = {
  currentStreak: number;
  bestStreak: number;
  adherence7: number;
  adherence30: number;
  avgDurationSec: number;
  avgPlankSec: number;
};

export type Exercise = {
  id: string;
  name: string;
  duration: number;
  type: 'work' | 'rest';
  description?: string;
  modification?: string;
};

export type SessionPhase = 'warmup' | 'core' | 'mobility' | 'anchor';

export type SessionState = {
  isActive: boolean;
  isPaused: boolean;
  currentPhase: SessionPhase;
  currentExercise: number;
  currentRound: number;
  timeRemaining: number;
  totalTime: number;
  modifiedPushups: boolean;
  rounds: 2 | 3;
};

export type TimerState = {
  isRunning: boolean;
  timeRemaining: number;
  totalTime: number;
  phase: 'work' | 'rest' | 'transition';
};

export type WarmupExercise = {
  name: string;
  duration: number;
  description: string;
};

export type CoreExercise = {
  name: string;
  workDuration: number;
  restDuration: number;
  description: string;
  modification?: string;
};

export type MobilityExercise = {
  name: string;
  duration: number;
  description: string;
};
