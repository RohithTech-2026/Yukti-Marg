import { ShieldCheck, X } from 'lucide-react';
import { useI18n } from '../i18n';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PrivacyPolicyModal({ isOpen, onClose }: PrivacyPolicyModalProps) {
  const { t } = useI18n();

  if (!isOpen) return null;

  const sections = [
    { title: t('privacy.dataCollectedTitle'), body: t('privacy.dataCollectedBody') },
    { title: t('privacy.authSecurityTitle'), body: t('privacy.authSecurityBody') },
    { title: t('privacy.guestPolicyTitle'), body: t('privacy.guestPolicyBody') },
    { title: t('privacy.aiVoiceTitle'), body: t('privacy.aiVoiceBody') },
    { title: t('privacy.userControlTitle'), body: t('privacy.userControlBody') },
  ];

  return (
    <div
      className="call-modal-backdrop animate-enter"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
    >
      <div className="call-phone-shell" style={{ maxWidth: 680 }}>
        <div
          style={{
            padding: '16px 22px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            background: 'rgba(10, 15, 29, 0.78)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="icon-tile" style={{ background: 'var(--accent-teal-soft)', color: '#5eead4' }}>
              <ShieldCheck size={18} />
            </span>
            <h2 id="privacy-modal-title" style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
              {t('privacy.title')}
            </h2>
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onClose}
            aria-label={t('common.close')}
            style={{ padding: 8 }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="call-stage-body" style={{ gap: 12 }}>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            {t('privacy.intro')}
          </p>

          {sections.map((sec) => (
            <section key={sec.title} className="glass-card" style={{ padding: 14 }}>
              <h3 style={{ margin: '0 0 6px', fontSize: '0.94rem', color: 'var(--accent-amber-bright)' }}>
                {sec.title}
              </h3>
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {sec.body}
              </p>
            </section>
          ))}

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              {t('common.close')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
