import {
  Activity,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Heart,
  RotateCcw,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { getTailoredResources } from '../data/learningResources';
import { useI18n } from '../i18n';
import type { ActiveTab, UserGuidanceData } from '../types/app';

interface SourceActivityViewProps {
  data: UserGuidanceData;
  onResetActivity: () => Promise<void> | void;
  onNavigateTab: (tab: ActiveTab) => void;
}

export function SourceActivityView({
  data,
  onResetActivity,
  onNavigateTab,
}: SourceActivityViewProps) {
  const { language, t } = useI18n();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const openedIds = data.resourceProgress?.openedIds ?? [];
  const completedIds = data.resourceProgress?.completedIds ?? [];
  const events = data.activityEvents ?? [];
  const milestonesDone = data.milestones.filter((m) => m.completed).length;

  const hasAnySourceActivity =
    openedIds.length > 0 || completedIds.length > 0 || events.length > 0;

  const nextResource = getTailoredResources({
    domain: data.careerDomain,
    language,
    guidanceFocus: data.onboarding?.answers?.q9_focus,
  }).find((r) => !completedIds.includes(r.id));

  const handleConfirmReset = async () => {
    setResetting(true);
    try {
      await onResetActivity();
      setConfirmResetOpen(false);
      setResetMessage(t('activity.resetSuccess'));
    } finally {
      setResetting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header & Metrics (Real Counts Only — Never Fabricated) */}
      <section className="glass-panel section-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap' }}>
          <div style={{ maxWidth: 720 }}>
            <span className="badge badge-teal">
              <Activity size={13} /> {t('activity.badge')}
            </span>
            <h1 className="display-title" style={{ fontSize: 'clamp(1.45rem, 2.8vw, 1.95rem)', marginTop: 10 }}>
              {t('activity.title')}
            </h1>
            <p style={{ margin: '6px 0 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              {t('activity.subtitle')}
            </p>
          </div>

          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => setConfirmResetOpen(true)}
            disabled={!hasAnySourceActivity}
          >
            <RotateCcw size={15} /> {t('activity.resetBtn')}
          </button>
        </div>

        {resetMessage && (
          <div className="alert alert-success" role="status" style={{ marginTop: 14 }}>
            <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{resetMessage}</span>
          </div>
        )}

        <div className="grid-2" style={{ marginTop: 18, gap: 14 }}>
          <div className="glass-card" style={{ padding: 16 }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {t('activity.openedCountLabel')}
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--accent-amber-bright)', marginTop: 4 }}>
              {openedIds.length}
            </div>
          </div>

          <div className="glass-card" style={{ padding: 16 }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {t('activity.completedCountLabel')}
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#5eead4', marginTop: 4 }}>
              {completedIds.length}
            </div>
          </div>

          <div className="glass-card" style={{ padding: 16 }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {t('activity.milestonesDoneLabel')}
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#c7d2fe', marginTop: 4 }}>
              {milestonesDone}{' '}
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                / {data.milestones.length}
              </span>
            </div>
          </div>

          <div className="glass-card" style={{ padding: 16 }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {t('activity.reflectionsCountLabel')}
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#6ee7b7', marginTop: 4 }}>
              {data.reflections.length}
            </div>
          </div>
        </div>
      </section>

      <div className="grid-2">
        {/* Recent Activity Timeline or Honest Empty State */}
        <section className="glass-panel section-card">
          <h2 style={{ margin: '0 0 12px', fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={17} color="var(--accent-amber-bright)" /> {t('activity.recentTitle')}
          </h2>

          {events.length === 0 ? (
            <div className="glass-card" style={{ padding: 22, textAlign: 'center' }}>
              <BookOpen size={24} color="var(--text-muted)" style={{ display: 'block', margin: '0 auto 10px' }} />
              <div style={{ fontWeight: 600, fontSize: '0.96rem', marginBottom: 6 }}>
                {t('activity.emptyStateTitle')}
              </div>
              <p style={{ margin: '0 0 14px', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                {t('activity.emptyStateDesc')}
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigateTab('resources')}
              >
                {t('dashboard.openResourcesBtn')} <ExternalLink size={15} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {events.slice(0, 20).map((evt) => (
                <div
                  key={evt.id}
                  className="glass-card"
                  style={{
                    padding: '11px 14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{evt.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {evt.kind.replace(/_/g, ' ')}
                    </div>
                  </div>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    {new Date(evt.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Suggestions for Life & Career Guidance */}
        <section className="glass-panel section-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ margin: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={17} color="#5eead4" /> {t('activity.suggestionsTitle')}
          </h2>

          {nextResource && (
            <div className="glass-card" style={{ padding: 15 }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#5eead4', marginBottom: 4 }}>
                {t('dashboard.openCareerBtn')}
              </div>
              <div style={{ fontWeight: 600, fontSize: '0.94rem', marginBottom: 4 }}>
                {nextResource.title}
              </div>
              <p style={{ margin: '0 0 12px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                {nextResource.purpose}
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onNavigateTab('resources')}
              >
                {t('dashboard.openResourcesBtn')}
              </button>
            </div>
          )}

          <div className="glass-card" style={{ padding: 15 }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fbbf24', marginBottom: 4 }}>
              <Heart size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              {t('dashboard.lifeSectionTitle')}
            </div>
            <p style={{ margin: '0 0 12px', fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
              {data.reflections.length === 0
                ? t('life.refEmpty')
                : `${data.reflections.length} reflection(s) saved. Review your Life Balance Compass to align daily habits.`}
            </p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigateTab('life')}
            >
              {t('dashboard.openLifeBtn')}
            </button>
          </div>

          <div className="glass-card" style={{ padding: 15 }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#c7d2fe', marginBottom: 4 }}>
              <Target size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              {t('career.trackerTitle')}
            </div>
            <p style={{ margin: '0 0 12px', fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
              {t('career.doneOf', { done: milestonesDone, total: data.milestones.length })}
            </p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigateTab('career')}
            >
              {t('dashboard.openCareerBtn')}
            </button>
          </div>
        </section>
      </div>

      {/* Restart / Reset Confirmation Dialog */}
      {confirmResetOpen && (
        <div
          className="call-modal-backdrop animate-enter"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-activity-title"
        >
          <div className="call-phone-shell" style={{ maxWidth: 520 }}>
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <AlertTriangle size={20} color="#fb7185" />
                <h2 id="reset-activity-title" style={{ margin: 0, fontSize: '1.08rem' }}>
                  {t('activity.resetModalTitle')}
                </h2>
              </div>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setConfirmResetOpen(false)}
                aria-label={t('common.close')}
                style={{ padding: 6 }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="call-stage-body" style={{ gap: 12 }}>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                {t('activity.resetModalDesc')}
              </p>

              <ul style={{ margin: 0, paddingLeft: 20, fontSize: '0.85rem', color: '#fecdd3', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <li>{t('activity.resetScopeList1')}</li>
                <li>{t('activity.resetScopeList2')}</li>
              </ul>

              <div className="alert alert-info" style={{ fontSize: '0.82rem' }}>
                <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{t('activity.resetPreservedNote')}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setConfirmResetOpen(false)}
                  disabled={resetting}
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="button"
                  className="btn btn-danger-outline"
                  onClick={handleConfirmReset}
                  disabled={resetting}
                >
                  {resetting ? t('common.loading') : t('activity.resetConfirmBtn')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
