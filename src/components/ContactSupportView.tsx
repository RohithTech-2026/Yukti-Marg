import {
  CheckCircle2,
  Clock,
  Headphones,
  HelpCircle,
  LifeBuoy,
  MessageSquarePlus,
  PhoneCall,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { SupportCallLog, SupportTopic } from '../types/app';
import { formatCallDuration, SUPPORT_TOPICS } from '../utils/aiSupportEngine';

interface ContactSupportViewProps {
  callLogs: SupportCallLog[];
  onStartAiCall: (topic?: SupportTopic) => void;
}

export function ContactSupportView({
  callLogs,
  onStartAiCall,
}: ContactSupportViewProps) {
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketSentId, setTicketSentId] = useState<string | null>(null);

  const handleSubmitTicket = (event: FormEvent) => {
    event.preventDefault();
    if (!ticketSubject.trim() || !ticketMessage.trim()) return;
    const id = `YM-${Math.floor(100000 + Math.random() * 900000)}`;
    setTicketSentId(id);
    setTicketSubject('');
    setTicketMessage('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Hero AI Phone Call Banner */}
      <section
        className="glass-panel section-card"
        style={{
          background:
            'radial-gradient(circle at 88% 18%, rgba(16, 185, 129, 0.24), transparent 46%), radial-gradient(circle at 12% 85%, rgba(20, 184, 166, 0.16), transparent 48%), var(--bg-elevated)',
          borderColor: 'rgba(52, 211, 153, 0.32)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ maxWidth: 660 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
              <span className="badge badge-emerald">
                <span className="live-dot" /> 24/7 AI Phone Call Support
              </span>
              <span className="badge badge-teal">
                <Headphones size={13} /> English · Telugu-Mix · Hindi-Mix
              </span>
            </div>

            <h1 className="display-title" style={{ fontSize: 'clamp(1.55rem, 3.2vw, 2.2rem)', lineHeight: 1.18 }}>
              Talk live with{' '}
              <span style={{ color: '#6ee7b7' }}>Asha — Yukti Marg AI Counselor</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', margin: '10px 0 18px', fontSize: '0.96rem' }}>
              Need immediate career clarity, exam stress calm, study schedule coaching, or App Lock help?
              Start a real-time AI phone call with live voice audio, microphone input, and personalized
              guidance based on your Yukti Marg profile.
            </p>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-call"
                onClick={() => onStartAiCall('career')}
                style={{ padding: '12px 22px', fontSize: '0.96rem' }}
              >
                <PhoneCall size={18} /> Start AI Phone Call Now
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onStartAiCall('wellness')}
              >
                <Sparkles size={16} color="#5eead4" /> Quick Stress Relief Call
              </button>
            </div>
          </div>

          <div
            className="glass-card"
            style={{
              padding: 18,
              minWidth: 230,
              flex: '0 1 280px',
              borderColor: 'rgba(52, 211, 153, 0.25)',
            }}
          >
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#6ee7b7', marginBottom: 10 }}>
              DIRECT AI VOICE LINES
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {SUPPORT_TOPICS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onStartAiCall(item.id)}
                  className="btn btn-ghost"
                  style={{
                    justifyContent: 'space-between',
                    padding: '7px 10px',
                    fontSize: '0.82rem',
                    borderRadius: 9,
                    background: 'rgba(15, 23, 42, 0.5)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <span>
                    <strong style={{ color: '#6ee7b7' }}>#{idx + 1}</strong> {item.label}
                  </span>
                  <PhoneCall size={13} color="#34d399" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="grid-2">
        {/* Recent AI Call History */}
        <section className="glass-panel section-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <div>
              <span className="badge badge-teal">
                <Clock size={13} /> Call Log
              </span>
              <h2 style={{ margin: '10px 0 4px', fontSize: '1.2rem' }}>
                Recent AI Support Calls
              </h2>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: '7px 12px', fontSize: '0.8rem' }}
              onClick={() => onStartAiCall('career')}
            >
              <PhoneCall size={14} /> New Call
            </button>
          </div>

          {callLogs.length === 0 ? (
            <div className="glass-card" style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>
              <PhoneCall size={24} style={{ display: 'block', margin: '0 auto 10px', opacity: 0.7 }} />
              No AI support calls recorded yet. Tap <strong>Start AI Phone Call Now</strong> above to test live voice counseling!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {callLogs.map((log) => {
                const topicLabel =
                  SUPPORT_TOPICS.find((t) => t.id === log.topic)?.label ?? 'Support Call';
                return (
                  <article key={log.id} className="glass-card" style={{ padding: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '0.92rem' }}>{topicLabel}</strong>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {log.rating && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: '0.78rem', color: '#fbbf24' }}>
                            <Star size={12} fill="#fbbf24" /> {log.rating}/5
                          </span>
                        )}
                        <span className="badge badge-emerald">
                          {formatCallDuration(log.durationSec)}
                        </span>
                      </div>
                    </div>
                    <p style={{ margin: '0 0 8px', fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                      {log.summary}
                    </p>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      {new Date(log.createdAt).toLocaleString()}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Written Support & Instant Answers */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section className="glass-panel section-card">
            <span className="badge badge-indigo">
              <MessageSquarePlus size={13} /> Message Support
            </span>
            <h2 style={{ margin: '10px 0 4px', fontSize: '1.2rem' }}>
              Leave a Support Note
            </h2>
            <p style={{ margin: '0 0 14px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Prefer writing? Send a bug report, feature suggestion, or question anytime.
            </p>

            <form onSubmit={handleSubmitTicket} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field-group">
                <label className="field-label" htmlFor="support-subject">
                  Subject
                </label>
                <input
                  id="support-subject"
                  type="text"
                  maxLength={120}
                  className="input-control"
                  placeholder="e.g., Requesting mock interview checklist"
                  value={ticketSubject}
                  onChange={(e) => {
                    setTicketSubject(e.target.value);
                    if (ticketSentId) setTicketSentId(null);
                  }}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="support-message">
                  Details
                </label>
                <textarea
                  id="support-message"
                  rows={3}
                  maxLength={1500}
                  className="input-control"
                  placeholder="Describe your question or feedback…"
                  value={ticketMessage}
                  onChange={(e) => {
                    setTicketMessage(e.target.value);
                    if (ticketSentId) setTicketSentId(null);
                  }}
                  style={{ resize: 'vertical' }}
                />
              </div>

              {ticketSentId && (
                <div className="alert alert-success" role="status">
                  <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>
                    Support note logged under ticket <strong>{ticketSentId}</strong>. For an instant answer right now, tap{' '}
                    <strong>Start AI Phone Call</strong>!
                  </span>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                disabled={!ticketSubject.trim() || !ticketMessage.trim()}
              >
                <Send size={15} /> Submit Support Note
              </button>
            </form>
          </section>

          <section className="glass-panel section-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '0.98rem' }}>
              <LifeBuoy size={17} color="#fbbf24" /> Quick Self-Help Answers
            </div>
            <div className="glass-card" style={{ padding: 13 }}>
              <div style={{ fontWeight: 600, fontSize: '0.86rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={14} color="#2dd4bf" /> Locked out of App Lock?
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Wait 30 seconds if the safety cooldown triggered, or sign out and sign back in with your primary account.
              </p>
            </div>
            <div className="glass-card" style={{ padding: 13 }}>
              <div style={{ fontWeight: 600, fontSize: '0.86rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <HelpCircle size={14} color="#a5b4fc" /> Want AI Call Advice Saved?
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                After any AI phone call ends, click <em>Save Call Advice to Reflections</em> to store the full transcript in your private journal.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
