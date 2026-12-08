import { beforeEach, describe, expect, it } from 'vitest';
import { constantTimeEqual, hashSecret, verifySecret } from '../crypto';
import {
  authenticateGmailUser,
  DEMO_ACCOUNT,
  ensureDemoAccountSeeded,
  MAX_LOCK_ATTEMPTS,
  registerGmailAccount,
  saveUserAppLockPassword,
  verifyUserAppLockPassword,
} from '../storage';
import {
  validateAccountPassword,
  validateAppLockPassword,
  validateGmailAddress,
} from '../validation';

describe('Gmail & Account Validation', () => {
  it('accepts valid gmail.com and googlemail.com addresses and normalizes them', () => {
    const res1 = validateGmailAddress('  Priya.Nair@Gmail.com ');
    expect(res1.valid).toBe(true);
    expect(res1.normalized).toBe('priya.nair@gmail.com');

    const res2 = validateGmailAddress('user@googlemail.com');
    expect(res2.valid).toBe(true);
  });

  it('rejects empty, malformed, and non-Gmail domains', () => {
    expect(validateGmailAddress('').valid).toBe(false);
    expect(validateGmailAddress('not-an-email').valid).toBe(false);
    const yahoo = validateGmailAddress('alex@yahoo.com');
    expect(yahoo.valid).toBe(false);
    expect(yahoo.error).toContain('Gmail');
  });

  it('validates login vs signup password rules', () => {
    expect(validateAccountPassword('', 'signin').valid).toBe(false);
    expect(validateAccountPassword('123', 'signin').valid).toBe(true);
    expect(validateAccountPassword('12345', 'signup').valid).toBe(false);
    expect(validateAccountPassword('123456', 'signup').valid).toBe(true);
  });
});

describe('App Lock Password Validation', () => {
  it('requires letter, number, and special character', () => {
    expect(validateAppLockPassword('').valid).toBe(false);
    expect(validateAppLockPassword('123456@').valid).toBe(false); // missing letter
    expect(validateAppLockPassword('Password@').valid).toBe(false); // missing number
    expect(validateAppLockPassword('Password1').valid).toBe(false); // missing special char
    expect(validateAppLockPassword('Pass 1@').valid).toBe(false); // spaces disallowed
  });

  it('accepts valid passwords with uppercase/lowercase letter, number, and special char', () => {
    const check1 = validateAppLockPassword('Yukti@2026');
    expect(check1.valid).toBe(true);
    expect(check1.rules.hasLetter).toBe(true);
    expect(check1.rules.hasNumber).toBe(true);
    expect(check1.rules.hasSpecialChar).toBe(true);

    expect(validateAppLockPassword('a1!').valid).toBe(true);
    expect(validateAppLockPassword('Z9#').valid).toBe(true);
    expect(validateAppLockPassword('m8$').valid).toBe(true);
  });
});

describe('PBKDF2-SHA256 Crypto Verification', () => {
  it('hashes with unique random salts and verifies matching secrets', async () => {
    const hashA = await hashSecret('Yukti@2026', 1000);
    const hashB = await hashSecret('Yukti@2026', 1000);

    expect(hashA.salt).not.toBe(hashB.salt);
    expect(hashA.hash).not.toBe(hashB.hash);
    expect(await verifySecret('Yukti@2026', hashA)).toBe(true);
    expect(await verifySecret('Wrong@2026', hashA)).toBe(false);
  });

  it('performs constant-time equality checks accurately', () => {
    expect(constantTimeEqual('abc123', 'abc123')).toBe(true);
    expect(constantTimeEqual('abc123', 'abc124')).toBe(false);
    expect(constantTimeEqual('abc', 'abcd')).toBe(false);
  });
});

describe('Authentication & Mandatory App Lock Storage Flow', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('seeds demo account and verifies credentials properly', async () => {
    await ensureDemoAccountSeeded();

    const wrongPass = await authenticateGmailUser({
      email: DEMO_ACCOUNT.email,
      password: 'WrongPassword',
    });
    expect(wrongPass.ok).toBe(false);

    const rightPass = await authenticateGmailUser({
      email: DEMO_ACCOUNT.email,
      password: DEMO_ACCOUNT.password,
    });
    expect(rightPass.ok).toBe(true);
    if (rightPass.ok) {
      expect(rightPass.account.appLockHash).toBeNull();
    }
  });

  it('registers a new Gmail user, sets App Lock, verifies it, and triggers lockout on repeated failures', async () => {
    const reg = await registerGmailAccount({
      fullName: 'Meera Kapoor',
      email: 'meera.kapoor@gmail.com',
      password: 'Password123',
    });
    expect(reg.ok).toBe(true);

    const lockSave = await saveUserAppLockPassword('meera.kapoor@gmail.com', 'Safe#99');
    expect(lockSave.ok).toBe(true);

    const unlockOk = await verifyUserAppLockPassword('meera.kapoor@gmail.com', 'Safe#99');
    expect(unlockOk.ok).toBe(true);

    for (let i = 0; i < MAX_LOCK_ATTEMPTS; i += 1) {
      const fail = await verifyUserAppLockPassword('meera.kapoor@gmail.com', 'Wrong#00');
      expect(fail.ok).toBe(false);
    }

    // Subsequent attempt even with correct password is blocked during cooldown
    const blocked = await verifyUserAppLockPassword('meera.kapoor@gmail.com', 'Safe#99');
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) {
      expect(blocked.error).toContain('wait');
    }
  });
});
