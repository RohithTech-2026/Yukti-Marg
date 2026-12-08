import { ArrowRight, Lock, Sparkles, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AppLogo } from './AppLogo';

interface WelcomeScreenProps {
  onComplete: () => void;
}

const WELCOME_DURATION_MS = 4500;
const TICK_MS = 50;

export function WelcomeScreen({ onComplete }: WelcomeScreenProps) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + TICK_MS;
        if (next >= WELCOME_DURATION_MS) {
          window.clearInterval(timer);
          return WELCOME_DURATION_MS;
        }
        return next;
      });
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (elapsed >= WELCOME_DURATION_MS) {
      const doneTimeout = window.setTimeout(() => {
        onComplete();
      }, 220);
      return () => window.clearTimeout(doneTimeout);
    }
  }, [elapsed, onComplete]);

  const progressPct = Math.min(100, Math.round((elapsed / WELCOME_DURATION_MS) * 100));
  const secondsLeft = Math.max(0, Math.ceil((WELCOME_DURATION_MS - elapsed) / 1000));

  return (
    <main className="center-stage">
      <section className="glass-panel welcome-card animate-enter" aria-label="Welcome Screen">
        <div
          className="welcome-emblem animate-float"
          style={{ width: 96, height: 96, padding: 0, overflow: 'hidden', borderRadius: 26 }}
        >
          <AppLogo size={96} radius={26} />
        </div>

        <span className="badge badge-amber" style={{ marginBottom: 14 }}>
          <Sparkles size={14} /> Welcome to Yukti Marg
        </span>

        <h1
          className="display-title"
          style={{ fontSize: 'clamp(2rem, 4vw, 2.85rem)', lineHeight: 1.15 }}
        >
          Your Compass for{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #fbbf24 0%, #2dd4bf 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Life Clarity &amp; Career Growth
          </span>
        </h1>

        <p
          style={{
            color: 'var(--text-secondary)',
            fontSize: '1.04rem',
            maxWidth: 560,
            margin: '14px auto 0',
          }}
        >
          Hello! We&apos;re delighted to have you here. Yukti Marg brings together mindful
          life reflection, actionable career roadmaps, and private security designed around
          your peace of mind.
        </p>

        <div className="welcome-pillars">
          <div className="pillar-chip">
            <Sparkles size={20} color="#fbbf24" />
            <h2 style={{ fontSize: '0.96rem', margin: '10px 0 4px' }}>Life Guidance</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
              Balance your daily habits, values, and mindfulness with guided reflections.
            </p>
          </div>
          <div className="pillar-chip">
            <TrendingUp size={20} color="#2dd4bf" />
            <h2 style={{ fontSize: '0.96rem', margin: '10px 0 4px' }}>Career Roadmaps</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
              Personalized skill blueprints and 30/60/90-day milestones for your next leap.
            </p>
          </div>
          <div className="pillar-chip">
            <Lock size={20} color="#a5b4fc" />
            <h2 style={{ fontSize: '0.96rem', margin: '10px 0 4px' }}>App Lock Privacy</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
              Protected by Gmail authentication plus a mandatory App Lock password.
            </p>
          </div>
        </div>

        <div style={{ textAlign: 'left', marginBottom: 18 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.82rem',
              color: 'var(--text-muted)',
              marginBottom: 8,
            }}
          >
            <span>Preparing your secure sign-in experience…</span>
            <span>
              {secondsLeft > 0 ? `Navigating in ${secondsLeft}s` : 'Opening Login…'}
            </span>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <button type="button" className="btn btn-primary" onClick={onComplete}>
          Continue to Login <ArrowRight size={17} />
        </button>
      </section>
    </main>
  );
}
