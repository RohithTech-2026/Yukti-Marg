export type AppStage = 'welcome' | 'login' | 'setup-lock' | 'verify-lock' | 'app';

export type ActiveTab = 'overview' | 'life' | 'career' | 'security';

export interface HashedSecret {
  salt: string;
  hash: string;
  iterations: number;
  algorithm: 'PBKDF2-SHA256';
}

export interface UserAccount {
  id: string;
  fullName: string;
  email: string; // normalized Gmail address
  passwordHash: HashedSecret;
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

export interface ReflectionEntry {
  id: string;
  category: 'Gratitude' | 'Decision' | 'Clarity' | 'Career';
  title: string;
  content: string;
  createdAt: string;
}

export type CareerStage = 'student' | 'early' | 'pivot' | 'leadership';
export type CareerDomain = 'tech' | 'product' | 'business' | 'creative' | 'impact';

export interface CareerMilestone {
  id: string;
  title: string;
  horizon: '30 Days' | '60 Days' | '90 Days';
  completed: boolean;
}

export interface UserGuidanceData {
  lifeWheel: LifeWheelScores;
  reflections: ReflectionEntry[];
  careerStage: CareerStage;
  careerDomain: CareerDomain;
  milestones: CareerMilestone[];
}
