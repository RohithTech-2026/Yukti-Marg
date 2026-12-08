import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { UserAccount } from '../types/app';
import { saveUserAppLockPassword, verifyUserAppLockPassword } from '../utils/storage';
import { validateAppLockPassword } from '../utils/validation';

interface SecuritySettingsViewProps {
  account: UserAccount;
  onAccountUpdated: (account: UserAccount) => void;
  onLockNow: () => void;
  onReplayWelcome: () => void;
  onSignOut: () => void;
}

export function SecuritySettingsView({
  account,
  onAccountUpdated,
  onLockNow,
  onReplayWelcome,
  onSignOut,
}: SecuritySettingsViewProps) {
  const [currentLock, setCurrentLock] = useState('');
  const [newLock, setNewLock] = useState('');
  const [confirmNewLock, setConfirmNewLock] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const validation = validateAppLockPassword(newLock);
  const matches = confirmNewLock.length > 0 && newLock === confirmNewLock;

  const handleUpdateLock = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const verified = await verifyUserAppLockPassword(account.email, currentLock);
    if (!verified.ok) {
      setError(verified.error);
      return;
    }

    if (!validation.valid) {
      setError(validation.error ?? 'New App Lock password does not meet security rules.');
      return;
    }

    if (newLock !== confirmNewLock) {
      setError('New App Lock passwords do not match.');
      return;
    }

    setSaving(true);
    try {
      const updated = await saveUserAppLockPassword(account.email, newLock);
      if (!updated.ok) {
        setError(updated.error);
        return;
      }
      onAccountUpdated(updated.account);
      setCurrentLock('');
      setNewLock('');
      setConfirmNewLock('');
      setSuccess('Your App Lock password has been updated securely.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid-2">
      {/* Account & Vault Status */}
      <section className="glass-panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <span className="badge badge-teal">
            <ShieldCheck size={13} /> Security Overview
          </span>
          <h2 style={{ margin: '10px 0 4px', fontSize: '1.25rem' }}>
            Account &amp; App Lock Status
          </h2>
          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            Manage how Yukti Marg protects your personal reflections and career plans.
          </p>
        </div>

        <div className="glass-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Signed-in Name</span>
            <strong>{account.fullName}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Gmail Account</span>
            <strong>{account.email}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>App Lock Protection</span>
            <span style={{ color: '#6ee7b7', fontWeight: 600 }}>Mandatory &amp; Active</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Hash Algorithm</span>
            <span>Salted PBKDF2-SHA256</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
          <button type="button" className="btn btn-primary" onClick={onLockNow}>
            <Lock size={16} /> Lock App Now (Test Reopen Lock)
          </button>
          <button type="button" className="btn btn-secondary" onClick={onReplayWelcome}>
            <RotateCcw size={16} /> Preview First-Time Welcome Screen
          </button>
          <button type="button" className="btn btn-danger-outline" onClick={onSignOut}>
            <LogOut size={16} /> Sign Out of Gmail Account
          </button>
        </div>
      </section>

      {/* Change App Lock Password */}
      <section className="glass-panel" style={{ padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <span className="badge badge-amber">
              <KeyRound size={13} /> Rotate App Lock
            </span>
            <h2 style={{ margin: '10px 0 4px', fontSize: '1.25rem' }}>
              Update App Lock Password
            </h2>
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setShowPasswords((p) => !p)}
            style={{ fontSize: '0.82rem' }}
          >
            {showPasswords ? <EyeOff size={15} /> : <Eye size={15} />}
            {showPasswords ? 'Hide' : 'Show'}
          </button>
        </div>

        <form onSubmit={handleUpdateLock} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="field-group">
            <label className="field-label" htmlFor="sec-cur-lock">
              Current App Lock Password
            </label>
            <input
              id="sec-cur-lock"
              type={showPasswords ? 'text' : 'password'}
              className="input-control"
              value={currentLock}
              onChange={(e) => setCurrentLock(e.target.value)}
              placeholder="Verify current App Lock password"
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="sec-new-lock">
              New App Lock Password
            </label>
            <input
              id="sec-new-lock"
              type={showPasswords ? 'text' : 'password'}
              className="input-control"
              value={newLock}
              onChange={(e) => setNewLock(e.target.value)}
              placeholder="e.g., Compass#99"
            />
            <ul className="rule-list">
              <li className={`rule-item ${validation.rules.hasLetter ? 'met' : ''}`}>
                {validation.rules.hasLetter ? <CheckCircle2 size={14} /> : <Circle size={14} />}
                <span>At least one uppercase or lowercase letter</span>
              </li>
              <li className={`rule-item ${validation.rules.hasNumber ? 'met' : ''}`}>
                {validation.rules.hasNumber ? <CheckCircle2 size={14} /> : <Circle size={14} />}
                <span>At least one number</span>
              </li>
              <li className={`rule-item ${validation.rules.hasSpecialChar ? 'met' : ''}`}>
                {validation.rules.hasSpecialChar ? <CheckCircle2 size={14} /> : <Circle size={14} />}
                <span>At least one special character (@, #, $, !, etc.)</span>
              </li>
            </ul>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="sec-confirm-lock">
              Confirm New App Lock Password
            </label>
            <input
              id="sec-confirm-lock"
              type={showPasswords ? 'text' : 'password'}
              className="input-control"
              value={confirmNewLock}
              onChange={(e) => setConfirmNewLock(e.target.value)}
              placeholder="Re-enter new App Lock password"
            />
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{success}</span>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-teal"
            disabled={saving || !currentLock || !validation.valid || !matches}
          >
            {saving ? 'Updating…' : 'Save New App Lock Password'}
          </button>
        </form>
      </section>
    </div>
  );
}
