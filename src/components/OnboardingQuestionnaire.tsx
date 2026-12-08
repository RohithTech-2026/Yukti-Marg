import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  Info,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import {
  getQuestionLabel,
  ONBOARDING_QUESTIONS,
} from '../data/onboardingQuestions';
import { useI18n } from '../i18n';
import type { OnboardingAnswers, OnboardingQuestionId } from '../types/app';
import { AppLogo } from './AppLogo';
import { LanguageSelector } from './LanguageSelector';

interface OnboardingQuestionnaireProps {
  initialAnswers: OnboardingAnswers;
  isUpdatingExisting?: boolean;
  onSaveDraft: (answers: OnboardingAnswers) => void;
  onConfirm: (answers: OnboardingAnswers) => void;
  onCancelEdit?: () => void;
}

const TOTAL_QUESTION_SCREENS = 5; // 2 + 2 + 2 + 2 + 1 = 9 questions

export function OnboardingQuestionnaire({
  initialAnswers,
  isUpdatingExisting = false,
  onSaveDraft,
  onConfirm,
  onCancelEdit,
}: OnboardingQuestionnaireProps) {
  const { language, t } = useI18n();
  const [answers, setAnswers] = useState<OnboardingAnswers>(initialAnswers);
  const allInitiallyAnswered = ONBOARDING_QUESTIONS.every((q) => Boolean(initialAnswers[q.id]));
  const [screenIndex, setScreenIndex] = useState<number>(
    isUpdatingExisting && allInitiallyAnswered ? TOTAL_QUESTION_SCREENS : 0
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const isReviewScreen = screenIndex >= TOTAL_QUESTION_SCREENS;
  const startIdx = screenIndex * 2;
  const currentQuestions = ONBOARDING_QUESTIONS.slice(startIdx, startIdx + 2);
  const answeredCount = ONBOARDING_QUESTIONS.filter((q) => Boolean(answers[q.id])).length;
  const progressPct = isReviewScreen
    ? 100
    : Math.round((answeredCount / ONBOARDING_QUESTIONS.length) * 100);

  const handleSelectOption = (qId: OnboardingQuestionId, optionId: string) => {
    const next = { ...answers, [qId]: optionId };
    setAnswers(next);
    setValidationError(null);
    onSaveDraft(next);
  };

  const handleNext = () => {
    const missing = currentQuestions.some((q) => !answers[q.id]);
    if (missing) {
      setValidationError(t('onboarding.selectOptionError'));
      return;
    }
    setValidationError(null);
    setScreenIndex((prev) => Math.min(TOTAL_QUESTION_SCREENS, prev + 1));
  };

  const handleBack = () => {
    setValidationError(null);
    setScreenIndex((prev) => Math.max(0, prev - 1));
  };

  const handleGoBackAndEdit = () => {
    setValidationError(null);
    setScreenIndex(0);
  };

  return (
    <main className="center-stage">
      <section
        className="glass-panel animate-enter"
        style={{ width: '100%', maxWidth: 820, padding: '28px 30px' }}
        aria-label={t('onboarding.badge')}
      >
        {/* Top Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
            marginBottom: 18,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AppLogo size={38} radius={11} />
            <span className="badge badge-teal">
              <Sparkles size={13} /> {t('onboarding.badge')}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <LanguageSelector compact id="onboarding-language-select" />
            {isUpdatingExisting && onCancelEdit && (
              <button type="button" className="btn btn-ghost" onClick={onCancelEdit} style={{ fontSize: '0.82rem' }}>
                {t('common.cancel')}
              </button>
            )}
          </div>
        </div>

        {/* Progress Header */}
        <div style={{ marginBottom: 20 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '0.82rem',
              color: 'var(--text-muted)',
              marginBottom: 7,
              gap: 8,
              flexWrap: 'wrap',
            }}
          >
            <span>
              {isReviewScreen
                ? t('onboarding.reviewTitle')
                : t('onboarding.stepOf', {
                    current: screenIndex + 1,
                    total: TOTAL_QUESTION_SCREENS,
                  })}
            </span>
            <span>{t('onboarding.answeredCount', { count: answeredCount })}</span>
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

        {!isReviewScreen ? (
          <>
            <h1 className="display-title" style={{ fontSize: 'clamp(1.4rem, 2.8vw, 1.85rem)', marginBottom: 6 }}>
              {t('onboarding.title')}
            </h1>
            <p style={{ margin: '0 0 14px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              {t('onboarding.subtitle')}
            </p>

            <div className="alert alert-info" style={{ marginBottom: 20, fontSize: '0.81rem' }}>
              <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{t('onboarding.nonDiagnosticNote')}</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {currentQuestions.map((question, idx) => {
                const qNumber = startIdx + idx + 1;
                const selectedOption = answers[question.id];
                const promptText = question.prompt[language] ?? question.prompt.en;
                const catText = question.category[language] ?? question.category.en;

                return (
                  <fieldset
                    key={question.id}
                    className="glass-card"
                    style={{
                      padding: 18,
                      margin: 0,
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <legend
                      style={{
                        padding: '0 6px',
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        color: 'var(--accent-amber-bright)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                      }}
                    >
                      Q{qNumber}/9 · {catText}
                    </legend>
                    <div style={{ fontWeight: 600, fontSize: '1rem', marginBottom: 12 }}>
                      {promptText}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {question.options.map((opt) => {
                        const isSelected = selectedOption === opt.id;
                        const labelText = opt.label[language] ?? opt.label.en;
                        return (
                          <label
                            key={opt.id}
                            className="glass-card"
                            style={{
                              padding: '11px 14px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 11,
                              cursor: 'pointer',
                              borderColor: isSelected
                                ? 'rgba(20, 184, 166, 0.7)'
                                : 'var(--border-subtle)',
                              background: isSelected
                                ? 'linear-gradient(145deg, rgba(20, 184, 166, 0.18), rgba(15, 23, 42, 0.72))'
                                : undefined,
                            }}
                          >
                            <input
                              type="radio"
                              name={question.id}
                              value={opt.id}
                              checked={isSelected}
                              onChange={() => handleSelectOption(question.id, opt.id)}
                              style={{ accentColor: 'var(--accent-teal)', width: 17, height: 17, flexShrink: 0 }}
                            />
                            <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                              {labelText}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                );
              })}
            </div>

            {validationError && (
              <div className="alert alert-error" role="alert" style={{ marginTop: 16 }}>
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{validationError}</span>
              </div>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                marginTop: 22,
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleBack}
                disabled={screenIndex === 0}
              >
                <ArrowLeft size={16} /> {t('common.back')}
              </button>
              <button type="button" className="btn btn-primary" onClick={handleNext}>
                {t('common.next')} <ArrowRight size={16} />
              </button>
            </div>
          </>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <ClipboardCheck size={24} color="var(--accent-teal-bright)" />
              <h1 className="display-title" style={{ fontSize: 'clamp(1.4rem, 2.8vw, 1.85rem)' }}>
                {t('onboarding.reviewTitle')}
              </h1>
            </div>
            <p style={{ margin: '0 0 14px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              {t('onboarding.reviewSubtitle')}
            </p>

            <div className="alert alert-info" style={{ marginBottom: 18, fontSize: '0.81rem' }}>
              <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{t('onboarding.nonDiagnosticNote')}</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 22 }}>
              {ONBOARDING_QUESTIONS.map((q, idx) => (
                <div
                  key={q.id}
                  className="glass-card"
                  style={{
                    padding: '12px 15px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 12,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ flex: '1 1 320px' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--accent-amber-bright)', fontWeight: 700 }}>
                      {idx + 1}. {q.category[language] ?? q.category.en}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '2px 0 4px' }}>
                      {q.prompt[language] ?? q.prompt.en}
                    </div>
                    <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#5eead4' }}>
                      {getQuestionLabel(q.id, answers[q.id], language)}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ fontSize: '0.78rem', padding: '5px 10px' }}
                    onClick={() => setScreenIndex(Math.floor(idx / 2))}
                  >
                    <Edit3 size={13} /> {t('common.editAnswers')}
                  </button>
                </div>
              ))}
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <button type="button" className="btn btn-secondary" onClick={handleGoBackAndEdit}>
                <ArrowLeft size={16} /> {t('onboarding.goBackEditBtn')}
              </button>
              <button
                type="button"
                className="btn btn-teal"
                onClick={() => onConfirm(answers)}
              >
                <CheckCircle2 size={17} /> {t('onboarding.confirmContinueBtn')}
              </button>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
