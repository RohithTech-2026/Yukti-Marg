export type AppStage =
  | 'welcome'
  | 'login'
  | 'setup-lock'
  | 'verify-lock'
  | 'onboarding'
  | 'personalised-welcome'
  | 'app';

export type ActiveTab =
  | 'overview'
  | 'life'
  | 'career'
  | 'resources'
  | 'activity'
  | 'support'
  | 'settings'
  | 'about';

export type AppLanguage = 'en' | 'hi' | 'ta' | 'te';

export type SupportTopic =
  | 'career'
  | 'wellness'
  | 'study'
  | 'account'
  | 'technical';

export type SupportVoiceLanguage = 'en-IN' | 'te-EN' | 'hi-EN' | 'ta-IN' | 'hi-IN' | 'te-IN';

export type VoiceGenderPreference = 'auto' | 'female' | 'male';

export interface VoicePreference {
  gender: VoiceGenderPreference;
  voiceURI: string;
}

export interface SupportTranscriptTurn {
  id: string;
  speaker: 'ai' | 'user' | 'system';
  text: string;
  timestamp: string;
  safetyNotice?: boolean;
}

export interface SupportCallLog {
  id: string;
  topic: SupportTopic;
  durationSec: number;
  summary: string;
  createdAt: string;
  rating?: number;
}

export type AuthProviderKind = 'google' | 'email' | 'local-demo' | 'guest';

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
  isGuest?: boolean;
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

export type OnboardingQuestionId =
  | 'q1_education'
  | 'q2_careerInterest'
  | 'q3_curiosity'
  | 'q4_learningStyle'
  | 'q5_lifeGoal'
  | 'q6_ambition'
  | 'q7_challenge'
  | 'q8_rhythm'
  | 'q9_focus';

export type OnboardingAnswers = Partial<Record<OnboardingQuestionId, string>>;

export interface OnboardingState {
  answers: OnboardingAnswers;
  confirmed: boolean;
  confirmedAt: string | null;
  welcomeShown: boolean;
  updatedAt: string;
}

export type ActivityEventKind =
  | 'resource_opened'
  | 'resource_completed'
  | 'resource_uncompleted'
  | 'milestone_completed'
  | 'milestone_added'
  | 'reflection_added'
  | 'ai_session';

export interface ActivityEvent {
  id: string;
  kind: ActivityEventKind;
  title: string;
  targetId: string;
  createdAt: string;
}

export interface ResourceProgressState {
  openedIds: string[];
  completedIds: string[];
  updatedAt: string;
}

export interface UserGuidanceData {
  lifeWheel: LifeWheelScores;
  reflections: ReflectionEntry[];
  careerStage: CareerStage;
  careerDomain: CareerDomain;
  milestones: CareerMilestone[];
  studyHabits: StudyHabitState;
  language?: AppLanguage;
  onboarding?: OnboardingState;
  voicePreference?: VoicePreference;
  shareContextWithAi?: boolean;
  resourceProgress?: ResourceProgressState;
  activityEvents?: ActivityEvent[];
  updatedAt?: string;
}
