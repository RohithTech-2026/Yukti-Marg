import {
  Briefcase,
  CheckSquare,
  Lightbulb,
  Plus,
  Square,
  Target,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  CAREER_DOMAIN_LABELS,
  CAREER_STAGE_LABELS,
  getCareerBlueprint,
} from '../data/guidanceContent';
import { buildTailoredGuidance } from '../data/onboardingQuestions';
import { useI18n } from '../i18n';
import type {
  CareerDomain,
  CareerMilestone,
  CareerStage,
  UserGuidanceData,
} from '../types/app';

interface CareerGuidanceViewProps {
  data: UserGuidanceData;
  onUpdateProfileFields: (
    patch: Partial<Pick<UserGuidanceData, 'careerStage' | 'careerDomain'>>
  ) => void;
  onAddMilestone: (milestone: CareerMilestone) => void;
  onToggleMilestone: (id: string, nextCompleted: boolean) => void;
  onDeleteMilestone: (id: string) => void;
}

export function CareerGuidanceView({
  data,
  onUpdateProfileFields,
  onAddMilestone,
  onToggleMilestone,
  onDeleteMilestone,
}: CareerGuidanceViewProps) {
  const { language, t } = useI18n();
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [horizon, setHorizon] = useState<CareerMilestone['horizon']>('30 Days');
  const [filterHorizon, setFilterHorizon] = useState<'All' | CareerMilestone['horizon']>('All');

  const blueprint = getCareerBlueprint(data.careerStage, data.careerDomain);
  const tailored = data.onboarding?.confirmed
    ? buildTailoredGuidance(data.onboarding.answers, language)
    : null;
  const completedCount = data.milestones.filter((m) => m.completed).length;
  const completionPct = data.milestones.length
    ? Math.round((completedCount / data.milestones.length) * 100)
    : 0;

  const visibleMilestones =
    filterHorizon === 'All'
      ? data.milestones
      : data.milestones.filter((ms) => ms.horizon === filterHorizon);

  const handleAddMilestone = (event: FormEvent) => {
    event.preventDefault();
    if (!milestoneTitle.trim()) return;

    const newItem: CareerMilestone = {
      id: `ms_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: milestoneTitle.trim(),
      horizon,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    onAddMilestone(newItem);
    setMilestoneTitle('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {tailored && (
        <section className="glass-panel section-card">
          <span className="badge badge-indigo">
            <Briefcase size={13} /> {t('dashboard.personalizedForYou')}
          </span>
          <h2 style={{ margin: '10px 0 12px', fontSize: '1.2rem' }}>
            {t('career.tailoredPathTitle')}
          </h2>
          <div className="grid-2" style={{ gap: 14 }}>
            {tailored.careerSuggestions.map((item) => (
              <article key={item.title} className="glass-card" style={{ padding: 16 }}>
                <h3 style={{ margin: '0 0 6px', fontSize: '0.98rem', color: '#c7d2fe' }}>{item.title}</h3>
                <p style={{ margin: '0 0 10px', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  {item.detail}
                </p>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  <strong style={{ color: 'var(--accent-amber-bright)' }}>{t('common.whyAppears')}:</strong>{' '}
                  {item.reason}
                </div>
              </article>
            ))}
          </div>
          <p style={{ margin: '12px 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {t('common.guidanceDisclaimer')}
          </p>
        </section>
      )}

      <div className="grid-2">
        {/* Career Pathfinder */}
        <section className="glass-panel section-card">
          <span className="badge badge-indigo">
            <Briefcase size={13} /> {t('career.pathfinderBadge')}
          </span>
          <h2 style={{ margin: '10px 0 6px', fontSize: '1.22rem' }}>
            {t('career.title')}
          </h2>
          <p style={{ margin: '0 0 18px', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            {t('career.subtitle')}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="field-group">
              <label className="field-label" htmlFor="career-stage">
                {t('career.stageLabel')}
              </label>
              <select
                id="career-stage"
                className="input-control"
                value={data.careerStage}
                onChange={(e) =>
                  onUpdateProfileFields({ careerStage: e.target.value as CareerStage })
                }
              >
                {(Object.keys(CAREER_STAGE_LABELS) as CareerStage[]).map((key) => (
                  <option key={key} value={key}>
                    {CAREER_STAGE_LABELS[key].label}
                  </option>
                ))}
              </select>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {CAREER_STAGE_LABELS[data.careerStage].summary}
              </span>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="career-domain">
                {t('career.domainLabel')}
              </label>
              <select
                id="career-domain"
                className="input-control"
                value={data.careerDomain}
                onChange={(e) =>
                  onUpdateProfileFields({ careerDomain: e.target.value as CareerDomain })
                }
              >
                {(Object.keys(CAREER_DOMAIN_LABELS) as CareerDomain[]).map((key) => (
                  <option key={key} value={key}>
                    {CAREER_DOMAIN_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="glass-card" style={{ padding: 18, marginTop: 18 }}>
            <h3 style={{ margin: '0 0 10px', fontSize: '1.04rem', color: 'var(--accent-amber)' }}>
              {blueprint.headline}
            </h3>

            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6, letterSpacing: '0.03em' }}>
              {t('career.coreSkills')}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              {blueprint.focusSkills.map((skill) => (
                <span key={skill} className="badge badge-teal">
                  {skill}
                </span>
              ))}
            </div>

            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6, letterSpacing: '0.03em' }}>
              {t('career.recommendedMoves')}
            </div>
            <ul style={{ margin: '0 0 14px', paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.87rem' }}>
              {blueprint.actionPlan.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>

            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6, letterSpacing: '0.03em' }}>
              {t('career.starterProjects')}
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              {blueprint.starterProjects.map((proj) => (
                <li key={proj}>{proj}</li>
              ))}
            </ul>

            <div className="alert alert-info" style={{ marginTop: 14 }}>
              <TrendingUp size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>{t('career.interviewEdge')}:</strong> {blueprint.interviewTip}
              </div>
            </div>
          </div>
        </section>

        {/* 30 / 60 / 90 Day Milestones */}
        <section className="glass-panel section-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <div>
              <span className="badge badge-amber">
                <Target size={13} /> {t('career.trackerBadge')}
              </span>
              <h2 style={{ margin: '10px 0 4px', fontSize: '1.22rem' }}>
                {t('career.trackerTitle')}
              </h2>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-amber)' }}>
                {completionPct}%
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {t('career.doneOf', { done: completedCount, total: data.milestones.length })}
              </div>
            </div>
          </div>

          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${completionPct}%` }} />
          </div>

          <form onSubmit={handleAddMilestone} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              type="text"
              maxLength={200}
              className="input-control"
              placeholder={t('career.milestonePlaceholder')}
              value={milestoneTitle}
              onChange={(e) => setMilestoneTitle(e.target.value)}
              style={{ flex: '1 1 200px' }}
              aria-label="New career milestone"
            />
            <select
              className="input-control"
              value={horizon}
              onChange={(e) => setHorizon(e.target.value as CareerMilestone['horizon'])}
              style={{ width: 120 }}
              aria-label="Milestone horizon"
            >
              <option value="30 Days">30 Days</option>
              <option value="60 Days">60 Days</option>
              <option value="90 Days">90 Days</option>
            </select>
            <button type="submit" className="btn btn-primary" disabled={!milestoneTitle.trim()}>
              <Plus size={16} /> {t('career.addBtn')}
            </button>
          </form>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }} role="group" aria-label="Filter milestones by horizon">
            {(['All', '30 Days', '60 Days', '90 Days'] as const).map((h) => (
              <button
                key={h}
                type="button"
                className={`nav-pill ${filterHorizon === h ? 'active' : ''}`}
                style={{ padding: '6px 12px', fontSize: '0.8rem', border: '1px solid var(--border-subtle)' }}
                onClick={() => setFilterHorizon(h)}
              >
                {h}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {visibleMilestones.length === 0 ? (
              <div className="glass-card" style={{ padding: 18, textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                <Lightbulb size={18} style={{ display: 'block', margin: '0 auto 6px', opacity: 0.7 }} />
                {t('career.emptyMilestones')}
              </div>
            ) : (
              visibleMilestones.map((ms) => (
                <div
                  key={ms.id}
                  className="glass-card interactive-card"
                  style={{
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onToggleMilestone(ms.id, !ms.completed)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: ms.completed ? 'var(--success)' : 'var(--text-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      cursor: 'pointer',
                      textAlign: 'left',
                      fontFamily: 'inherit',
                      fontSize: '0.92rem',
                      flex: 1,
                      minHeight: 36,
                    }}
                  >
                    {ms.completed ? (
                      <CheckSquare size={18} style={{ flexShrink: 0 }} />
                    ) : (
                      <Square size={18} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                    )}
                    <span
                      style={{
                        textDecoration: ms.completed ? 'line-through' : 'none',
                        opacity: ms.completed ? 0.72 : 1,
                      }}
                    >
                      {ms.title}
                    </span>
                  </button>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                    <span className="badge badge-indigo">{ms.horizon}</span>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ padding: 6 }}
                      onClick={() => onDeleteMilestone(ms.id)}
                      aria-label={`Remove milestone ${ms.title}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
