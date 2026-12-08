import { createDefaultGuidanceData } from '../data/guidanceContent';
import type {
  HashedSecret,
  LockoutState,
  UserAccount,
  UserGuidanceData,
} from '../types/app';
import { hashSecret, verifySecret } from './crypto';
import {
  validateAccountPassword,
  validateAppLockPassword,
  validateGmailAddress,
} from './validation';

const STORAGE_KEYS = {
  welcomeSeen: 'yukti_marg_v1_welcome_seen',
  accounts: 'yukti_marg_v1_accounts',
  activeEmail: 'yukti_marg_v1_active_email',
  guidancePrefix: 'yukti_marg_v1_guidance_',
  lockoutPrefix: 'yukti_marg_v1_lockout_',
  cloudProfilePrefix: 'yukti_marg_v2_cloud_profile_',
} as const;

export const DEMO_ACCOUNT = {
  fullName: 'Aarav Sharma',
  email: 'aarav.sharma@gmail.com',
  password: 'Yukti@2026',
} as const;

export const MAX_LOCK_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 30_000;

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export function hasSeenWelcome(): boolean {
  return localStorage.getItem(STORAGE_KEYS.welcomeSeen) === 'true';
}

export function markWelcomeSeen(seen: boolean = true): void {
  if (seen) {
    localStorage.setItem(STORAGE_KEYS.welcomeSeen, 'true');
  } else {
    localStorage.removeItem(STORAGE_KEYS.welcomeSeen);
  }
}

export function getAccounts(): UserAccount[] {
  return safeReadJson<UserAccount[]>(STORAGE_KEYS.accounts, []);
}

function saveAccounts(accounts: UserAccount[]): void {
  safeWriteJson(STORAGE_KEYS.accounts, accounts);
}

export function findAccountByEmail(email: string): UserAccount | undefined {
  const normalized = email.trim().toLowerCase();
  return getAccounts().find((acc) => acc.email === normalized);
}

export function getActiveUserEmail(): string | null {
  return localStorage.getItem(STORAGE_KEYS.activeEmail);
}

export function setActiveUserEmail(email: string | null): void {
  if (email) {
    localStorage.setItem(STORAGE_KEYS.activeEmail, email.trim().toLowerCase());
  } else {
    localStorage.removeItem(STORAGE_KEYS.activeEmail);
  }
}

export function cacheCloudProfile(account: UserAccount): void {
  safeWriteJson(`${STORAGE_KEYS.cloudProfilePrefix}${account.uid}`, account);
}

export function getCachedCloudProfile(uid: string): UserAccount | null {
  return safeReadJson<UserAccount | null>(
    `${STORAGE_KEYS.cloudProfilePrefix}${uid}`,
    null
  );
}

/**
 * Seeds a realistic demo Gmail user if no local demo accounts exist yet so
 * offline / pre-Firebase testers can try Sign In immediately.
 */
export async function ensureDemoAccountSeeded(): Promise<void> {
  const existing = getAccounts();
  if (existing.length > 0) return;

  const passwordHash = await hashSecret(DEMO_ACCOUNT.password);
  const demoUser: UserAccount = {
    id: 'demo-aarav',
    uid: 'demo-aarav',
    fullName: DEMO_ACCOUNT.fullName,
    email: DEMO_ACCOUNT.email,
    photoURL: null,
    provider: 'local-demo',
    passwordHash,
    appLockHash: null,
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
  };

  saveAccounts([demoUser]);
}

export async function registerGmailAccount(params: {
  fullName: string;
  email: string;
  password: string;
}): Promise<{ ok: true; account: UserAccount } | { ok: false; error: string }> {
  const trimmedName = params.fullName.trim();
  if (trimmedName.length < 2) {
    return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
  }

  const emailCheck = validateGmailAddress(params.email);
  if (!emailCheck.valid) {
    return { ok: false, error: emailCheck.error ?? 'Invalid Gmail address.' };
  }

  const passCheck = validateAccountPassword(params.password, 'signup');
  if (!passCheck.valid) {
    return { ok: false, error: passCheck.error ?? 'Invalid password.' };
  }

  const accounts = getAccounts();
  if (accounts.some((acc) => acc.email === emailCheck.normalized)) {
    return {
      ok: false,
      error: 'An account with this Gmail address already exists. Please sign in instead.',
    };
  }

  const passwordHash = await hashSecret(params.password);
  const now = new Date().toISOString();
  const uid = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const newAccount: UserAccount = {
    id: uid,
    uid,
    fullName: trimmedName,
    email: emailCheck.normalized,
    photoURL: null,
    provider: 'local-demo',
    passwordHash,
    appLockHash: null,
    createdAt: now,
    lastLoginAt: now,
  };

  saveAccounts([...accounts, newAccount]);
  setActiveUserEmail(newAccount.email);

  return { ok: true, account: newAccount };
}

export async function authenticateGmailUser(params: {
  email: string;
  password: string;
}): Promise<{ ok: true; account: UserAccount } | { ok: false; error: string }> {
  const emailCheck = validateGmailAddress(params.email);
  if (!emailCheck.valid) {
    return { ok: false, error: emailCheck.error ?? 'Invalid Gmail address.' };
  }

  const passCheck = validateAccountPassword(params.password, 'signin');
  if (!passCheck.valid) {
    return { ok: false, error: passCheck.error ?? 'Invalid password.' };
  }

  const accounts = getAccounts();
  const account = accounts.find((acc) => acc.email === emailCheck.normalized);
  if (!account || !account.passwordHash) {
    return {
      ok: false,
      error:
        'No local demo account found for this Gmail address. Check the email or switch to Create Account.',
    };
  }

  const passwordMatches = await verifySecret(params.password, account.passwordHash);
  if (!passwordMatches) {
    return {
      ok: false,
      error: 'Incorrect password for this Gmail account. Please double-check and try again.',
    };
  }

  const updatedAccount: UserAccount = {
    ...account,
    uid: account.uid || account.id,
    lastLoginAt: new Date().toISOString(),
  };
  saveAccounts(
    accounts.map((acc) => (acc.email === updatedAccount.email ? updatedAccount : acc))
  );
  setActiveUserEmail(updatedAccount.email);

  return { ok: true, account: updatedAccount };
}

export async function createValidatedAppLockHash(
  appLockPassword: string
): Promise<{ ok: true; hash: HashedSecret } | { ok: false; error: string }> {
  const validation = validateAppLockPassword(appLockPassword);
  if (!validation.valid) {
    return {
      ok: false,
      error: validation.error ?? 'App Lock password does not meet rules.',
    };
  }
  const hash = await hashSecret(appLockPassword);
  return { ok: true, hash };
}

export async function saveUserAppLockPassword(
  email: string,
  appLockPassword: string
): Promise<{ ok: true; account: UserAccount } | { ok: false; error: string }> {
  const created = await createValidatedAppLockHash(appLockPassword);
  if (!created.ok) {
    return created;
  }

  const normalized = email.trim().toLowerCase();
  const accounts = getAccounts();
  const existing = accounts.find((acc) => acc.email === normalized);
  if (!existing) {
    return { ok: false, error: 'Active user account could not be found.' };
  }

  const updated: UserAccount = {
    ...existing,
    appLockHash: created.hash,
  };

  saveAccounts(accounts.map((acc) => (acc.email === normalized ? updated : acc)));
  clearLockoutState(normalized);
  return { ok: true, account: updated };
}

export function getLockoutState(lockKey: string): LockoutState {
  const normalized = lockKey.trim().toLowerCase();
  const state = safeReadJson<LockoutState>(`${STORAGE_KEYS.lockoutPrefix}${normalized}`, {
    failedAttempts: 0,
    lockedUntil: null,
  });

  if (state.lockedUntil && Date.now() >= state.lockedUntil) {
    const reset: LockoutState = { failedAttempts: 0, lockedUntil: null };
    safeWriteJson(`${STORAGE_KEYS.lockoutPrefix}${normalized}`, reset);
    return reset;
  }

  return state;
}

export function clearLockoutState(lockKey: string): void {
  const normalized = lockKey.trim().toLowerCase();
  localStorage.removeItem(`${STORAGE_KEYS.lockoutPrefix}${normalized}`);
}

export async function verifyAccountAppLock(
  account: Pick<UserAccount, 'email' | 'appLockHash'>,
  candidate: string
): Promise<
  | { ok: true }
  | { ok: false; error: string; lockout: LockoutState }
> {
  const lockKey = account.email.trim().toLowerCase();
  const lockout = getLockoutState(lockKey);

  if (lockout.lockedUntil && Date.now() < lockout.lockedUntil) {
    const remainingSec = Math.ceil((lockout.lockedUntil - Date.now()) / 1000);
    return {
      ok: false,
      error: `Too many incorrect attempts. Please wait ${remainingSec}s before trying again.`,
      lockout,
    };
  }

  if (!candidate) {
    return {
      ok: false,
      error: 'Please enter your App Lock password to unlock Yukti Marg.',
      lockout,
    };
  }

  if (!account.appLockHash) {
    return {
      ok: false,
      error: 'No App Lock password is configured for this account.',
      lockout,
    };
  }

  const matches = await verifySecret(candidate, account.appLockHash);
  if (matches) {
    clearLockoutState(lockKey);
    return { ok: true };
  }

  const nextAttempts = lockout.failedAttempts + 1;
  const shouldLock = nextAttempts >= MAX_LOCK_ATTEMPTS;
  const nextLockout: LockoutState = {
    failedAttempts: nextAttempts,
    lockedUntil: shouldLock ? Date.now() + LOCKOUT_DURATION_MS : null,
  };
  safeWriteJson(`${STORAGE_KEYS.lockoutPrefix}${lockKey}`, nextLockout);

  const error = shouldLock
    ? `Incorrect App Lock password. Verification paused for ${LOCKOUT_DURATION_MS / 1000}s to protect your privacy.`
    : `Incorrect App Lock password. ${MAX_LOCK_ATTEMPTS - nextAttempts} attempt(s) remaining before temporary cooldown.`;

  return { ok: false, error, lockout: nextLockout };
}

export async function verifyUserAppLockPassword(
  email: string,
  candidate: string
): Promise<
  | { ok: true }
  | { ok: false; error: string; lockout: LockoutState }
> {
  const normalized = email.trim().toLowerCase();
  const account = findAccountByEmail(normalized);
  if (!account) {
    return {
      ok: false,
      error: 'No App Lock password is configured for this account.',
      lockout: getLockoutState(normalized),
    };
  }
  return verifyAccountAppLock(account, candidate);
}

export function getUserGuidanceData(userKey: string): UserGuidanceData {
  const normalized = userKey.trim().toLowerCase();
  const raw = safeReadJson<Partial<UserGuidanceData> | null>(
    `${STORAGE_KEYS.guidancePrefix}${normalized}`,
    null
  );
  const defaults = createDefaultGuidanceData();
  if (!raw) return defaults;

  return {
    ...defaults,
    ...raw,
    lifeWheel: {
      ...defaults.lifeWheel,
      ...(raw.lifeWheel ?? {}),
    },
    studyHabits: {
      ...defaults.studyHabits,
      ...(raw.studyHabits ?? {}),
    },
    reflections: Array.isArray(raw.reflections) ? raw.reflections : defaults.reflections,
    milestones: Array.isArray(raw.milestones) ? raw.milestones : defaults.milestones,
  };
}

export function saveUserGuidanceData(userKey: string, data: UserGuidanceData): void {
  const normalized = userKey.trim().toLowerCase();
  safeWriteJson(`${STORAGE_KEYS.guidancePrefix}${normalized}`, data);
}
