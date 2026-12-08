import {
  BookOpen,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileCode2,
  Globe,
  Info,
  Library,
  PlayCircle,
} from 'lucide-react';
import { useState } from 'react';
import {
  getTailoredResources,
  type LearningResource,
  type ResourceType,
} from '../data/learningResources';
import { CAREER_DOMAIN_LABELS } from '../data/guidanceContent';
import { useI18n } from '../i18n';
import type { UserGuidanceData } from '../types/app';

interface ResourcesViewProps {
  data: UserGuidanceData;
  onOpenResource: (resource: LearningResource) => void;
  onToggleResourceComplete: (resource: LearningResource) => void;
}

export function ResourcesView({
  data,
  onOpenResource,
  onToggleResourceComplete,
}: ResourcesViewProps) {
  const { language, t } = useI18n();
  const [typeFilter, setTypeFilter] = useState<'all' | ResourceType>('all');
  const [onlyPreferredLang, setOnlyPreferredLang] = useState(false);

  const guidanceFocus = data.onboarding?.answers?.q9_focus;
  const sortedResources = getTailoredResources({
    domain: data.careerDomain,
    language,
    guidanceFocus,
  });

  const filteredResources = sortedResources.filter((res) => {
    if (typeFilter !== 'all' && res.type !== typeFilter) return false;
    if (onlyPreferredLang && !res.languages.includes(language)) return false;
    return true;
  });

  const openedSet = new Set(data.resourceProgress?.openedIds ?? []);
  const completedSet = new Set(data.resourceProgress?.completedIds ?? []);

  const getTypeIcon = (type: ResourceType) => {
    switch (type) {
      case 'youtube':
        return <PlayCircle size={15} color="#fb7185" />;
      case 'website':
        return <Globe size={15} color="#38bdf8" />;
      case 'documentation':
        return <FileCode2 size={15} color="#a5b4fc" />;
      case 'material':
        return <BookOpen size={15} color="#fbbf24" />;
      default:
        return <Library size={15} color="#2dd4bf" />;
    }
  };

  const getTypeLabel = (type: ResourceType) => {
    switch (type) {
      case 'youtube':
        return t('resources.typeYoutube');
      case 'website':
        return t('resources.typeWebsite');
      case 'platform':
        return t('resources.typePlatform');
      case 'documentation':
        return t('resources.typeDocs');
      case 'material':
        return t('resources.typeMaterial');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section className="glass-panel section-card">
        <span className="badge badge-teal">
          <Library size={13} /> {t('resources.badge')}
        </span>
        <h1 className="display-title" style={{ fontSize: 'clamp(1.45rem, 2.8vw, 1.95rem)', marginTop: 10 }}>
          {t('resources.title')}
        </h1>
        <p style={{ margin: '6px 0 14px', fontSize: '0.92rem', color: 'var(--text-secondary)', maxWidth: 780 }}>
          {t('resources.subtitle')}
        </p>

        <div className="alert alert-info" style={{ marginBottom: 16, fontSize: '0.81rem' }}>
          <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{t('resources.verificationNote')}</span>
        </div>

        {/* Filter Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }} role="group" aria-label="Resource Type Filter">
            {(
              [
                { id: 'all', label: t('resources.filterAll') },
                { id: 'youtube', label: t('resources.typeYoutube') },
                { id: 'website', label: t('resources.typeWebsite') },
                { id: 'platform', label: t('resources.typePlatform') },
                { id: 'documentation', label: t('resources.typeDocs') },
                { id: 'material', label: t('resources.typeMaterial') },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-pill ${typeFilter === item.id ? 'active' : ''}`}
                style={{ border: '1px solid var(--border-subtle)', fontSize: '0.8rem', padding: '6px 12px' }}
                onClick={() => setTypeFilter(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`nav-pill ${onlyPreferredLang ? 'active' : ''}`}
            style={{ border: '1px solid var(--border-subtle)', fontSize: '0.8rem', padding: '6px 12px' }}
            onClick={() => setOnlyPreferredLang((prev) => !prev)}
          >
            {onlyPreferredLang ? t('resources.languagePreferred') : t('resources.languageAll')}
          </button>
        </div>
      </section>

      {filteredResources.length === 0 ? (
        <section className="glass-panel section-card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          {t('resources.emptyState')}
        </section>
      ) : (
        <div className="grid-2">
          {filteredResources.map((res) => {
            const isOpened = openedSet.has(res.id);
            const isCompleted = completedSet.has(res.id);
            const matchesLang = res.languages.includes(language);
            const matchesDomain = res.domains.includes(data.careerDomain);

            return (
              <article
                key={res.id}
                className="glass-panel interactive-card"
                style={{
                  padding: 20,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 14,
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                    <span className="badge badge-indigo">
                      {getTypeIcon(res.type)} {getTypeLabel(res.type)}
                    </span>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {matchesLang && (
                        <span className="badge badge-teal">{language.toUpperCase()}</span>
                      )}
                      {isCompleted && (
                        <span className="badge badge-emerald">
                          <CheckCircle2 size={12} /> {t('resources.completedBadge')}
                        </span>
                      )}
                      {!isCompleted && isOpened && (
                        <span className="badge badge-amber">{t('resources.openedBadge')}</span>
                      )}
                    </div>
                  </div>

                  <h2 style={{ margin: '0 0 4px', fontSize: '1.05rem', lineHeight: 1.35 }}>
                    {res.title}
                  </h2>
                  <div style={{ fontSize: '0.79rem', color: 'var(--text-muted)', marginBottom: 10 }}>
                    {t('resources.providerLabel')}: <strong>{res.provider}</strong>
                  </div>

                  <p style={{ margin: '0 0 10px', fontSize: '0.87rem', color: 'var(--text-secondary)' }}>
                    {res.description}
                  </p>

                  <div
                    className="glass-card"
                    style={{
                      padding: '9px 12px',
                      fontSize: '0.8rem',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <strong style={{ color: 'var(--accent-amber-bright)' }}>
                      {t('resources.whyRecommended')}:
                    </strong>{' '}
                    {res.purpose}
                    {matchesDomain ? ` (${CAREER_DOMAIN_LABELS[data.careerDomain]})` : ''}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                    style={{ flex: '1 1 160px', textDecoration: 'none' }}
                    onClick={() => onOpenResource(res)}
                  >
                    {t('resources.openLinkBtn')} <ExternalLink size={15} />
                  </a>

                  <button
                    type="button"
                    className={`btn ${isCompleted ? 'btn-teal' : 'btn-secondary'}`}
                    onClick={() => onToggleResourceComplete(res)}
                  >
                    {isCompleted ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                    {isCompleted ? t('resources.completedBadge') : t('resources.markCompleteBtn')}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
