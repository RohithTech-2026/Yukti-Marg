import {
  BookOpen,
  Clock,
  Heart,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { LIFE_FRAMEWORKS, LIFE_WHEEL_META } from '../data/guidanceContent';
import { buildTailoredGuidance } from '../data/onboardingQuestions';
import { useI18n } from '../i18n';
import type {
  LifeWheelScores,
  ReflectionCategory,
  ReflectionEntry,
  StudyHabitState,
  UserGuidanceData,
} from '../types/app';

interface LifeGuidanceViewProps {
  data: UserGuidanceData;
  onUpdateProfileFields: (
    patch: Partial<Pick<UserGuidanceData, 'lifeWheel' | 'studyHabits'>>
  ) => void;
  onAddReflection: (entry: ReflectionEntry) => void;
  onDeleteReflection: (id: string) => void;
}

function LifeRadarChart({ scores }: { scores: LifeWheelScores }) {
  const keys: { key: keyof LifeWheelScores; short: string }[] = [
    { key: 'health', short: 'Health' },
    { key: 'relationships', short: 'Circle' },
    { key: 'mindfulness', short: 'Calm' },
    { key: 'purpose', short: 'Purpose' },
    { key: 'finances', short: 'Budget' },
    { key: 'growth', short: 'Growth' },
  ];

  const cx = 110;
  const cy = 105;
  const maxR = 68;
  const rings = [0.33, 0.66, 1];

  const pointAt = (index: number, ratio: number) => {
    const angle = (Math.PI * 2 * index) / keys.length - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    };
  };

  const dataPoints = keys
    .map((item, idx) => {
      const p = pointAt(idx, scores[item.key] / 10);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      viewBox="0 0 220 210"
      role="img"
      aria-label="Life Balance Wheel Chart"
      style={{ width: '100%', maxWidth: 230, height: 'auto', display: 'block', margin: '0 auto' }}
    >
      {rings.map((r) => {
        const ringPts = keys
          .map((_, idx) => {
            const p = pointAt(idx, r);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(' ');
        return (
          <polygon
            key={r}
            points={ringPts}
            fill="none"
            stroke="rgba(148, 163, 184, 0.2)"
            strokeWidth="1"
          />
        );
      })}

      {keys.map((item, idx) => {
        const edge = pointAt(idx, 1);
        const labelPos = pointAt(idx, 1.24);
        return (
          <g key={item.key}>
            <line
              x1={cx}
              y1={cy}
              x2={edge.x}
              y2={edge.y}
              stroke="rgba(148, 163, 184, 0.16)"
              strokeWidth="1"
            />
            <text
              x={labelPos.x}
              y={labelPos.y + 3}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="9.5"
              fontWeight="600"
            >
              {item.short}
            </text>
          </g>
        );
      })}

      <polygon
        points={dataPoints}
        fill="url(#lifeRadarGrad)"
        stroke="#2dd4bf"
        strokeWidth="2.2"
      />
      <defs>
        <radialGradient id="lifeRadarGrad" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="rgba(245, 158, 11, 0.35)" />
          <stop offset="100%" stopColor="rgba(20, 184, 166, 0.28)" />
        </radialGradient>
      </defs>
      {keys.map((item, idx) => {
        const p = pointAt(idx, scores[item.key] / 10);
        return (
          <circle
            key={item.key}
            cx={p.x}
            cy={p.y}
            r="3.5"
            fill="#fbbf24"
            stroke="#090d16"
            strokeWidth="1.2"
          />
        );
      })}
    </svg>
  );
}

export function LifeGuidanceView({
  data,
  onUpdateProfileFields,
  onAddReflection,
  onDeleteReflection,
}: LifeGuidanceViewProps) {
  const { language, t } = useI18n();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ReflectionCategory>('Clarity');
  const [content, setContent] = useState('');
  const [activeFramework, setActiveFramework] = useState<string>(LIFE_FRAMEWORKS[0].id);

  const tailored = data.onboarding?.confirmed
    ? buildTailoredGuidance(data.onboarding.answers, language)
    : null;

  const pillars = Object.keys(LIFE_WHEEL_META) as (keyof LifeWheelScores)[];
  const avgScore = (
    pillars.reduce((sum, key) => sum + data.lifeWheel[key], 0) / pillars.length
  ).toFixed(1);

  const lowestPillar = pillars.reduce((lowest, key) =>
    data.lifeWheel[key] < data.lifeWheel[lowest] ? key : lowest
  , pillars[0]);

  const handleScoreChange = (key: keyof LifeWheelScores, value: number) => {
    onUpdateProfileFields({
      lifeWheel: {
        ...data.lifeWheel,
        [key]: value,
      },
    });
  };

  const handleStudyHabitChange = <K extends keyof StudyHabitState>(
    field: K,
    value: StudyHabitState[K]
  ) => {
    onUpdateProfileFields({
      studyHabits: {
        ...data.studyHabits,
        [field]: value,
      },
    });
  };

  const handleAddReflection = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const newEntry: ReflectionEntry = {
      id: `ref_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      category,
      title: title.trim(),
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };

    onAddReflection(newEntry);
    setTitle('');
    setContent('');
  };

  const selectedFramework =
    LIFE_FRAMEWORKS.find((fw) => fw.id === activeFramework) ?? LIFE_FRAMEWORKS[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {tailored && (
        <section className="glass-panel section-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            <div>
              <span className="badge badge-teal">
                <Sparkles size={13} /> {t('dashboard.personalizedForYou')}
              </span>
              <h2 style={{ margin: '10px 0 0', fontSize: '1.2rem' }}>
                {t('life.tailoredSuggestionsTitle')}
              </h2>
            </div>
          </div>
          <div className="grid-2" style={{ gap: 14 }}>
            {tailored.lifeSuggestions.map((item) => (
              <article key={item.title} className="glass-card" style={{ padding: 16 }}>
                <h3 style={{ margin: '0 0 6px', fontSize: '0.98rem', color: '#5eead4' }}>{item.title}</h3>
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
        {/* Life Balance Wheel */}
        <section className="glass-panel section-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, gap: 10 }}>
            <div>
              <span className="badge badge-teal">
                <Heart size={13} /> {t('life.compassBadge')}
              </span>
              <h2 style={{ margin: '10px 0 4px', fontSize: '1.22rem' }}>
                {t('life.title')}
              </h2>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--accent-teal)' }}>
                {avgScore}
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>/10</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('life.balanceScore')}</div>
            </div>
          </div>

          <LifeRadarChart scores={data.lifeWheel} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 10 }}>
            {pillars.map((key) => (
              <div key={key}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.86rem',
                    marginBottom: 4,
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{LIFE_WHEEL_META[key].label}</span>
                  <span style={{ color: 'var(--accent-amber)', fontWeight: 700 }}>
                    {data.lifeWheel[key]}/10
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={data.lifeWheel[key]}
                  onChange={(e) => handleScoreChange(key, Number(e.target.value))}
                  className="range-slider"
                  aria-label={LIFE_WHEEL_META[key].label}
                />
              </div>
            ))}
          </div>

          <div className="alert alert-info" style={{ marginTop: 18 }}>
            <Sparkles size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>{t('life.priorityFocus')} ({LIFE_WHEEL_META[lowestPillar].label}):</strong>{' '}
              {LIFE_WHEEL_META[lowestPillar].tipLow}
            </div>
          </div>
        </section>

        {/* Right column: Study Habits + Guided Frameworks */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Daily Study & Focus Rhythm */}
          <section className="glass-panel section-card">
            <span className="badge badge-indigo">
              <Clock size={13} /> {t('life.studyBadge')}
            </span>
            <h2 style={{ margin: '10px 0 4px', fontSize: '1.2rem' }}>
              {t('life.studyTitle')}
            </h2>
            <p style={{ margin: '0 0 14px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {t('life.studySubtitle')}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="grid-2" style={{ gap: 12 }}>
                <div className="field-group">
                  <label className="field-label" htmlFor="habit-daily-mins">
                    {t('life.dailyMins')}
                  </label>
                  <input
                    id="habit-daily-mins"
                    type="number"
                    min={15}
                    max={480}
                    step={15}
                    className="input-control"
                    value={data.studyHabits.dailyFocusMinutes}
                    onChange={(e) => {
                      const val = Math.min(480, Math.max(5, Number(e.target.value) || 30));
                      handleStudyHabitChange('dailyFocusMinutes', val);
                    }}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="habit-weekly-hrs">
                    {t('life.weeklyHrs')}
                  </label>
                  <input
                    id="habit-weekly-hrs"
                    type="number"
                    min={1}
                    max={80}
                    className="input-control"
                    value={data.studyHabits.targetHoursPerWeek}
                    onChange={(e) => {
                      const val = Math.min(100, Math.max(1, Number(e.target.value) || 10));
                      handleStudyHabitChange('targetHoursPerWeek', val);
                    }}
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="habit-focus-goal">
                  {t('life.focusGoal')}
                </label>
                <input
                  id="habit-focus-goal"
                  type="text"
                  maxLength={180}
                  className="input-control"
                  placeholder="e.g., Finish Operating Systems notes & build 1 React project"
                  value={data.studyHabits.currentFocusGoal}
                  onChange={(e) => handleStudyHabitChange('currentFocusGoal', e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Guided Life Frameworks */}
          <section className="glass-panel section-card" style={{ display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
            <div>
              <span className="badge badge-amber">
                <BookOpen size={13} /> {t('life.frameworksBadge')}
              </span>
              <h2 style={{ margin: '10px 0 4px', fontSize: '1.2rem' }}>
                {t('life.frameworksTitle')}
              </h2>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {t('life.frameworksSubtitle')}
              </p>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {LIFE_FRAMEWORKS.map((fw) => (
                <button
                  key={fw.id}
                  type="button"
                  className={`nav-pill ${fw.id === selectedFramework.id ? 'active' : ''}`}
                  style={{ border: '1px solid var(--border-subtle)', fontSize: '0.82rem', padding: '7px 12px' }}
                  onClick={() => setActiveFramework(fw.id)}
                >
                  {fw.title}
                </button>
              ))}
            </div>

            <div className="glass-card" style={{ padding: 18, flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{selectedFramework.title}</h3>
                <span className="badge badge-indigo">{selectedFramework.tag}</span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: '8px 0 12px' }}>
                {selectedFramework.subtitle}
              </p>
              <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 7, fontSize: '0.86rem' }}>
                {selectedFramework.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <div
                style={{
                  marginTop: 14,
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'rgba(245, 158, 11, 0.1)',
                  border: '1px solid rgba(245, 158, 11, 0.25)',
                  fontSize: '0.83rem',
                }}
              >
                <strong>{t('life.reflectionPrompt')}:</strong> {selectedFramework.reflectionQuestion}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Private Reflections Vault */}
      <section className="glass-panel section-card">
        <h2 style={{ margin: '0 0 6px', fontSize: '1.22rem' }}>
          {t('life.journalTitle')}
        </h2>
        <p style={{ margin: '0 0 18px', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
          {t('life.journalSubtitle')}
        </p>

        <form onSubmit={handleAddReflection} className="grid-2" style={{ alignItems: 'end', marginBottom: 20 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="field-group">
              <label className="field-label" htmlFor="ref-title">
                {t('life.refTitleLabel')}
              </label>
              <input
                id="ref-title"
                type="text"
                maxLength={140}
                className="input-control"
                placeholder="e.g., What helped me focus today"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="ref-cat">
                {t('life.refCategoryLabel')}
              </label>
              <select
                id="ref-cat"
                className="input-control"
                value={category}
                onChange={(e) => setCategory(e.target.value as ReflectionCategory)}
              >
                <option value="Clarity">Clarity</option>
                <option value="Academics">Academics</option>
                <option value="Career">Career</option>
                <option value="Gratitude">Gratitude</option>
                <option value="Decision">Decision</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="field-group">
              <label className="field-label" htmlFor="ref-body">
                {t('life.refNotesLabel')}
              </label>
              <textarea
                id="ref-body"
                rows={4}
                maxLength={4000}
                className="input-control"
                placeholder="Write freely about your thoughts, wins, or next steps…"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                style={{ resize: 'vertical' }}
              />
            </div>
            <button
              type="submit"
              className="btn btn-teal"
              disabled={!title.trim() || !content.trim()}
            >
              <Plus size={16} /> {t('life.refSaveBtn')}
            </button>
          </div>
        </form>

        {data.reflections.length === 0 ? (
          <div className="glass-card" style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>
            {t('life.refEmpty')}
          </div>
        ) : (
          <div className="grid-2">
            {data.reflections.map((entry) => (
              <article key={entry.id} className="glass-card interactive-card" style={{ padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div>
                    <span className="badge badge-amber" style={{ marginBottom: 8 }}>
                      {entry.category}
                    </span>
                    <h3 style={{ margin: '0 0 6px', fontSize: '1rem' }}>{entry.title}</h3>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => onDeleteReflection(entry.id)}
                    aria-label={`Delete reflection ${entry.title}`}
                    style={{ padding: 6 }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>
                  {entry.content}
                </p>
                <div style={{ marginTop: 10, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {new Date(entry.createdAt).toLocaleDateString()}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
