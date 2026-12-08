import { ArrowRight, Briefcase, Compass, Heart, Sparkles } from 'lucide-react';
import { getQuestionLabel } from '../data/onboardingQuestions';
import { useI18n } from '../i18n';
import type { OnboardingAnswers, UserAccount } from '../types/app';
import { AppLogo } from './AppLogo';
import { LanguageSelector } from './LanguageSelector';

interface PersonalisedWelcomeScreenProps {
  account: UserAccount;
  answers: OnboardingAnswers;
  onContinueToDashboard: () => void;
}

export function PersonalisedWelcomeScreen({
  account,
  answers,
  onContinueToDashboard,
}: PersonalisedWelcomeScreenProps) {
  const { language, t } = useI18n();

  const educationLabel = getQuestionLabel('q1_education', answers.q1_education, language);
  const domainLabel = getQuestionLabel('q2_careerInterest', answers.q2_careerInterest, language);
  const lifeGoalLabel = getQuestionLabel('q5_lifeGoal', answers.q5_lifeGoal, language);
  const ambitionLabel = getQuestionLabel('q6_ambition', answers.q6_ambition, language);

  return (
    <main className="center-stage">
      <section
        className="glass-panel welcome-card animate-enter"
        style={{ padding: '32px 34px', maxWidth: 780 }}
        aria-label={t('onboarding.welcomeBadge')}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <AppLogo size={44} radius={13} />
          <LanguageSelector compact id="personalised-welcome-language" />
        </div>

        <span className="badge badge-emerald" style={{ marginBottom: 14 }}>
          <Sparkles size={13} /> {t('onboarding.welcomeBadge')}
        </span>

        <h1 className="display-title" style={{ fontSize: 'clamp(1.75rem, 3.6vw, 2.4rem)', lineHeight: 1.18 }}>
          <span className="gradient-text-hero">
            {t('onboarding.welcomeTitle', { name: account.fullName })}
          </span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: 580, margin: '10px auto 22px', fontSize: '0.96rem' }}>
          {t('onboarding.welcomeSubtitle')}
        </p>

        <div className="glass-card" style={{ padding: 18, textAlign: 'left', marginBottom: 20 }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-amber-bright)', letterSpacing: '0.04em', marginBottom: 12 }}>
            {t('onboarding.welcomeSummaryTitle')}
          </div>
          <div className="grid-2" style={{ gap: 12 }}>
            <div className="glass-card" style={{ padding: 13 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.8rem', color: '#5eead4', fontWeight: 600 }}>
                <Heart size={15} /> {t('dashboard.lifeSectionTitle')}
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, marginTop: 6 }}>{lifeGoalLabel}</div>
            </div>
            <div className="glass-card" style={{ padding: 13 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.8rem', color: '#c7d2fe', fontWeight: 600 }}>
                <Briefcase size={15} /> {t('dashboard.careerSectionTitle')}
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, marginTop: 6 }}>{domainLabel}</div>
            </div>
            <div className="glass-card" style={{ padding: 13 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.8rem', color: '#fcd34d', fontWeight: 600 }}>
                <Compass size={15} /> {t('career.stageLabel')}
              </div>
              <div style={{ fontSize: '0.88rem', marginTop: 6 }}>{educationLabel}</div>
            </div>
            <div className="glass-card" style={{ padding: 13 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.8rem', color: '#6ee7b7', fontWeight: 600 }}>
                <Sparkles size={15} /> {t('career.recommendedMoves')}
              </div>
              <div style={{ fontSize: '0.88rem', marginTop: 6 }}>{ambitionLabel}</div>
            </div>
          </div>
        </div>

        <p style={{ fontSize: '0.81rem', color: 'var(--text-muted)', margin: '0 0 18px' }}>
          {t('onboarding.updateLaterNote')}
        </p>

        <button type="button" className="btn btn-primary" onClick={onContinueToDashboard}>
          {t('onboarding.enterDashboardBtn')} <ArrowRight size={17} />
        </button>
      </section>
    </main>
  );
}
