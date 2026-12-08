import {
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  PhoneCall,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { LockoutState, UserAccount } from '../types/app';
import { getLockoutState, verifyAccountAppLock } from '../utils/storage';
import { AiPhoneCallModal } from './AiPhoneCallModal';
import { AppLogo } from './AppLogo';

interface AppLockVerifyScreenProps {
  account: UserAccount;
  onUnlockSuccess: () => void;
  onSignOut: () => void;
}

export function AppLockVerifyScreen({
  account,
  onUnlockSuccess,
  onSignOut,
}: AppLockVerifyScreenProps) {
  const [candidate, setCandidate] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [lockout, setLockout] = useState<LockoutState>(() =>
    getLockoutState(account.email)
  );
  const [cooldownSec, setCooldownSec] = useState<number>(() => {
    const initial = getLockoutState(account.email);
    if (initial.lockedUntil && initial.lockedUntil > Date.now()) {
      return Math.ceil((initial.lockedUntil - Date.now()) / 1000);
    }
    return 0;
  });

  useEffect(() => {
    if (!lockout.lockedUntil) {
      return;
    }

    const updateTimer = () => {
      const remaining = lockout.lockedUntil ? lockout.lockedUntil - Date.now() : 0;
      if (remaining <= 0) {
        setCooldownSec(0);
        setLockout(getLockoutState(account.email));
        setError(null);
      } else {
        setCooldownSec(Math.ceil(remaining / 1000));
      }
    };

    const immediate = window.setTimeout(updateTimer, 0);
    const interval = window.setInterval(updateTimer, 500);
    return () => {
      window.clearTimeout(immediate);
      window.clearInterval(interval);
    };
  }, [lockout.lockedUntil, account.email]);

  const isLockedOut = cooldownSec > 0;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isLockedOut) return;

    setError(null);
    setVerifying(true);
    try {
      const result = await verifyAccountAppLock(account, candidate);
      if (!result.ok) {
        setError(result.error);
        setLockout(result.lockout);
        setCandidate('');
        return;
      }
      onUnlockSuccess();
    } finally {
      setVerifying(false);
    }
  };

  return (
    <main className="center-stage">
      <section className="glass-panel lock-card animate-enter" aria-label="App Lock Verification">
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div
            style={{
              width: 76,
              height: 76,
              margin: '0 auto 16px',
              position: 'relative',
            }}
          >
            {account.photoURL ? (
              <img
                src={account.photoURL}
                alt={account.fullName}
                referrerPolicy="no-referrer"
                style={{
                  width: 76,
                  height: 76,
                  borderRadius: 22,
                  objectFit: 'cover',
                  border: '2px solid rgba(245, 158, 11, 0.5)',
                  boxShadow: '0 10px 28px -6px rgba(2, 6, 23, 0.8)',
                }}
              />
            ) : (
              <AppLogo size={76} radius={20} />
            )}
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                right: -6,
                bottom: -6,
                width: 28,
                height: 28,
                borderRadius: 999,
                background: 'var(--bg-canvas)',
                border: '1.5px solid var(--accent-amber)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--accent-amber)',
              }}
            >
              <Lock size={14} />
            </span>
          </div>

          <span className="badge badge-indigo" style={{ marginBottom: 10 }}>
            <ShieldCheck size={13} /> Yukti Marg Protected Vault
          </span>

          <h1 className="display-title" style={{ fontSize: '1.6rem', marginTop: 4 }}>
            Welcome back, {account.fullName}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: '6px 0 0' }}>
            Signed in as <strong style={{ color: 'var(--text-secondary)' }}>{account.email}</strong>
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="field-group">
            <label className="field-label" htmlFor="verify-applock">
              Enter App Lock Password
            </label>
            <div className="input-wrap">
              <span className="input-icon">
                <ShieldCheck size={17} />
              </span>
              <input
                id="verify-applock"
                type={showPassword ? 'text' : 'password'}
                className={`input-control has-left-icon has-right-btn ${error ? 'is-invalid' : ''}`}
                placeholder="Enter your App Lock password"
                value={candidate}
                onChange={(e) => {
                  setCandidate(e.target.value);
                  if (error) setError(null);
                }}
                disabled={isLockedOut}
                autoFocus
                autoComplete="current-password"
              />
              <button
                type="button"
                className="input-eye-btn"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? 'Hide App Lock password' : 'Show App Lock password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>
                {isLockedOut
                  ? `Too many incorrect attempts. Please wait ${cooldownSec}s before trying again.`
                  : error}
              </span>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={verifying || isLockedOut}
            style={{ width: '100%' }}
          >
            <Unlock size={17} />
            {isLockedOut
              ? `Locked (${cooldownSec}s)`
              : verifying
              ? 'Verifying…'
              : 'Unlock Yukti Marg'}
          </button>
        </form>

        <div
          style={{
            marginTop: 22,
            paddingTop: 16,
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setSupportOpen(true)}
            style={{ fontSize: '0.82rem', color: '#6ee7b7', paddingLeft: 0 }}
          >
            <PhoneCall size={15} /> Need Help? AI Support Call
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onSignOut}
            style={{ fontSize: '0.82rem' }}
          >
            <LogOut size={15} /> Sign Out / Switch Account
          </button>
        </div>
      </section>

      <AiPhoneCallModal
        isOpen={supportOpen}
        onClose={() => setSupportOpen(false)}
        initialTopic="account"
        account={account}
      />
    </main>
  );
}
