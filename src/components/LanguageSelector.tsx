import { Languages } from 'lucide-react';
import { SUPPORTED_LANGUAGES, useI18n } from '../i18n';
import type { AppLanguage } from '../types/app';

interface LanguageSelectorProps {
  compact?: boolean;
  id?: string;
}

export function LanguageSelector({ compact = false, id = 'app-language-select' }: LanguageSelectorProps) {
  const { language, setLanguage, t } = useI18n();

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <label
        htmlFor={id}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          fontSize: '0.78rem',
          color: 'var(--text-muted)',
          fontWeight: 600,
        }}
        title={t('common.languageLabel')}
      >
        <Languages size={15} color="var(--accent-teal-bright)" aria-hidden="true" />
        {!compact && <span>{t('common.languageLabel')}</span>}
      </label>
      <select
        id={id}
        className="input-control"
        value={language}
        onChange={(e) => setLanguage(e.target.value as AppLanguage)}
        aria-label={t('common.languageLabel')}
        style={{
          width: 'auto',
          minHeight: compact ? 34 : 38,
          padding: compact ? '4px 10px' : '6px 12px',
          fontSize: compact ? '0.8rem' : '0.86rem',
          borderRadius: 999,
        }}
      >
        {SUPPORTED_LANGUAGES.map((item) => (
          <option key={item.code} value={item.code}>
            {item.nativeLabel}
          </option>
        ))}
      </select>
    </div>
  );
}
