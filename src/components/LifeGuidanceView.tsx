import { BookOpen, Heart, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { LIFE_FRAMEWORKS, LIFE_WHEEL_META } from '../data/guidanceContent';
import type { LifeWheelScores, ReflectionEntry, UserGuidanceData } from '../types/app';

interface LifeGuidanceViewProps {
  data: UserGuidanceData;
  onUpdateData: (next: UserGuidanceData) => void;
}

export function LifeGuidanceView({ data, onUpdateData }: LifeGuidanceViewProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ReflectionEntry['category']>('Clarity');
  const [content, setContent] = useState('');
  const [activeFramework, setActiveFramework] = useState<string>(LIFE_FRAMEWORKS[0].id);

  const pillars = Object.keys(LIFE_WHEEL_META) as (keyof LifeWheelScores)[];
  const avgScore = (
    pillars.reduce((sum, key) => sum + data.lifeWheel[key], 0) / pillars.length
  ).toFixed(1);

  const lowestPillar = pillars.reduce((lowest, key) =>
    data.lifeWheel[key] < data.lifeWheel[lowest] ? key : lowest
  , pillars[0]);

  const handleScoreChange = (key: keyof LifeWheelScores, value: number) => {
    onUpdateData({
      ...data,
      lifeWheel: {
        ...data.lifeWheel,
        [key]: value,
      },
    });
  };

  const handleAddReflection = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const newEntry: ReflectionEntry = {
      id: `ref_${Date.now()}`,
      category,
      title: title.trim(),
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };

    onUpdateData({
      ...data,
      reflections: [newEntry, ...data.reflections],
    });
    setTitle('');
    setContent('');
  };

  const handleDeleteReflection = (id: string) => {
    onUpdateData({
      ...data,
      reflections: data.reflections.filter((item) => item.id !== id),
    });
  };

  const selectedFramework =
    LIFE_FRAMEWORKS.find((fw) => fw.id === activeFramework) ?? LIFE_FRAMEWORKS[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="grid-2">
        {/* Life Balance Wheel */}
        <section className="glass-panel" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div>
              <span className="badge badge-teal">
                <Heart size={13} /> Life Balance Compass
              </span>
              <h2 style={{ margin: '10px 0 4px', fontSize: '1.25rem' }}>
                Check Your Core Pillars
              </h2>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--accent-teal)' }}>
                {avgScore}
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>/10</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Balance Score</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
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
              <strong>Priority Focus ({LIFE_WHEEL_META[lowestPillar].label}):</strong>{' '}
              {LIFE_WHEEL_META[lowestPillar].tipLow}
            </div>
          </div>
        </section>

        {/* Guided Life Frameworks */}
        <section className="glass-panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="badge badge-amber">
              <BookOpen size={13} /> Guided Frameworks
            </span>
            <h2 style={{ margin: '10px 0 4px', fontSize: '1.25rem' }}>
              Structured Clarity Tools
            </h2>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Pick a framework to navigate decisions, overwhelm, or purpose alignment.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {LIFE_FRAMEWORKS.map((fw) => (
              <button
                key={fw.id}
                type="button"
                className={`nav-pill ${fw.id === selectedFramework.id ? 'active' : ''}`}
                style={{ border: '1px solid var(--border-subtle)' }}
                onClick={() => setActiveFramework(fw.id)}
              >
                {fw.title}
              </button>
            ))}
          </div>

          <div className="glass-card" style={{ padding: 18, flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <h3 style={{ margin: 0, fontSize: '1.08rem' }}>{selectedFramework.title}</h3>
              <span className="badge badge-indigo">{selectedFramework.tag}</span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '8px 0 14px' }}>
              {selectedFramework.subtitle}
            </p>
            <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.88rem' }}>
              {selectedFramework.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <div
              style={{
                marginTop: 16,
                padding: '10px 12px',
                borderRadius: 10,
                background: 'rgba(245, 158, 11, 0.1)',
                border: '1px solid rgba(245, 158, 11, 0.25)',
                fontSize: '0.84rem',
              }}
            >
              <strong>Reflection Prompt:</strong> {selectedFramework.reflectionQuestion}
            </div>
          </div>
        </section>
      </div>

      {/* Private Reflections Vault */}
      <section className="glass-panel" style={{ padding: 24 }}>
        <h2 style={{ margin: '0 0 6px', fontSize: '1.25rem' }}>
          Private Reflections &amp; Journal
        </h2>
        <p style={{ margin: '0 0 18px', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
          Protected behind your App Lock password. Capture personal insights, gratitude, or tough decisions.
        </p>

        <form onSubmit={handleAddReflection} className="grid-2" style={{ alignItems: 'end', marginBottom: 20 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="field-group">
              <label className="field-label" htmlFor="ref-title">
                Reflection Title
              </label>
              <input
                id="ref-title"
                type="text"
                className="input-control"
                placeholder="e.g., What gave me energy today"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="ref-cat">
                Category
              </label>
              <select
                id="ref-cat"
                className="input-control"
                value={category}
                onChange={(e) => setCategory(e.target.value as ReflectionEntry['category'])}
              >
                <option value="Clarity">Clarity</option>
                <option value="Gratitude">Gratitude</option>
                <option value="Decision">Decision</option>
                <option value="Career">Career</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="field-group">
              <label className="field-label" htmlFor="ref-body">
                Notes
              </label>
              <textarea
                id="ref-body"
                rows={4}
                className="input-control"
                placeholder="Write freely..."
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
              <Plus size={16} /> Save Private Reflection
            </button>
          </div>
        </form>

        <div className="grid-2">
          {data.reflections.map((entry) => (
            <article key={entry.id} className="glass-card" style={{ padding: 16 }}>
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
                  onClick={() => handleDeleteReflection(entry.id)}
                  aria-label={`Delete reflection ${entry.title}`}
                  style={{ padding: 6 }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                {entry.content}
              </p>
              <div style={{ marginTop: 10, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {new Date(entry.createdAt).toLocaleDateString()}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
