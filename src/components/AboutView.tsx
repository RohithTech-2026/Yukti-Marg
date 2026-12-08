import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Info,
  Lock,
  Mail,
  Send,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useI18n } from '../i18n';
import type { UserAccount } from '../types/app';
import { firebaseAuth, isFirebaseConfigured } from '../utils/firebase';
import { submitCloudContactForm } from '../utils/firestoreService';
import { validateContactForm } from '../utils/validation';
import { AppLogo } from './AppLogo';

interface AboutViewProps {
  account: UserAccount;
}

const DEVELOPER_METADATA = Object.freeze({
  application: 'Yuktimarg',
  developer: 'V. Rohith Venkat',
  institution: 'Vishnu Institute of Technology',
});

export function AboutView({ account }: AboutViewProps) {
  const { t } = useI18n();
  const [name, setName] = useState(account.fullName || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const check = validateContactForm({ name, subject, message });
    if (!check.valid) {
      setError(check.error ?? 'Invalid form input.');
      return;
    }

    setSubmitting(true);
    try {
      const token = firebaseAuth?.currentUser
        ? await firebaseAuth.currentUser.getIdToken().catch(() => null)
        : null;

      let submitted = false;
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            name: name.trim(),
            subject: subject.trim(),
            message: message.trim(),
          }),
        });
        if (res.ok) {
          submitted = true;
        }
      } catch {
        // Backend contact endpoint not mounted; try authenticated Firestore submission next
      }

      if (!submitted && isFirebaseConfigured && firebaseAuth?.currentUser) {
        await submitCloudContactForm({
          uid: firebaseAuth.currentUser.uid,
          senderName: name.trim(),
          subject: subject.trim(),
          message: message.trim(),
        });
        submitted = true;
      }

      if (!submitted) {
        setError(t('about.contactServerNote'));
        return;
      }

      setSuccess(t('about.contactSentCloud'));
      setSubject('');
      setMessage('');
    } catch {
      setError(t('about.contactServerNote'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid-2" style={{ alignItems: 'start' }}>
      {/* Developer & Application Information (Protected Read-Only) */}
      <section className="glass-panel section-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <AppLogo size={54} radius={16} />
          <div>
            <span className="badge badge-amber">
              <Info size={13} /> {t('about.badge')}
            </span>
            <h1 className="display-title" style={{ fontSize: '1.55rem', marginTop: 8 }}>
              {t('about.title')}
            </h1>
          </div>
        </div>

        <div className="glass-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>{t('about.appLabel')}</span>
            <strong>{DEVELOPER_METADATA.application}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <UserCheck size={14} /> {t('about.developerLabel')}
            </span>
            <strong>{DEVELOPER_METADATA.developer}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Building2 size={14} /> {t('about.institutionLabel')}
            </span>
            <strong>{DEVELOPER_METADATA.institution}</strong>
          </div>
        </div>

        <div className="glass-card" style={{ padding: 16 }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#5eead4', marginBottom: 6, letterSpacing: '0.04em' }}>
            {t('about.descriptionLabel')}
          </div>
          <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            &ldquo;{t('about.descriptionText')}&rdquo;
          </p>
        </div>

        <div className="alert alert-info" style={{ fontSize: '0.8rem' }}>
          <Lock size={15} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{t('about.readOnlyNotice')}</span>
        </div>
      </section>

      {/* Secure Contact Form */}
      <section className="glass-panel section-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <span className="badge badge-teal">
            <Mail size={13} /> {t('about.contactTitle')}
          </span>
          <h2 style={{ margin: '10px 0 4px', fontSize: '1.22rem' }}>
            {t('about.contactTitle')}
          </h2>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {t('about.contactSubtitle')}
          </p>
        </div>

        <div className="alert alert-info" style={{ fontSize: '0.79rem' }}>
          <ShieldCheck size={15} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{t('about.contactServerNote')}</span>
        </div>

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="field-group">
            <label className="field-label" htmlFor="about-contact-name">
              {t('about.contactNameLabel')}
            </label>
            <input
              id="about-contact-name"
              type="text"
              maxLength={100}
              className="input-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="about-contact-subject">
              {t('about.contactSubjectLabel')}
            </label>
            <input
              id="about-contact-subject"
              type="text"
              maxLength={140}
              className="input-control"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="about-contact-message">
              {t('about.contactMessageLabel')}
            </label>
            <textarea
              id="about-contact-message"
              rows={4}
              maxLength={2000}
              className="input-control"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              style={{ resize: 'vertical' }}
            />
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{success}</span>
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <Send size={15} /> {submitting ? t('common.loading') : t('about.contactSendBtn')}
          </button>
        </form>
      </section>
    </div>
  );
}
