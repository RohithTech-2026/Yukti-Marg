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
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [horizon, setHorizon] = useState<CareerMilestone['horizon']>('30 Days');
  const [filterHorizon, setFilterHorizon] = useState<'All' | CareerMilestone['horizon']>('All');

  const blueprint = getCareerBlueprint(data.careerStage, data.careerDomain);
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
      <div className="grid-2">
        {/* Career Pathfinder */}
        <section className="glass-panel section-card">
          <span className="badge badge-indigo">
            <Briefcase size={13} /> Student Career Pathfinder
          </span>
          <h2 style={{ margin: '10px 0 6px', fontSize: '1.22rem' }}>
            Tailor Your Career Blueprint
          </h2>
          <p style={{ margin: '0 0 18px', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            Choose your academic stage and career track for curated skills, project ideas, and action steps.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="field-group">
              <label className="field-label" htmlFor="career-stage">
                Current Student Stage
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
                Target Career Track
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
              CORE SKILLS TO BUILD
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              {blueprint.focusSkills.map((skill) => (
                <span key={skill} className="badge badge-teal">
                  {skill}
                </span>
              ))}
            </div>

            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6, letterSpacing: '0.03em' }}>
              RECOMMENDED NEXT MOVES
            </div>
            <ul style={{ margin: '0 0 14px', paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.87rem' }}>
              {blueprint.actionPlan.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>

            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6, letterSpacing: '0.03em' }}>
              STARTER PORTFOLIO / PROJECT IDEAS
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              {blueprint.starterProjects.map((proj) => (
                <li key={proj}>{proj}</li>
              ))}
            </ul>

            <div className="alert alert-info" style={{ marginTop: 14 }}>
              <TrendingUp size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Interview &amp; Selection Edge:</strong> {blueprint.interviewTip}
              </div>
            </div>
          </div>
        </section>

        {/* 30 / 60 / 90 Day Milestones */}
        <section className="glass-panel section-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <div>
              <span className="badge badge-amber">
                <Target size={13} /> 30 / 60 / 90 Day Tracker
              </span>
              <h2 style={{ margin: '10px 0 4px', fontSize: '1.22rem' }}>
                Student Career Milestones
              </h2>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-amber)' }}>
                {completionPct}%
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {completedCount} of {data.milestones.length} done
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
              placeholder="Add a skill, exam, or internship milestone…"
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
              <Plus size={16} /> Add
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
                No milestones in this horizon yet. Add one above to map your next step.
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
