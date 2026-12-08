import {
  AlertCircle,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Cloud,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Languages,
  Lock,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useI18n } from '../i18n';
import type { SyncStatus, UserAccount } from '../types/app';
import { isFirebaseConfigured } from '../utils/firebase';
import { saveCloudAppLockHash } from '../utils/firestoreService';
import {
  cacheCloudProfile,
  clearLockoutState,
  createValidatedAppLockHash,
  saveUserAppLockPassword,
  verifyAccountAppLock,
} from '../utils/storage';
import { validateAppLockPassword } from '../utils/validation';
import { LanguageSelector } from './LanguageSelector';
import type { MotionPosterId } from './MotionPosterBackdrop';

const POSTER_OPTIONS: { id: 'auto' | MotionPosterId; label: string }[] = [
  { id: 'auto', label: 'Auto (Changes per screen & tab)' },
  { id: 'sunrise-compass', label: 'Sunrise Compass' },
  { id: 'sanctuary-vault', label: 'Sanctuary Vault' },
  { id: 'constellation', label: 'Discovery Constellation' },
  { id: 'horizon-journey', label: 'Horizon Journey' },
  { id: 'serene-lotus', label: 'Serene Lotus' },
  { id: 'ascent-blueprint', label: 'Ascent Blueprint' },
  { id: 'knowledge-prism', label: 'Knowledge Prism' },
  { id: 'momentum-pulse', label: 'Momentum Pulse' },
  { id: 'acoustic-aura', label: 'Acoustic Aura' },
  { id: 'observatory', label: 'Prism Observatory' },
];

interface SecuritySettingsViewProps {
  account: UserAccount;
  syncStatus: SyncStatus;
  onAccountUpdated: (account: UserAccount) => void;
  onLockNow: () => void;
  onReplayWelcome: () => void;
  onEditQuestionnaire: () => void;
  onOpenPrivacy: () => void;
  posterPreference: 'auto' | MotionPosterId;
  posterMotionPaused: boolean;
  onChangePosterPreference: (pref: 'auto' | MotionPosterId) => void;
  onTogglePosterMotion: (paused: boolean) => void;
  onSignOut: () => void;
}

export function SecuritySettingsView({
  account,
  syncStatus,
  onAccountUpdated,
  onLockNow,
  onReplayWelcome,
  onEditQuestionnaire,
  onOpenPrivacy,
  posterPreference,
  posterMotionPaused,
  onChangePosterPreference,
  onTogglePosterMotion,
  onSignOut,
}: SecuritySettingsViewProps) {
  const { t } = useI18n();
  const [currentLock, setCurrentLock] = useState('');
  const [newLock, setNewLock] = useState('');
  const [confirmNewLock, setConfirmNewLock] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const isGuest = Boolean(account.isGuest || account.provider === 'guest');
  const validation = validateAppLockPassword(newLock);
  const matches = confirmNewLock.length > 0 && newLock === confirmNewLock;

  const handleUpdateLock = async (event: FormEvent) => {
    event.preventDefault();
    if (isGuest) return;
    setError(null);
    setSuccess(null);

    const verified = await verifyAccountAppLock(account, currentLock);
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
      if (account.provider !== 'local-demo' && isFirebaseConfigured) {
        const created = await createValidatedAppLockHash(newLock);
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
        onAccountUpdated(updatedAccount);
      } else {
        const updated = await saveUserAppLockPassword(account.email, newLock);
        if (!updated.ok) {
          setError(updated.error);
          return;
        }
        onAccountUpdated(updated.account);
      }

      setCurrentLock('');
      setNewLock('');
      setConfirmNewLock('');
      setSuccess('Your App Lock password has been updated securely.');
    } catch (err) {
      setError((err as Error)?.message || 'Unable to update App Lock password.');
    } finally {
      setSaving(false);
    }
  };

  const providerLabel =
    account.provider === 'google'
      ? t('dashboard.authModeGoogle')
      : account.provider === 'email'
      ? t('dashboard.authModeEmail')
      : account.provider === 'guest'
      ? t('dashboard.authModeGuest')
      : t('dashboard.authModeDemo');

  const dbLabel =
    isGuest
      ? 'Session-only storage (One-Time Guest)'
      : account.provider === 'local-demo'
      ? 'Local Browser Storage'
      : syncStatus === 'offline'
      ? 'Cloud Firestore (Offline Cache)'
      : 'Cloud Firestore (Synced)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Language & Questionnaire Settings */}
      <div className="grid-2">
        <section className="glass-panel section-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span className="badge badge-teal">
            <Languages size={13} /> {t('common.languageLabel')}
          </span>
          <h2 style={{ margin: '4px 0 0', fontSize: '1.18rem' }}>
            {t('settings.languageSectionTitle')}
          </h2>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {t('settings.languageSectionDesc')}
          </p>
          <div style={{ marginTop: 4 }}>
            <LanguageSelector id="settings-language-select" />
          </div>
          <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            {t('common.fallbackLanguageNote')}
          </p>
        </section>

        <section className="glass-panel section-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span className="badge badge-indigo">
            <ClipboardCheck size={13} /> {t('dashboard.linkQuestionnaire')}
          </span>
          <h2 style={{ margin: '4px 0 0', fontSize: '1.18rem' }}>
            {t('settings.questionnaireSectionTitle')}
          </h2>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {t('settings.questionnaireSectionDesc')}
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 'auto' }}>
            <button type="button" className="btn btn-primary" onClick={onEditQuestionnaire}>
              <ClipboardCheck size={16} /> {t('settings.reviewUpdateBtn')}
            </button>
            <button type="button" className="btn btn-secondary" onClick={onOpenPrivacy}>
              <FileText size={16} /> {t('settings.viewPrivacyBtn')}
            </button>
          </div>
        </section>
      </div>

      {/* Motion Poster Background Settings */}
      <section className="glass-panel section-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <span className="badge badge-amber">
              <Sparkles size={13} /> Visual Motion Posters
            </span>
            <h2 style={{ margin: '8px 0 2px', fontSize: '1.15rem' }}>
              Dynamic Background Motion Posters
            </h2>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Automatically transitions animated themes across every screen and section, or lock your favorite poster.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              id="settings-poster-select"
              className="input-control"
              value={posterPreference}
              onChange={(e) =>
                onChangePosterPreference(e.target.value as 'auto' | MotionPosterId)
              }
              aria-label="Motion poster theme"
              style={{ width: 'auto', minWidth: 220 }}
            >
              {POSTER_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              className={`btn ${posterMotionPaused ? 'btn-secondary' : 'btn-teal'}`}
              onClick={() => onTogglePosterMotion(!posterMotionPaused)}
            >
              {posterMotionPaused ? 'Motion: Paused' : 'Motion: Dynamic'}
            </button>
          </div>
        </div>
      </section>

      <div className="grid-2">
        {/* Account & Vault Status */}
        <section className="glass-panel section-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="badge badge-teal">
              <ShieldCheck size={13} /> {t('settings.securitySectionTitle')}
            </span>
            <h2 style={{ margin: '10px 0 4px', fontSize: '1.22rem' }}>
              {t('settings.title')}
            </h2>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              {t('settings.subtitle')}
            </p>
          </div>

          <div className="glass-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 11 }}>
            {account.photoURL && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 10, borderBottom: '1px solid var(--border-subtle)' }}>
                <img
                  src={account.photoURL}
                  alt={account.fullName}
                  referrerPolicy="no-referrer"
                  style={{ width: 44, height: 44, borderRadius: 12, objectFit: 'cover' }}
                />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{account.fullName}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{account.email}</div>
                </div>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: '0.88rem', flexWrap: 'wrap' }}>
              <span style={{ color: 'var(--text-muted)' }}>Name</span>
              <strong>{account.fullName}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: '0.88rem', flexWrap: 'wrap' }}>
              <span style={{ color: 'var(--text-muted)' }}>Authentication</span>
              <strong>{providerLabel}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: '0.88rem', flexWrap: 'wrap' }}>
              <span style={{ color: 'var(--text-muted)' }}>Account Email</span>
              <strong>{account.email}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: '0.88rem', flexWrap: 'wrap' }}>
              <span style={{ color: 'var(--text-muted)' }}>Database Storage</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#5eead4', fontWeight: 600 }}>
                <Cloud size={14} /> {dbLabel}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: '0.88rem', flexWrap: 'wrap' }}>
              <span style={{ color: 'var(--text-muted)' }}>App Lock Protection</span>
              <span style={{ color: isGuest ? '#fcd34d' : '#6ee7b7', fontWeight: 600 }}>
                {isGuest ? t('settings.appLockGuest') : t('settings.appLockActive')}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
            {!isGuest && (
              <button type="button" className="btn btn-primary" onClick={onLockNow}>
                <Lock size={16} /> {t('common.lockNow')}
              </button>
            )}
            <button type="button" className="btn btn-secondary" onClick={onReplayWelcome}>
              <RotateCcw size={16} /> {t('login.replayWelcome')}
            </button>
            <button type="button" className="btn btn-danger-outline" onClick={onSignOut}>
              <LogOut size={16} /> {t('common.signOut')}
            </button>
          </div>
        </section>

        {/* Change App Lock Password */}
        <section className="glass-panel section-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 8 }}>
            <div>
              <span className="badge badge-amber">
                <KeyRound size={13} /> Rotate App Lock
              </span>
              <h2 style={{ margin: '10px 0 4px', fontSize: '1.22rem' }}>
                Update App Lock Password
              </h2>
            </div>
            {!isGuest && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setShowPasswords((p) => !p)}
                style={{ fontSize: '0.82rem' }}
              >
                {showPasswords ? <EyeOff size={15} /> : <Eye size={15} />}
                {showPasswords ? 'Hide' : 'Show'}
              </button>
            )}
          </div>

          {isGuest ? (
            <div className="alert alert-info">
              <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{t('settings.guestCannotUseCloudLock')}</span>
            </div>
          ) : (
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
          )}
        </section>
      </div>
    </div>
  );
}
