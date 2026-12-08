import {
  ArrowRight,
  Briefcase,
  Heart,
  LayoutDashboard,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import {
  CAREER_DOMAIN_LABELS,
  CAREER_STAGE_LABELS,
  DAILY_INSIGHTS,
} from '../data/guidanceContent';
import type { ActiveTab, UserAccount, UserGuidanceData } from '../types/app';
import { getUserGuidanceData, saveUserGuidanceData } from '../utils/storage';
import { AppLogo } from './AppLogo';
import { CareerGuidanceView } from './CareerGuidanceView';
import { LifeGuidanceView } from './LifeGuidanceView';
import { SecuritySettingsView } from './SecuritySettingsView';

interface GuidanceWorkspaceProps {
  account: UserAccount;
  onAccountUpdated: (account: UserAccount) => void;
  onLockNow: () => void;
  onReplayWelcome: () => void;
  onSignOut: () => void;
}

export function GuidanceWorkspace({
  account,
  onAccountUpdated,
  onLockNow,
  onReplayWelcome,
  onSignOut,
}: GuidanceWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [guidanceData, setGuidanceData] = useState<UserGuidanceData>(() =>
    getUserGuidanceData(account.email)
  );
  const [insightIndex] = useState(() => new Date().getDate() % DAILY_INSIGHTS.length);

  const handleUpdateGuidance = (next: UserGuidanceData) => {
    setGuidanceData(next);
    saveUserGuidanceData(account.email, next);
  };

  const lifeValues = Object.values(guidanceData.lifeWheel);
  const lifeAvg = (lifeValues.reduce((a, b) => a + b, 0) / lifeValues.length).toFixed(1);
  const doneMilestones = guidanceData.milestones.filter((m) => m.completed).length;
  const insight = DAILY_INSIGHTS[insightIndex];

  return (
    <div className="app-layout animate-enter">
      {/* Top Navigation */}
      <header className="glass-panel top-nav">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <AppLogo size={42} radius={12} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem', lineHeight: 1.15 }}>
              Yukti Marg
            </div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              {account.email}
            </div>
          </div>
        </div>

        <nav className="nav-links" aria-label="Main Sections">
          <button
            type="button"
            className={`nav-pill ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <LayoutDashboard size={16} /> Overview
          </button>
          <button
            type="button"
            className={`nav-pill ${activeTab === 'life' ? 'active' : ''}`}
            onClick={() => setActiveTab('life')}
          >
            <Heart size={16} /> Life Guidance
          </button>
          <button
            type="button"
            className={`nav-pill ${activeTab === 'career' ? 'active' : ''}`}
            onClick={() => setActiveTab('career')}
          >
            <Briefcase size={16} /> Career Guidance
          </button>
          <button
            type="button"
            className={`nav-pill ${activeTab === 'security' ? 'active' : ''}`}
            onClick={() => setActiveTab('security')}
          >
            <ShieldCheck size={16} /> Security
          </button>
        </nav>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onLockNow}
          style={{ padding: '8px 14px', fontSize: '0.85rem' }}
        >
          <Lock size={15} /> Lock App
        </button>
      </header>

      {/* Active Section */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Hero Greeting */}
          <section
            className="glass-panel"
            style={{
              padding: '28px 30px',
              background:
                'linear-gradient(135deg, rgba(245, 158, 11, 0.14) 0%, rgba(20, 184, 166, 0.12) 100%), var(--bg-elevated)',
            }}
          >
            <span className="badge badge-amber" style={{ marginBottom: 12 }}>
              <Sparkles size={13} /> Daily Guidance Sanctuary
            </span>
            <h1 className="display-title" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)' }}>
              Namaste, {account.fullName}
            </h1>
            <p style={{ color: 'var(--text-secondary)', maxWidth: 680, margin: '8px 0 18px' }}>
              &ldquo;{insight.quote}&rdquo; — <span style={{ color: 'var(--text-muted)' }}>{insight.author}</span>
            </p>
            <div className="alert alert-info" style={{ maxWidth: 720 }}>
              <Sparkles size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Today&apos;s Intentional Step:</strong> {insight.actionPrompt}
              </div>
            </div>
          </section>

          {/* Summary Cards */}
          <div className="grid-3">
            <article className="glass-panel" style={{ padding: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-teal">Life Balance</span>
                <Heart size={18} color="var(--accent-teal)" />
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 700, margin: '12px 0 4px' }}>
                {lifeAvg} / 10
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: '0 0 16px' }}>
                {guidanceData.reflections.length} private reflection(s) saved in your vault.
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setActiveTab('life')}
                style={{ width: '100%' }}
              >
                Open Life Guidance <ArrowRight size={15} />
              </button>
            </article>

            <article className="glass-panel" style={{ padding: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-indigo">Career Track</span>
                <Briefcase size={18} color="var(--accent-indigo)" />
              </div>
              <div style={{ fontSize: '1.28rem', fontWeight: 700, margin: '12px 0 4px' }}>
                {CAREER_DOMAIN_LABELS[guidanceData.careerDomain]}
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: '0 0 16px' }}>
                {CAREER_STAGE_LABELS[guidanceData.careerStage].label} · {doneMilestones}/
                {guidanceData.milestones.length} milestones completed
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setActiveTab('career')}
                style={{ width: '100%' }}
              >
                Open Career Guidance <ArrowRight size={15} />
              </button>
            </article>

            <article className="glass-panel" style={{ padding: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-amber">Vault Privacy</span>
                <ShieldCheck size={18} color="var(--accent-amber)" />
              </div>
              <div style={{ fontSize: '1.28rem', fontWeight: 700, margin: '12px 0 4px' }}>
                App Lock Enabled
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: '0 0 16px' }}>
                Required on every app reopen to keep your reflections and goals private.
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setActiveTab('security')}
                style={{ width: '100%' }}
              >
                Security Settings <ArrowRight size={15} />
              </button>
            </article>
          </div>
        </div>
      )}

      {activeTab === 'life' && (
        <LifeGuidanceView data={guidanceData} onUpdateData={handleUpdateGuidance} />
      )}

      {activeTab === 'career' && (
        <CareerGuidanceView data={guidanceData} onUpdateData={handleUpdateGuidance} />
      )}

      {activeTab === 'security' && (
        <SecuritySettingsView
          account={account}
          onAccountUpdated={onAccountUpdated}
          onLockNow={onLockNow}
          onReplayWelcome={onReplayWelcome}
          onSignOut={onSignOut}
        />
      )}
    </div>
  );
}
