import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  updateProfile,
  type AuthError,
} from 'firebase/auth';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Cloud,
  Compass,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  KeyRound,
  Mail,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  User,
  UserCheck,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useI18n } from '../i18n';
import type { UserAccount } from '../types/app';
import {
  firebaseAuth,
  googleProvider,
  isFirebaseConfigured,
} from '../utils/firebase';
import { loadOrCreateCloudProfile } from '../utils/firestoreService';
import {
  authenticateAppEmailUser,
  DEMO_ACCOUNT,
  hasUsedGuestPreview,
  registerAppEmailAccount,
  startOneTimeGuestSession,
} from '../utils/storage';
import { validateAccountPassword, validateEmailAddress } from '../utils/validation';
import { AppLogo } from './AppLogo';
import { LanguageSelector } from './LanguageSelector';
import { PrivacyPolicyModal } from './PrivacyPolicyModal';

interface LoginScreenProps {
  onLoginSuccess: (account: UserAccount) => void;
  onReplayWelcome: () => void;
}

function GoogleIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function mapFirebaseAuthError(err: unknown): string {
  const code = (err as AuthError | undefined)?.code ?? '';
  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before finishing. Please try again.';
    case 'auth/cancelled-popup-request':
      return 'Sign-in was interrupted. Please click Continue with Google once more.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase Auth settings yet. Add it under Authentication → Settings → Authorized domains.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials or use Google Sign-In.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in or using Google Sign-In.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to Firebase. Please check your internet connection.';
    default:
      return (err as Error)?.message || 'Authentication failed. Please try again.';
  }
}

export function LoginScreen({ onLoginSuccess, onReplayWelcome }: LoginScreenProps) {
  const { t } = useI18n();
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [showEmailForm, setShowEmailForm] = useState(!isFirebaseConfigured);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [guestUsed, setGuestUsed] = useState(() => hasUsedGuestPreview());

  const resetMessages = () => {
    setEmailError(null);
    setPasswordError(null);
    setFormError(null);
    setFormSuccess(null);
  };

  const handleModeChange = (nextMode: 'signin' | 'signup' | 'reset') => {
    setMode(nextMode);
    resetMessages();
  };

  const handleGoogleSignIn = async () => {
    resetMessages();
    if (!isFirebaseConfigured || !firebaseAuth || !googleProvider) {
      setFormError(t('login.firebasePending'));
      return;
    }

    setGoogleLoading(true);
    try {
      const cred = await signInWithPopup(firebaseAuth, googleProvider);
      const { account } = await loadOrCreateCloudProfile(cred.user);
      onLoginSuccess(account);
    } catch (err) {
      const code = (err as AuthError | undefined)?.code ?? '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        await signInWithRedirect(firebaseAuth, googleProvider);
        return;
      }
      setFormError(mapFirebaseAuthError(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGuestStart = () => {
    resetMessages();
    const result = startOneTimeGuestSession();
    if (!result.ok) {
      setGuestUsed(true);
      setFormError(t('login.guestUsedError'));
      return;
    }
    setGuestUsed(true);
    onLoginSuccess(result.account);
  };

  const handleFillDemo = () => {
    setShowEmailForm(true);
    setMode('signin');
    setEmail(DEMO_ACCOUNT.email);
    setPassword(DEMO_ACCOUNT.password);
    resetMessages();
  };

  const handlePasswordReset = async (event: FormEvent) => {
    event.preventDefault();
    resetMessages();

    const emailCheck = validateEmailAddress(email);
    if (!emailCheck.valid) {
      setEmailError(t('login.invalidEmailError'));
      return;
    }

    if (!isFirebaseConfigured || !firebaseAuth) {
      setFormError(t('login.resetLocalNotice'));
      return;
    }

    setSubmitting(true);
    try {
      await sendPasswordResetEmail(firebaseAuth, emailCheck.normalized);
      setFormSuccess(t('login.resetSentSuccess'));
    } catch (err) {
      setFormError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSubmit = async (event: FormEvent) => {
    event.preventDefault();
    resetMessages();

    const emailCheck = validateEmailAddress(email);
    const passCheck = validateAccountPassword(
      password,
      mode === 'signup' ? 'signup' : 'signin'
    );

    let hasFieldError = false;
    if (!emailCheck.valid) {
      setEmailError(t('login.invalidEmailError'));
      hasFieldError = true;
    }
    if (!passCheck.valid) {
      setPasswordError(passCheck.error ?? 'Invalid password.');
      hasFieldError = true;
    }
    if (mode === 'signup' && fullName.trim().length < 2) {
      setFormError(t('login.invalidNameError'));
      hasFieldError = true;
    }

    if (hasFieldError) {
      return;
    }

    setSubmitting(true);
    try {
      if (isFirebaseConfigured && firebaseAuth) {
        const userCred =
          mode === 'signin'
            ? await signInWithEmailAndPassword(firebaseAuth, emailCheck.normalized, password)
            : await createUserWithEmailAndPassword(firebaseAuth, emailCheck.normalized, password);

        if (mode === 'signup' && fullName.trim()) {
          await updateProfile(userCred.user, { displayName: fullName.trim() });
        }

        const { account } = await loadOrCreateCloudProfile(
          userCred.user,
          mode === 'signup' ? fullName.trim() : undefined
        );
        onLoginSuccess(account);
        return;
      }

      const result =
        mode === 'signin'
          ? await authenticateAppEmailUser({ email: emailCheck.normalized, password })
          : await registerAppEmailAccount({
              fullName,
              email: emailCheck.normalized,
              password,
            });

      if (!result.ok) {
        setFormError(result.error);
        return;
      }
      onLoginSuccess(result.account);
    } catch (err) {
      setFormError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="center-stage">
      <section className="glass-panel auth-shell animate-enter" aria-label={t('login.title')}>
        {/* Left knowledge-and-growth informational pane */}
        <div className="auth-brand-pane">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 22, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <AppLogo size={46} radius={13} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.08rem' }}>{t('common.appName')}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {t('common.appTagline')}
                  </div>
                </div>
              </div>
              <LanguageSelector compact id="login-language-select" />
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
              <span className="badge badge-amber">
                <GraduationCap size={14} /> {t('welcome.pillarLifeTitle')}
              </span>
              <span className="badge badge-teal">
                <Compass size={14} /> {t('welcome.pillarCareerTitle')}
              </span>
            </div>

            <h1 className="display-title" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.05rem)', lineHeight: 1.18 }}>
              {t('login.heroPrefix')}{' '}
              <span className="gradient-text-hero">{t('login.heroHighlight')}</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 12, fontSize: '0.92rem' }}>
              {t('login.heroDesc')}
            </p>

            <div
              className="glass-card"
              style={{
                padding: 15,
                marginTop: 18,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: '0.86rem' }}>
                <ShieldCheck size={17} color="#2dd4bf" />
                {t('login.guestLimitTitle')}
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
                {t('login.guestLimitDesc')}
              </p>
              <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: 0, opacity: 0.9 }}>
                {t('login.guestLimitationNote')}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onReplayWelcome}
              style={{ fontSize: '0.82rem', paddingLeft: 0 }}
            >
              <RotateCcw size={15} /> {t('login.replayWelcome')}
            </button>

            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setPrivacyOpen(true)}
              style={{ fontSize: '0.82rem' }}
            >
              <FileText size={15} /> {t('common.privacyPolicy')}
            </button>
          </div>
        </div>

        {/* Right authentication pane */}
        <div className="auth-form-pane">
          <div style={{ marginBottom: 16 }}>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.35rem', fontWeight: 700 }}>
              {t('login.title')}
            </h2>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {t('login.subtitle')}
            </p>
          </div>

          {/* Primary Google OAuth CTA */}
          <button
            type="button"
            className="btn btn-google"
            onClick={handleGoogleSignIn}
            disabled={googleLoading || submitting}
            style={{ width: '100%' }}
          >
            <GoogleIcon />
            <span>{googleLoading ? t('login.googleConnecting') : t('login.googleBtn')}</span>
          </button>

          {/* Limited One-Use Guest Mode */}
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleGuestStart}
            disabled={googleLoading || submitting || guestUsed}
            style={{ width: '100%', marginTop: 10 }}
          >
            <UserCheck size={16} />
            <span>{guestUsed ? t('login.guestLimitTitle') + ' (Used)' : t('login.guestBtn')}</span>
          </button>

          {!isFirebaseConfigured && (
            <div className="alert alert-info" style={{ marginTop: 12, fontSize: '0.8rem' }}>
              <Cloud size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{t('login.firebasePending')}</span>
            </div>
          )}

          <div className="auth-divider">
            <span>{t('login.orDivider')}</span>
          </div>

          {!showEmailForm ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowEmailForm(true)}
              style={{ width: '100%' }}
            >
              <Mail size={16} /> {t('login.useEmailBtn')}
            </button>
          ) : mode === 'reset' ? (
            <form onSubmit={handlePasswordReset} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
              <div>
                <h3 style={{ margin: '0 0 4px', fontSize: '1.02rem' }}>{t('login.resetTitle')}</h3>
                <p style={{ margin: 0, fontSize: '0.81rem', color: 'var(--text-muted)' }}>
                  {t('login.resetDesc')}
                </p>
              </div>

              <div className="alert alert-info" style={{ fontSize: '0.78rem' }}>
                <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{t('login.resetGoogleHint')}</span>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="reset-email">
                  {t('login.emailLabel')}
                </label>
                <input
                  id="reset-email"
                  type="email"
                  className={`input-control ${emailError ? 'is-invalid' : ''}`}
                  placeholder={t('login.emailPlaceholder')}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError(null);
                  }}
                  autoComplete="email"
                />
                {emailError && (
                  <span role="alert" style={{ fontSize: '0.79rem', color: '#fda4af' }}>
                    {emailError}
                  </span>
                )}
              </div>

              {formError && (
                <div className="alert alert-error" role="alert">
                  <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{formError}</span>
                </div>
              )}

              {formSuccess && (
                <div className="alert alert-success" role="status">
                  <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{formSuccess}</span>
                </div>
              )}

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handleModeChange('signin')}
                >
                  {t('common.back')}
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                  style={{ flex: 1 }}
                >
                  {submitting ? t('login.verifying') : t('login.sendResetBtn')}
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="segmented-tabs" role="tablist" aria-label={t('login.useEmailBtn')}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signin'}
                  className={`segmented-tab ${mode === 'signin' ? 'active' : ''}`}
                  onClick={() => handleModeChange('signin')}
                >
                  {t('login.signInTab')}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  className={`segmented-tab ${mode === 'signup' ? 'active' : ''}`}
                  onClick={() => handleModeChange('signup')}
                >
                  {t('login.signUpTab')}
                </button>
              </div>

              <div className="alert alert-info" style={{ marginBottom: 12, fontSize: '0.78rem' }}>
                <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{t('login.gmailWarning')}</span>
              </div>

              <form onSubmit={handleEmailSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
                {mode === 'signup' && (
                  <div className="field-group">
                    <label className="field-label" htmlFor="login-fullname">
                      {t('login.fullNameLabel')}
                    </label>
                    <div className="input-wrap">
                      <span className="input-icon">
                        <User size={17} />
                      </span>
                      <input
                        id="login-fullname"
                        type="text"
                        className="input-control has-left-icon"
                        placeholder={t('login.fullNamePlaceholder')}
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (formError) setFormError(null);
                        }}
                        autoComplete="name"
                      />
                    </div>
                  </div>
                )}

                <div className="field-group">
                  <label className="field-label" htmlFor="login-email">
                    {t('login.emailLabel')}
                  </label>
                  <div className="input-wrap">
                    <span className="input-icon">
                      <Mail size={17} />
                    </span>
                    <input
                      id="login-email"
                      type="email"
                      className={`input-control has-left-icon ${emailError ? 'is-invalid' : ''}`}
                      placeholder={t('login.emailPlaceholder')}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (emailError) setEmailError(null);
                        if (formError) setFormError(null);
                      }}
                      autoComplete="email"
                    />
                  </div>
                  {emailError && (
                    <span role="alert" style={{ fontSize: '0.8rem', color: '#fda4af' }}>
                      {emailError}
                    </span>
                  )}
                </div>

                <div className="field-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="field-label" htmlFor="login-password">
                      {t('login.passwordLabel')}
                    </label>
                    {mode === 'signin' && (
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => handleModeChange('reset')}
                        style={{ padding: '2px 6px', fontSize: '0.76rem', color: 'var(--accent-teal-bright)' }}
                      >
                        {t('login.forgotPasswordBtn')}
                      </button>
                    )}
                  </div>
                  <div className="input-wrap">
                    <span className="input-icon">
                      <KeyRound size={17} />
                    </span>
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      className={`input-control has-left-icon has-right-btn ${
                        passwordError ? 'is-invalid' : ''
                      }`}
                      placeholder={
                        mode === 'signin'
                          ? t('login.passwordPlaceholderSignIn')
                          : t('login.passwordPlaceholderSignUp')
                      }
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (passwordError) setPasswordError(null);
                        if (formError) setFormError(null);
                      }}
                      autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                    />
                    <button
                      type="button"
                      className="input-eye-btn"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                  {passwordError && (
                    <span role="alert" style={{ fontSize: '0.8rem', color: '#fda4af' }}>
                      {passwordError}
                    </span>
                  )}
                </div>

                {formError && (
                  <div className="alert alert-error" role="alert">
                    <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>{formError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting || googleLoading}
                  style={{ width: '100%', marginTop: 2 }}
                >
                  {submitting
                    ? t('login.verifying')
                    : mode === 'signin'
                    ? t('login.submitSignIn')
                    : t('login.submitSignUp')}
                  <ArrowRight size={17} />
                </button>
              </form>
            </>
          )}

          {formError && !showEmailForm && (
            <div className="alert alert-error" role="alert" style={{ marginTop: 14 }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{formError}</span>
            </div>
          )}

          {!isFirebaseConfigured && mode === 'signin' && (
            <div
              className="alert alert-info"
              style={{
                marginTop: 14,
                flexDirection: 'column',
                alignItems: 'stretch',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: '0.82rem' }}>
                  <Sparkles size={14} /> {t('login.demoLabel')}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '5px 11px', fontSize: '0.76rem' }}
                  onClick={handleFillDemo}
                >
                  {t('login.fillDemoBtn')}
                </button>
              </div>
              <div style={{ fontSize: '0.77rem', opacity: 0.92 }}>
                <code>{DEMO_ACCOUNT.email}</code> · <code>{DEMO_ACCOUNT.password}</code>
              </div>
            </div>
          )}
        </div>
      </section>

      <PrivacyPolicyModal isOpen={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </main>
  );
}
