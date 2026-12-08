export type AppStage = 'welcome' | 'login' | 'setup-lock' | 'verify-lock' | 'app';

export type ActiveTab = 'overview' | 'life' | 'career' | 'support' | 'security';

export type SupportTopic =
  | 'career'
  | 'wellness'
  | 'study'
  | 'account'
  | 'technical';

export type SupportVoiceLanguage = 'en-IN' | 'te-EN' | 'hi-EN';

export interface SupportTranscriptTurn {
  id: string;
  speaker: 'ai' | 'user' | 'system';
  text: string;
  timestamp: string;
}

export interface SupportCallLog {
  id: string;
  topic: SupportTopic;
  durationSec: number;
  summary: string;
  createdAt: string;
  rating?: number;
}

export type AuthProviderKind = 'google' | 'email' | 'local-demo';

export type SyncStatus = 'synced' | 'syncing' | 'offline' | 'local-only' | 'error';

export interface HashedSecret {
  salt: string;
  hash: string;
  iterations: number;
  algorithm: 'PBKDF2-SHA256';
}

export interface UserAccount {
  id: string;
  uid: string;
  fullName: string;
  email: string;
  photoURL: string | null;
  provider: AuthProviderKind;
  passwordHash?: HashedSecret;
  appLockHash: HashedSecret | null;
  createdAt: string;
  lastLoginAt: string;
}

export interface LockoutState {
  failedAttempts: number;
  lockedUntil: number | null;
}

export interface LifeWheelScores {
  health: number;
  relationships: number;
  mindfulness: number;
  purpose: number;
  finances: number;
  growth: number;
}

export type ReflectionCategory =
  | 'Clarity'
  | 'Gratitude'
  | 'Decision'
  | 'Career'
  | 'Academics';

export interface ReflectionEntry {
  id: string;
  category: ReflectionCategory;
  title: string;
  content: string;
  createdAt: string;
}

export type CareerStage = 'school' | 'undergrad' | 'postgrad' | 'exam_prep' | 'early';

export type CareerDomain =
  | 'tech'
  | 'product'
  | 'business'
  | 'creative'
  | 'impact'
  | 'research';

export interface CareerMilestone {
  id: string;
  title: string;
  horizon: '30 Days' | '60 Days' | '90 Days';
  completed: boolean;
  createdAt: string;
}

export interface StudyHabitState {
  dailyFocusMinutes: number;
  targetHoursPerWeek: number;
  currentFocusGoal: string;
}

export interface UserGuidanceData {
  lifeWheel: LifeWheelScores;
  reflections: ReflectionEntry[];
  careerStage: CareerStage;
  careerDomain: CareerDomain;
  milestones: CareerMilestone[];
  studyHabits: StudyHabitState;
  updatedAt?: string;
}
