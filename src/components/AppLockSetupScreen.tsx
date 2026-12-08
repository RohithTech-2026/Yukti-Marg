import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { UserAccount } from '../types/app';
import { isFirebaseConfigured } from '../utils/firebase';
import { saveCloudAppLockHash } from '../utils/firestoreService';
import {
  cacheCloudProfile,
  clearLockoutState,
  createValidatedAppLockHash,
  saveUserAppLockPassword,
} from '../utils/storage';
import { validateAppLockPassword } from '../utils/validation';

interface AppLockSetupScreenProps {
  account: UserAccount;
  onAppLockCreated: (updatedAccount: UserAccount) => void;
  onSignOut: () => void;
}

export function AppLockSetupScreen({
  account,
  onAppLockCreated,
  onSignOut,
}: AppLockSetupScreenProps) {
  const [lockPassword, setLockPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showLock, setShowLock] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const validation = validateAppLockPassword(lockPassword);
  const passwordsMatch =
    confirmPassword.length > 0 && lockPassword === confirmPassword;

  const strengthColors: Record<string, string> = {
    Weak: '#f43f5e',
    Fair: '#f59e0b',
    Strong: '#14b8a6',
    'Very Strong': '#10b981',
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!validation.valid) {
      setError(
        validation.error ??
          'Please satisfy all App Lock password requirements before proceeding.'
      );
      return;
    }

    if (lockPassword !== confirmPassword) {
      setError('App Lock passwords do not match. Please confirm accurately.');
      return;
    }

    setSaving(true);
    try {
      if (account.provider !== 'local-demo' && isFirebaseConfigured) {
        const created = await createValidatedAppLockHash(lockPassword);
        if (!created.ok) {
          setError(created.error);
          return;
        }
        await saveCloudAppLockHash(account.uid, created.hash);
        clearLockoutState(account.email);
        const updatedAccount: UserAccount = {
          ...account,
          appLockHash: created.hash,
        };
        cacheCloudProfile(updatedAccount);
        onAppLockCreated(updatedAccount);
        return;
      }

      const result = await saveUserAppLockPassword(account.email, lockPassword);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onAppLockCreated(result.account);
    } catch (err) {
      setError((err as Error)?.message || 'Failed to save App Lock password to cloud.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="center-stage">
      <section className="glass-panel lock-card animate-enter" aria-label="Create App Lock Password">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, gap: 8, flexWrap: 'wrap' }}>
          <span className="badge badge-teal">
            <ShieldCheck size={14} /> Mandatory Step 2 of 2
          </span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {account.email}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'var(--accent-teal-soft)',
              border: '1px solid rgba(20, 184, 166, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-teal)',
              flexShrink: 0,
            }}
          >
            <Lock size={22} />
          </div>
          <div>
            <h1 className="display-title" style={{ fontSize: '1.5rem', lineHeight: 1.2 }}>
              Create Your App Lock Password
            </h1>
            <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Required every time you reopen Yukti Marg to safeguard your personal insights.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 20 }}>
          <div className="field-group">
            <label className="field-label" htmlFor="setup-applock">
              App Lock Password
            </label>
            <div className="input-wrap">
              <span className="input-icon">
                <ShieldAlert size={17} />
              </span>
              <input
                id="setup-applock"
                type={showLock ? 'text' : 'password'}
                className="input-control has-left-icon has-right-btn"
                placeholder="e.g., Path@2026"
                value={lockPassword}
                onChange={(e) => {
                  setLockPassword(e.target.value);
                  if (error) setError(null);
                }}
                autoComplete="new-password"
              />
              <button
                type="button"
                className="input-eye-btn"
                onClick={() => setShowLock((p) => !p)}
                aria-label={showLock ? 'Hide App Lock password' : 'Show App Lock password'}
              >
                {showLock ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            {lockPassword.length > 0 && (
              <div style={{ marginTop: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Security strength</span>
                  <span style={{ color: strengthColors[validation.strengthLabel], fontWeight: 600 }}>
                    {validation.strengthLabel}
                  </span>
                </div>
                <div className="progress-track" style={{ height: 5 }}>
                  <div
                    style={{
                      width: `${Math.max(15, (validation.strengthScore / 4) * 100)}%`,
                      height: '100%',
                      background: strengthColors[validation.strengthLabel],
                      borderRadius: 999,
                      transition: 'width 0.2s ease, background 0.2s ease',
                    }}
                  />
                </div>
              </div>
            )}

            <ul className="rule-list" aria-label="Password requirements">
              <li className={`rule-item ${validation.rules.hasLetter ? 'met' : ''}`}>
                {validation.rules.hasLetter ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                <span>At least one uppercase or lowercase letter (A–Z, a–z)</span>
              </li>
              <li className={`rule-item ${validation.rules.hasNumber ? 'met' : ''}`}>
                {validation.rules.hasNumber ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                <span>At least one number (0–9)</span>
              </li>
              <li className={`rule-item ${validation.rules.hasSpecialChar ? 'met' : ''}`}>
                {validation.rules.hasSpecialChar ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                <span>At least one special character (such as @, #, $, or !)</span>
              </li>
              <li className={`rule-item ${validation.rules.noSpaces ? 'met' : ''}`}>
                {validation.rules.noSpaces ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                <span>No spaces</span>
              </li>
            </ul>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="setup-applock-confirm">
              Confirm App Lock Password
            </label>
            <div className="input-wrap">
              <span className="input-icon">
                <Lock size={17} />
              </span>
              <input
                id="setup-applock-confirm"
                type={showConfirm ? 'text' : 'password'}
                className="input-control has-left-icon has-right-btn"
                placeholder="Re-enter your App Lock password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (error) setError(null);
                }}
                autoComplete="new-password"
              />
              <button
                type="button"
                className="input-eye-btn"
                onClick={() => setShowConfirm((p) => !p)}
                aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
              >
                {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {confirmPassword.length > 0 && (
              <span
                style={{
                  fontSize: '0.79rem',
                  color: passwordsMatch ? '#6ee7b7' : '#fda4af',
                }}
              >
                {passwordsMatch ? 'Passwords match' : 'Passwords do not match yet'}
              </span>
            )}
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-teal"
            disabled={saving || !validation.valid || !passwordsMatch}
            style={{ width: '100%' }}
          >
            {saving ? 'Securing Your App Lock…' : 'Enable App Lock & Enter Yukti Marg'}
          </button>
        </form>

        <div
          style={{
            marginTop: 18,
            paddingTop: 16,
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Salted PBKDF2-SHA256 {account.provider !== 'local-demo' ? '· Synced to Cloud' : ''}
          </span>
          <button type="button" className="btn btn-ghost" onClick={onSignOut} style={{ fontSize: '0.82rem' }}>
            <LogOut size={15} /> Switch Account
          </button>
        </div>
      </section>
    </main>
  );
}
