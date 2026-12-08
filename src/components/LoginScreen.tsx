import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  updateProfile,
  type AuthError,
} from 'firebase/auth';
import {
  AlertCircle,
  ArrowRight,
  Cloud,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Mail,
  PhoneCall,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { UserAccount } from '../types/app';
import {
  firebaseAuth,
  googleProvider,
  isFirebaseConfigured,
} from '../utils/firebase';
import { loadOrCreateCloudProfile } from '../utils/firestoreService';
import {
  authenticateGmailUser,
  DEMO_ACCOUNT,
  registerGmailAccount,
} from '../utils/storage';
import { validateAccountPassword } from '../utils/validation';
import { AiPhoneCallModal } from './AiPhoneCallModal';
import { AppLogo } from './AppLogo';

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
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [showEmailForm, setShowEmailForm] = useState(!isFirebaseConfigured);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [supportModalOpen, setSupportModalOpen] = useState(false);

  const resetErrors = () => {
    setEmailError(null);
    setPasswordError(null);
    setFormError(null);
  };

  const handleModeChange = (nextMode: 'signin' | 'signup') => {
    setMode(nextMode);
    resetErrors();
  };

  const handleGoogleSignIn = async () => {
    resetErrors();
    if (!isFirebaseConfigured || !firebaseAuth || !googleProvider) {
      setFormError(
        'Firebase environment keys are not configured yet in .env.local. Connect your Firebase project or try Local Demo below.'
      );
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

  const handleFillDemo = () => {
    setShowEmailForm(true);
    setMode('signin');
    setEmail(DEMO_ACCOUNT.email);
    setPassword(DEMO_ACCOUNT.password);
    resetErrors();
  };

  const handleEmailSubmit = async (event: FormEvent) => {
    event.preventDefault();
    resetErrors();

    const trimmedEmail = email.trim().toLowerCase();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
    const passCheck = validateAccountPassword(password, mode);

    let hasFieldError = false;
    if (!emailValid) {
      setEmailError('Please enter a valid email address.');
      hasFieldError = true;
    }
    if (!passCheck.valid) {
      setPasswordError(passCheck.error ?? 'Invalid password.');
      hasFieldError = true;
    }
    if (mode === 'signup' && fullName.trim().length < 2) {
      setFormError('Please enter your full name (at least 2 characters).');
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
            ? await signInWithEmailAndPassword(firebaseAuth, trimmedEmail, password)
            : await createUserWithEmailAndPassword(firebaseAuth, trimmedEmail, password);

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

      // Local preview fallback when Firebase env config is not yet supplied
      const result =
        mode === 'signin'
          ? await authenticateGmailUser({ email: trimmedEmail, password })
          : await registerGmailAccount({ fullName, email: trimmedEmail, password });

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
      <section className="glass-panel auth-shell animate-enter" aria-label="Student Sign In">
        {/* Left informational pane */}
        <div className="auth-brand-pane">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 22 }}>
              <AppLogo size={46} radius={13} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.08rem' }}>Yukti Marg</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Student Life &amp; Career Compass
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
              <span className="badge badge-amber">
                <GraduationCap size={14} /> Built for Students
              </span>
              <span className="badge badge-emerald">
                <span className="live-dot" /> AI Phone Support
              </span>
            </div>

            <h1 className="display-title" style={{ fontSize: 'clamp(1.65rem, 3vw, 2.1rem)', lineHeight: 1.18 }}>
              Your calm space for{' '}
              <span className="gradient-text-hero">life clarity &amp; career direction</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 12, fontSize: '0.94rem' }}>
              Sign in with Google to save your life balance wheel, private reflections, study
              goals, and 30/60/90-day career milestones securely in Cloud Firestore.
            </p>

            <div
              className="glass-card"
              style={{
                padding: 16,
                marginTop: 20,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: '0.88rem' }}>
                <ShieldCheck size={17} color="#2dd4bf" />
                Cloud Sync + Personal App Lock
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
                1. Instant sign-in with your Google account via Firebase Authentication.
                <br />
                2. Real-time Cloud Firestore database synced across mobile &amp; desktop.
                <br />
                3. Mandatory personal App Lock PIN/password every time you reopen the app.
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
              <RotateCcw size={15} /> Replay Welcome
            </button>

            <button
              type="button"
              className="btn btn-call"
              onClick={() => setSupportModalOpen(true)}
              style={{ fontSize: '0.8rem', padding: '8px 14px' }}
            >
              <PhoneCall size={14} /> AI Support Call
            </button>
          </div>
        </div>

        {/* Right authentication pane */}
        <div className="auth-form-pane">
          <div style={{ marginBottom: 18 }}>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.35rem', fontWeight: 700 }}>
              Sign in to Yukti Marg
            </h2>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Continue seamlessly with Google or email credentials.
            </p>
          </div>

          {/* Primary Google Sign-In CTA */}
          <button
            type="button"
            className="btn btn-google"
            onClick={handleGoogleSignIn}
            disabled={googleLoading || submitting}
            style={{ width: '100%' }}
          >
            <GoogleIcon />
            <span>{googleLoading ? 'Connecting to Google…' : 'Continue with Google'}</span>
          </button>

          {!isFirebaseConfigured && (
            <div className="alert alert-info" style={{ marginTop: 14, fontSize: '0.82rem' }}>
              <Cloud size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Firebase Setup Pending:</strong> Add your Firebase Web config in{' '}
                <code>.env.local</code> to activate live Google Login &amp; Firestore cloud sync.
              </div>
            </div>
          )}

          <div className="auth-divider">
            <span>or use email</span>
          </div>

          {!showEmailForm ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowEmailForm(true)}
              style={{ width: '100%' }}
            >
              <Mail size={16} /> Sign in with Email &amp; Password
            </button>
          ) : (
            <>
              <div className="segmented-tabs" role="tablist" aria-label="Email Authentication Mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signin'}
                  className={`segmented-tab ${mode === 'signin' ? 'active' : ''}`}
                  onClick={() => handleModeChange('signin')}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  className={`segmented-tab ${mode === 'signup' ? 'active' : ''}`}
                  onClick={() => handleModeChange('signup')}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleEmailSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {mode === 'signup' && (
                  <div className="field-group">
                    <label className="field-label" htmlFor="login-fullname">
                      Student Name
                    </label>
                    <div className="input-wrap">
                      <span className="input-icon">
                        <User size={17} />
                      </span>
                      <input
                        id="login-fullname"
                        type="text"
                        className="input-control has-left-icon"
                        placeholder="e.g., Priya Nair"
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
                  <label className="field-label" htmlFor="login-gmail">
                    Email Address
                  </label>
                  <div className="input-wrap">
                    <span className="input-icon">
                      <Mail size={17} />
                    </span>
                    <input
                      id="login-gmail"
                      type="email"
                      className={`input-control has-left-icon ${emailError ? 'is-invalid' : ''}`}
                      placeholder="your.name@gmail.com"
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
                  <label className="field-label" htmlFor="login-password">
                    Password
                  </label>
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
                          ? 'Enter your password'
                          : 'Create password (6+ characters)'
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
                    ? 'Verifying Credentials…'
                    : mode === 'signin'
                    ? 'Sign In with Email'
                    : 'Create Student Account'}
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
                marginTop: 16,
                flexDirection: 'column',
                alignItems: 'stretch',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <Sparkles size={15} /> Offline Demo Preview
                </span>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                  onClick={handleFillDemo}
                >
                  Fill Demo Account
                </button>
              </div>
              <div style={{ fontSize: '0.79rem', opacity: 0.92 }}>
                Demo: <code>{DEMO_ACCOUNT.email}</code> · <code>{DEMO_ACCOUNT.password}</code>
              </div>
            </div>
          )}
        </div>
      </section>

      <AiPhoneCallModal
        isOpen={supportModalOpen}
        onClose={() => setSupportModalOpen(false)}
        initialTopic="account"
      />
    </main>
  );
}
