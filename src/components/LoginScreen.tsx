import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { UserAccount } from '../types/app';
import {
  authenticateGmailUser,
  DEMO_ACCOUNT,
  registerGmailAccount,
} from '../utils/storage';
import { validateAccountPassword, validateGmailAddress } from '../utils/validation';
import { AppLogo } from './AppLogo';

interface LoginScreenProps {
  onLoginSuccess: (account: UserAccount) => void;
  onReplayWelcome: () => void;
}

export function LoginScreen({ onLoginSuccess, onReplayWelcome }: LoginScreenProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const resetErrors = () => {
    setEmailError(null);
    setPasswordError(null);
    setFormError(null);
  };

  const handleModeChange = (nextMode: 'signin' | 'signup') => {
    setMode(nextMode);
    resetErrors();
  };

  const handleFillDemo = () => {
    setMode('signin');
    setEmail(DEMO_ACCOUNT.email);
    setPassword(DEMO_ACCOUNT.password);
    resetErrors();
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    resetErrors();

    const gmailCheck = validateGmailAddress(email);
    const passCheck = validateAccountPassword(password, mode);

    let hasFieldError = false;
    if (!gmailCheck.valid) {
      setEmailError(gmailCheck.error ?? 'Invalid Gmail address.');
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
      const result =
        mode === 'signin'
          ? await authenticateGmailUser({ email, password })
          : await registerGmailAccount({ fullName, email, password });

      if (!result.ok) {
        setFormError(result.error);
        return;
      }

      onLoginSuccess(result.account);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="center-stage">
      <section className="glass-panel auth-shell animate-enter" aria-label="Gmail Login">
        {/* Left informational pane */}
        <div className="auth-brand-pane">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <AppLogo size={44} radius={12} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>Yukti Marg</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Life &amp; Career Guidance
                </div>
              </div>
            </div>

            <h1 className="display-title" style={{ fontSize: '2rem', lineHeight: 1.2 }}>
              Sign in with your Gmail account
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 12, fontSize: '0.94rem' }}>
              Access your personal life balance compass, private reflections, and tailored
              career milestones in one secure sanctuary.
            </p>

            <div
              className="glass-card"
              style={{
                padding: 16,
                marginTop: 24,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: '0.88rem' }}>
                <ShieldCheck size={17} color="#2dd4bf" />
                Two-Layer Privacy Protection
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
                1. Gmail &amp; salted PBKDF2-SHA256 credential authentication.
                <br />
                2. Mandatory personal App Lock Password required every time you reopen the app.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onReplayWelcome}
              style={{ fontSize: '0.83rem', paddingLeft: 0 }}
            >
              <RotateCcw size={15} /> Replay Welcome Screen
            </button>
          </div>
        </div>

        {/* Right authentication form */}
        <div className="auth-form-pane">
          <div className="segmented-tabs" role="tablist" aria-label="Authentication Mode">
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

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {mode === 'signup' && (
              <div className="field-group">
                <label className="field-label" htmlFor="login-fullname">
                  Full Name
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
                Gmail Address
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
                      ? 'Enter your Gmail account password'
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
              disabled={submitting}
              style={{ width: '100%', marginTop: 4 }}
            >
              {submitting
                ? 'Verifying Credentials…'
                : mode === 'signin'
                ? 'Sign In with Gmail'
                : 'Create Gmail Account'}
              <ArrowRight size={17} />
            </button>
          </form>

          {mode === 'signin' && (
            <div
              className="alert alert-info"
              style={{
                marginTop: 18,
                flexDirection: 'column',
                alignItems: 'stretch',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <Sparkles size={15} /> Quick Demo Credentials
                </span>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                  onClick={handleFillDemo}
                >
                  Use Demo Account
                </button>
              </div>
              <div style={{ fontSize: '0.8rem', opacity: 0.92 }}>
                Gmail: <code>{DEMO_ACCOUNT.email}</code> · Password:{' '}
                <code>{DEMO_ACCOUNT.password}</code>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
