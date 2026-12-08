import { Briefcase, CheckSquare, Plus, Square, Target, Trash2, TrendingUp } from 'lucide-react';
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
  onUpdateData: (next: UserGuidanceData) => void;
}

export function CareerGuidanceView({ data, onUpdateData }: CareerGuidanceViewProps) {
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [horizon, setHorizon] = useState<CareerMilestone['horizon']>('30 Days');

  const blueprint = getCareerBlueprint(data.careerStage, data.careerDomain);
  const completedCount = data.milestones.filter((m) => m.completed).length;
  const completionPct = data.milestones.length
    ? Math.round((completedCount / data.milestones.length) * 100)
    : 0;

  const handleStageChange = (careerStage: CareerStage) => {
    onUpdateData({ ...data, careerStage });
  };

  const handleDomainChange = (careerDomain: CareerDomain) => {
    onUpdateData({ ...data, careerDomain });
  };

  const handleToggleMilestone = (id: string) => {
    onUpdateData({
      ...data,
      milestones: data.milestones.map((ms) =>
        ms.id === id ? { ...ms, completed: !ms.completed } : ms
      ),
    });
  };

  const handleDeleteMilestone = (id: string) => {
    onUpdateData({
      ...data,
      milestones: data.milestones.filter((ms) => ms.id !== id),
    });
  };

  const handleAddMilestone = (event: FormEvent) => {
    event.preventDefault();
    if (!milestoneTitle.trim()) return;

    const newItem: CareerMilestone = {
      id: `ms_${Date.now()}`,
      title: milestoneTitle.trim(),
      horizon,
      completed: false,
    };

    onUpdateData({
      ...data,
      milestones: [newItem, ...data.milestones],
    });
    setMilestoneTitle('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="grid-2">
        {/* Career Pathfinder */}
        <section className="glass-panel" style={{ padding: 24 }}>
          <span className="badge badge-indigo">
            <Briefcase size={13} /> Career Pathfinder
          </span>
          <h2 style={{ margin: '10px 0 6px', fontSize: '1.25rem' }}>
            Tailor Your Career Blueprint
          </h2>
          <p style={{ margin: '0 0 18px', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            Select your career stage and focus domain for targeted skills and strategy.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="field-group">
              <label className="field-label" htmlFor="career-stage">
                Current Career Stage
              </label>
              <select
                id="career-stage"
                className="input-control"
                value={data.careerStage}
                onChange={(e) => handleStageChange(e.target.value as CareerStage)}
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
                Target Domain
              </label>
              <select
                id="career-domain"
                className="input-control"
                value={data.careerDomain}
                onChange={(e) => handleDomainChange(e.target.value as CareerDomain)}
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
            <h3 style={{ margin: '0 0 10px', fontSize: '1.05rem', color: 'var(--accent-amber)' }}>
              {blueprint.headline}
            </h3>

            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>
              HIGH-LEVERAGE SKILLS
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              {blueprint.focusSkills.map((skill) => (
                <span key={skill} className="badge badge-teal">
                  {skill}
                </span>
              ))}
            </div>

            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>
              RECOMMENDED NEXT MOVES
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.88rem' }}>
              {blueprint.actionPlan.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>

            <div className="alert alert-info" style={{ marginTop: 14 }}>
              <TrendingUp size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Interview Edge:</strong> {blueprint.interviewTip}
              </div>
            </div>
          </div>
        </section>

        {/* 30 / 60 / 90 Day Milestones */}
        <section className="glass-panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span className="badge badge-amber">
                <Target size={13} /> 30 / 60 / 90 Day Tracker
              </span>
              <h2 style={{ margin: '10px 0 4px', fontSize: '1.25rem' }}>
                Career Milestones
              </h2>
            </div>
            <div style={{ textAlign: 'right' }}>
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
              className="input-control"
              placeholder="Add a career goal or skill milestone…"
              value={milestoneTitle}
              onChange={(e) => setMilestoneTitle(e.target.value)}
              style={{ flex: '1 1 220px' }}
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

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {data.milestones.map((ms) => (
              <div
                key={ms.id}
                className="glass-card"
                style={{
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <button
                  type="button"
                  onClick={() => handleToggleMilestone(ms.id)}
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
                  }}
                >
                  {ms.completed ? <CheckSquare size={18} /> : <Square size={18} color="var(--text-muted)" />}
                  <span style={{ textDecoration: ms.completed ? 'line-through' : 'none', opacity: ms.completed ? 0.72 : 1 }}>
                    {ms.title}
                  </span>
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="badge badge-indigo">{ms.horizon}</span>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ padding: 6 }}
                    onClick={() => handleDeleteMilestone(ms.id)}
                    aria-label={`Remove milestone ${ms.title}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
