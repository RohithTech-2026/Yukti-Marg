import { ArrowRight, Lock, Sparkles, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { AppLogo } from './AppLogo';
import { LanguageSelector } from './LanguageSelector';

interface WelcomeScreenProps {
  onComplete: () => void;
}

const WELCOME_DURATION_MS = 4500;
const TICK_MS = 50;

export function WelcomeScreen({ onComplete }: WelcomeScreenProps) {
  const { t } = useI18n();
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

  return (
    <main className="center-stage">
      <section
        className="glass-panel welcome-card animate-enter"
        aria-label={t('welcome.badge')}
        style={{ padding: '28px 34px' }}
      >
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 10 }}>
          <LanguageSelector compact id="welcome-language-select" />
        </div>

        <div
          className="welcome-emblem animate-float"
          style={{ width: 84, height: 84, padding: 0, overflow: 'hidden', borderRadius: 24, marginBottom: 18 }}
        >
          <AppLogo size={84} radius={24} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          <span className="badge badge-amber">
            <Sparkles size={13} /> {t('welcome.badge')}
          </span>
        </div>

        <h1
          className="display-title"
          style={{ fontSize: 'clamp(1.85rem, 3.8vw, 2.55rem)', lineHeight: 1.14 }}
        >
          {t('welcome.titlePrefix')}{' '}
          <span className="gradient-text-hero">
            {t('welcome.titleHighlight')}
          </span>
        </h1>

        <p
          style={{
            color: 'var(--text-secondary)',
            fontSize: '0.96rem',
            maxWidth: 580,
            margin: '12px auto 0',
          }}
        >
          {t('welcome.subtitle')}
        </p>

        <div className="welcome-pillars" style={{ margin: '22px 0 22px' }}>
          <div className="pillar-chip">
            <span className="icon-tile" style={{ background: 'var(--accent-amber-soft)', color: '#fbbf24' }}>
              <Sparkles size={18} />
            </span>
            <h2 style={{ fontSize: '0.94rem', margin: '10px 0 4px' }}>{t('welcome.pillarLifeTitle')}</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
              {t('welcome.pillarLifeDesc')}
            </p>
          </div>
          <div className="pillar-chip">
            <span className="icon-tile" style={{ background: 'var(--accent-teal-soft)', color: '#2dd4bf' }}>
              <TrendingUp size={18} />
            </span>
            <h2 style={{ fontSize: '0.94rem', margin: '10px 0 4px' }}>{t('welcome.pillarCareerTitle')}</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
              {t('welcome.pillarCareerDesc')}
            </p>
          </div>
          <div className="pillar-chip">
            <span className="icon-tile" style={{ background: 'rgba(16, 185, 129, 0.16)', color: '#6ee7b7' }}>
              <Lock size={18} />
            </span>
            <h2 style={{ fontSize: '0.94rem', margin: '10px 0 4px' }}>{t('welcome.pillarAiTitle')}</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
              {t('welcome.pillarAiDesc')}
            </p>
          </div>
        </div>

        <div style={{ textAlign: 'left', marginBottom: 16 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
              marginBottom: 7,
            }}
          >
            <span>{t('welcome.preparing')}</span>
            <span>{progressPct}%</span>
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
          {t('welcome.continueBtn')} <ArrowRight size={17} />
        </button>
      </section>
    </main>
  );
}
