import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Cloud,
  CloudOff,
  Headphones,
  Heart,
  LayoutDashboard,
  Lock,
  PhoneCall,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  CAREER_DOMAIN_LABELS,
  CAREER_STAGE_LABELS,
  DAILY_INSIGHTS,
  LIFE_WHEEL_META,
} from '../data/guidanceContent';
import type {
  ActiveTab,
  CareerMilestone,
  LifeWheelScores,
  ReflectionEntry,
  SupportCallLog,
  SupportTopic,
  SyncStatus,
  UserAccount,
  UserGuidanceData,
} from '../types/app';
import { getSupportCallLogs, saveSupportCallLog } from '../utils/aiSupportEngine';
import { isFirebaseConfigured } from '../utils/firebase';
import {
  addCloudMilestone,
  addCloudReflection,
  deleteCloudMilestone,
  deleteCloudReflection,
  saveCloudProfileGuidance,
  subscribeCloudGuidance,
  toggleCloudMilestone,
} from '../utils/firestoreService';
import { getUserGuidanceData, saveUserGuidanceData } from '../utils/storage';
import { AiPhoneCallModal } from './AiPhoneCallModal';
import { AppLogo } from './AppLogo';
import { CareerGuidanceView } from './CareerGuidanceView';
import { ContactSupportView } from './ContactSupportView';
import { LifeGuidanceView } from './LifeGuidanceView';
import { SecuritySettingsView } from './SecuritySettingsView';

interface GuidanceWorkspaceProps {
  account: UserAccount;
  initialGuidance: UserGuidanceData | null;
  onAccountUpdated: (account: UserAccount) => void;
  onLockNow: () => void;
  onReplayWelcome: () => void;
  onSignOut: () => void;
}

function getGreetingPrefix(): string {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good Morning';
  if (hr < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export function GuidanceWorkspace({
  account,
  initialGuidance,
  onAccountUpdated,
  onLockNow,
  onReplayWelcome,
  onSignOut,
}: GuidanceWorkspaceProps) {
  const isCloudAccount = account.provider !== 'local-demo' && isFirebaseConfigured;
  const cacheKey = isCloudAccount ? account.uid : account.email;

  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [guidanceData, setGuidanceData] = useState<UserGuidanceData>(() => {
    const base = initialGuidance ?? getUserGuidanceData(cacheKey);
    saveUserGuidanceData(cacheKey, base);
    return base;
  });
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(
    isCloudAccount ? 'synced' : 'local-only'
  );
  const [callLogs, setCallLogs] = useState<SupportCallLog[]>(() =>
    getSupportCallLogs(cacheKey)
  );
  const [aiCallOpen, setAiCallOpen] = useState(false);
  const [aiCallTopic, setAiCallTopic] = useState<SupportTopic>('career');

  const [insightIndex] = useState(() => new Date().getDate() % DAILY_INSIGHTS.length);
  const profileWriteTimer = useRef<number | null>(null);
  const accountRef = useRef(account);
  accountRef.current = account;

  useEffect(() => {
    setCallLogs(getSupportCallLogs(cacheKey));
  }, [cacheKey]);

  useEffect(() => {
    if (!isCloudAccount) {
      setSyncStatus('local-only');
      return;
    }

    const unsubscribe = subscribeCloudGuidance(account.uid, {
      onProfileChange: (patch, appLockHash) => {
        setGuidanceData((prev) => {
          const next: UserGuidanceData = {
            ...prev,
            ...patch,
          };
          saveUserGuidanceData(cacheKey, next);
          return next;
        });
        if (appLockHash && !accountRef.current.appLockHash) {
          onAccountUpdated({ ...accountRef.current, appLockHash });
        }
        setSyncStatus('synced');
      },
      onReflectionsChange: (reflections) => {
        setGuidanceData((prev) => {
          const next = { ...prev, reflections };
          saveUserGuidanceData(cacheKey, next);
          return next;
        });
        setSyncStatus('synced');
      },
      onMilestonesChange: (milestones) => {
        setGuidanceData((prev) => {
          const next = { ...prev, milestones };
          saveUserGuidanceData(cacheKey, next);
          return next;
        });
        setSyncStatus('synced');
      },
      onError: () => {
        setSyncStatus('offline');
      },
    });

    return () => {
      unsubscribe();
      if (profileWriteTimer.current) {
        window.clearTimeout(profileWriteTimer.current);
      }
    };
  }, [account.uid, cacheKey, isCloudAccount, onAccountUpdated]);

  const handleUpdateProfileFields = (
    patch: Partial<
      Pick<
        UserGuidanceData,
        'lifeWheel' | 'careerStage' | 'careerDomain' | 'studyHabits'
      >
    >
  ) => {
    setGuidanceData((prev) => {
      const next: UserGuidanceData = {
        ...prev,
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      saveUserGuidanceData(cacheKey, next);

      if (isCloudAccount) {
        setSyncStatus('syncing');
        if (profileWriteTimer.current) {
          window.clearTimeout(profileWriteTimer.current);
        }
        profileWriteTimer.current = window.setTimeout(async () => {
          try {
            await saveCloudProfileGuidance(account.uid, {
              lifeWheel: next.lifeWheel,
              careerStage: next.careerStage,
              careerDomain: next.careerDomain,
              studyHabits: next.studyHabits,
            });
            setSyncStatus('synced');
          } catch {
            setSyncStatus('error');
          }
        }, 350);
      }

      return next;
    });
  };

  const handleAddReflection = async (entry: ReflectionEntry) => {
    setGuidanceData((prev) => {
      const next = { ...prev, reflections: [entry, ...prev.reflections] };
      saveUserGuidanceData(cacheKey, next);
      return next;
    });

    if (isCloudAccount) {
      setSyncStatus('syncing');
      try {
        await addCloudReflection(account.uid, entry);
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    }
  };

  const handleDeleteReflection = async (id: string) => {
    setGuidanceData((prev) => {
      const next = {
        ...prev,
        reflections: prev.reflections.filter((item) => item.id !== id),
      };
      saveUserGuidanceData(cacheKey, next);
      return next;
    });

    if (isCloudAccount) {
      setSyncStatus('syncing');
      try {
        await deleteCloudReflection(account.uid, id);
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    }
  };

  const handleAddMilestone = async (milestone: CareerMilestone) => {
    setGuidanceData((prev) => {
      const next = { ...prev, milestones: [milestone, ...prev.milestones] };
      saveUserGuidanceData(cacheKey, next);
      return next;
    });

    if (isCloudAccount) {
      setSyncStatus('syncing');
      try {
        await addCloudMilestone(account.uid, milestone);
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    }
  };

  const handleToggleMilestone = async (id: string, nextCompleted: boolean) => {
    setGuidanceData((prev) => {
      const next = {
        ...prev,
        milestones: prev.milestones.map((ms) =>
          ms.id === id ? { ...ms, completed: nextCompleted } : ms
        ),
      };
      saveUserGuidanceData(cacheKey, next);
      return next;
    });

    if (isCloudAccount) {
      setSyncStatus('syncing');
      try {
        await toggleCloudMilestone(account.uid, id, nextCompleted);
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    }
  };

  const handleDeleteMilestone = async (id: string) => {
    setGuidanceData((prev) => {
      const next = {
        ...prev,
        milestones: prev.milestones.filter((ms) => ms.id !== id),
      };
      saveUserGuidanceData(cacheKey, next);
      return next;
    });

    if (isCloudAccount) {
      setSyncStatus('syncing');
      try {
        await deleteCloudMilestone(account.uid, id);
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    }
  };

  const handleOpenAiCall = (topic: SupportTopic = 'career') => {
    setAiCallTopic(topic);
    setAiCallOpen(true);
  };

  const handleCallLogged = (log: SupportCallLog) => {
    const next = saveSupportCallLog(cacheKey, log);
    setCallLogs(next);
  };

  const lifeKeys = Object.keys(guidanceData.lifeWheel) as (keyof LifeWheelScores)[];
  const lifeValues = Object.values(guidanceData.lifeWheel);
  const lifeAvgNum = lifeValues.reduce((a, b) => a + b, 0) / lifeValues.length;
  const lifeAvg = lifeAvgNum.toFixed(1);
  const lowestLifeKey = lifeKeys.reduce(
    (low, k) => (guidanceData.lifeWheel[k] < guidanceData.lifeWheel[low] ? k : low),
    lifeKeys[0]
  );

  const doneMilestones = guidanceData.milestones.filter((m) => m.completed).length;
  const milestonePct = guidanceData.milestones.length
    ? Math.round((doneMilestones / guidanceData.milestones.length) * 100)
    : 0;

  const insight = DAILY_INSIGHTS[insightIndex];
  const nextPendingMilestone = guidanceData.milestones.find((m) => !m.completed);

  const renderSyncPill = () => {
    if (syncStatus === 'syncing') {
      return (
        <span className="sync-pill sync-pill-amber" title="Saving changes to Cloud Firestore">
          <RefreshCw size={12} className="spin-icon" /> Syncing
        </span>
      );
    }
    if (syncStatus === 'synced') {
      return (
        <span className="sync-pill sync-pill-teal" title="Saved to Cloud Firestore">
          <Cloud size={12} /> Cloud Saved
        </span>
      );
    }
    if (syncStatus === 'offline' || syncStatus === 'error') {
      return (
        <span className="sync-pill sync-pill-amber" title="Using local cache while offline">
          <CloudOff size={12} /> Cached
        </span>
      );
    }
    return (
      <span className="sync-pill sync-pill-indigo" title="Local demo browser storage">
        <CheckCircle2 size={12} /> Local Mode
      </span>
    );
  };

  const navItems: {
    id: ActiveTab;
    label: string;
    shortLabel: string;
    icon: typeof LayoutDashboard;
  }[] = [
    { id: 'overview', label: 'Overview', shortLabel: 'Home', icon: LayoutDashboard },
    { id: 'life', label: 'Life Guidance', shortLabel: 'Life', icon: Heart },
    { id: 'career', label: 'Career Guidance', shortLabel: 'Career', icon: Briefcase },
    { id: 'support', label: 'AI Support Call', shortLabel: 'AI Call', icon: PhoneCall },
    { id: 'security', label: 'Security', shortLabel: 'Security', icon: ShieldCheck },
  ];

  return (
    <div className="app-layout animate-enter">
      {/* Top Navigation */}
      <header className="glass-panel top-nav">
        <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
          {account.photoURL ? (
            <img
              src={account.photoURL}
              alt={account.fullName}
              referrerPolicy="no-referrer"
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                objectFit: 'cover',
                border: '1px solid rgba(245, 158, 11, 0.45)',
                flexShrink: 0,
              }}
            />
          ) : (
            <AppLogo size={40} radius={12} />
          )}
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: '1.02rem', lineHeight: 1.15 }}>
              Yukti Marg
            </div>
            <div
              style={{
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                maxWidth: 190,
              }}
            >
              {account.email}
            </div>
          </div>
        </div>

        {/* Desktop Nav Pills */}
        <nav className="nav-links desktop-nav-only" aria-label="Main Sections">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isSupport = item.id === 'support';
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-pill ${isSupport ? 'nav-pill-support' : ''} ${
                  activeTab === item.id ? 'active' : ''
                }`}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon size={15} /> {item.label}
              </button>
            );
          })}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          {renderSyncPill()}
          <button
            type="button"
            className="btn btn-call"
            onClick={() => handleOpenAiCall('career')}
            style={{ padding: '7px 12px', fontSize: '0.8rem', minHeight: 36 }}
            title="Start Live AI Phone Support Call"
          >
            <PhoneCall size={14} />
            <span className="hide-xs">Call AI</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onLockNow}
            style={{ padding: '7px 12px', fontSize: '0.82rem', minHeight: 36 }}
          >
            <Lock size={14} />
            <span className="hide-xs">Lock</span>
          </button>
        </div>
      </header>

      {/* Active Section */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Hero Greeting */}
          <section
            className="glass-panel section-card"
            style={{
              background:
                'radial-gradient(circle at 86% 15%, rgba(20, 184, 166, 0.2), transparent 44%), radial-gradient(circle at 12% 88%, rgba(245, 158, 11, 0.16), transparent 46%), var(--bg-elevated)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 18, flexWrap: 'wrap' }}>
              <div style={{ flex: '1 1 460px' }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                  <span className="badge badge-amber">
                    <Sparkles size={13} /> Student Daily Sanctuary
                  </span>
                  <span className="badge badge-emerald">
                    <span className="live-dot" /> AI Counselor Online
                  </span>
                </div>

                <h1 className="display-title" style={{ fontSize: 'clamp(1.6rem, 3.2vw, 2.35rem)', lineHeight: 1.16 }}>
                  {getGreetingPrefix()},{' '}
                  <span className="gradient-text-hero">{account.fullName}</span>
                </h1>
                <p style={{ color: 'var(--text-secondary)', maxWidth: 650, margin: '10px 0 18px', fontSize: '0.96rem' }}>
                  &ldquo;{insight.quote}&rdquo; —{' '}
                  <span style={{ color: 'var(--text-muted)' }}>{insight.author}</span>
                </p>

                <div className="alert alert-info" style={{ maxWidth: 720, marginBottom: 18 }}>
                  <Sparkles size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Today&apos;s Student Step:</strong> {insight.actionPrompt}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-call"
                    onClick={() => handleOpenAiCall('career')}
                  >
                    <PhoneCall size={16} /> Call Asha AI Support
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setActiveTab('life')}
                  >
                    <BookOpen size={16} /> Open Journal &amp; Wheel
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setActiveTab('career')}
                  >
                    <Target size={16} /> Career Milestones
                  </button>
                </div>
              </div>

              {/* Compact Quick Status Card */}
              <div
                className="glass-card"
                style={{
                  padding: 18,
                  flex: '0 1 280px',
                  minWidth: 240,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
                  TODAY&apos;S COMPASS SNAPSHOT
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 5 }}>
                    <span>Life Wellness</span>
                    <strong style={{ color: '#5eead4' }}>{lifeAvg}/10</strong>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${Math.round((lifeAvgNum / 10) * 100)}%` }} />
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 5 }}>
                    <span>Career Roadmap</span>
                    <strong style={{ color: '#fcd34d' }}>{milestonePct}%</strong>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${milestonePct}%` }} />
                  </div>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', borderTop: '1px solid var(--border-subtle)', paddingTop: 10 }}>
                  Focus Pillar: <strong style={{ color: '#fbbf24' }}>{LIFE_WHEEL_META[lowestLifeKey].label}</strong>
                </div>
              </div>
            </div>
          </section>

          {/* Featured AI Phone Call Support Strip */}
          <section
            className="glass-panel section-card interactive-card"
            style={{
              padding: '18px 22px',
              background:
                'linear-gradient(135deg, rgba(16, 185, 129, 0.14) 0%, rgba(15, 23, 42, 0.85) 100%)',
              borderColor: 'rgba(52, 211, 153, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span
                className="icon-tile"
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 14,
                  background: 'rgba(16, 185, 129, 0.2)',
                  border: '1px solid rgba(52, 211, 153, 0.45)',
                  color: '#6ee7b7',
                }}
              >
                <Headphones size={22} />
              </span>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: '1.02rem' }}>Need Live Guidance? Call Yukti Marg AI Support</strong>
                  <span className="badge badge-emerald" style={{ fontSize: '0.72rem' }}>
                    <span className="live-dot" /> Instant Voice
                  </span>
                </div>
                <p style={{ margin: '3px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  Talk to Asha about career choices, exam stress, study routines, or App Lock help in English, Telugu-Mix, or Hindi-Mix.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-call"
                onClick={() => handleOpenAiCall('wellness')}
              >
                <PhoneCall size={15} /> Start AI Call
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setActiveTab('support')}
              >
                Support Hub <ArrowRight size={15} />
              </button>
            </div>
          </section>

          {/* Summary Cards */}
          <div className="grid-3">
            <article className="glass-panel interactive-card" style={{ padding: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-teal">Life Balance</span>
                <Heart size={18} color="var(--accent-teal)" />
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 700, margin: '12px 0 4px', color: '#5eead4' }}>
                {lifeAvg} <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>/ 10</span>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: '0 0 16px' }}>
                {guidanceData.reflections.length} private reflection(s) saved. Boost{' '}
                <strong style={{ color: 'var(--text-secondary)' }}>
                  {LIFE_WHEEL_META[lowestLifeKey].label}
                </strong>{' '}
                next.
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

            <article className="glass-panel interactive-card" style={{ padding: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-indigo">Career Track</span>
                <Briefcase size={18} color="var(--accent-indigo)" />
              </div>
              <div style={{ fontSize: '1.18rem', fontWeight: 700, margin: '12px 0 4px' }}>
                {CAREER_DOMAIN_LABELS[guidanceData.careerDomain]}
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: '0 0 16px' }}>
                {CAREER_STAGE_LABELS[guidanceData.careerStage].label} · {doneMilestones}/
                {guidanceData.milestones.length} milestones completed
                {nextPendingMilestone ? ` · Next: ${nextPendingMilestone.title}` : ''}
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

            <article className="glass-panel interactive-card" style={{ padding: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-amber">Weekly Study Anchor</span>
                <Clock size={18} color="var(--accent-amber)" />
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, margin: '12px 0 4px' }}>
                {guidanceData.studyHabits.dailyFocusMinutes} mins/day ·{' '}
                {guidanceData.studyHabits.targetHoursPerWeek} hrs/wk
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: '0 0 16px' }}>
                {guidanceData.studyHabits.currentFocusGoal ||
                  'Set your current study goal inside Life Guidance.'}
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setActiveTab('security')}
                style={{ width: '100%' }}
              >
                Account &amp; Lock Settings <ArrowRight size={15} />
              </button>
            </article>
          </div>
        </div>
      )}

      {activeTab === 'life' && (
        <LifeGuidanceView
          data={guidanceData}
          onUpdateProfileFields={handleUpdateProfileFields}
          onAddReflection={handleAddReflection}
          onDeleteReflection={handleDeleteReflection}
        />
      )}

      {activeTab === 'career' && (
        <CareerGuidanceView
          data={guidanceData}
          onUpdateProfileFields={handleUpdateProfileFields}
          onAddMilestone={handleAddMilestone}
          onToggleMilestone={handleToggleMilestone}
          onDeleteMilestone={handleDeleteMilestone}
        />
      )}

      {activeTab === 'support' && (
        <ContactSupportView
          callLogs={callLogs}
          onStartAiCall={handleOpenAiCall}
        />
      )}

      {activeTab === 'security' && (
        <SecuritySettingsView
          account={account}
          syncStatus={syncStatus}
          onAccountUpdated={onAccountUpdated}
          onLockNow={onLockNow}
          onReplayWelcome={onReplayWelcome}
          onSignOut={onSignOut}
        />
      )}

      {/* Floating Quick AI Phone Call Trigger (Desktop) */}
      {activeTab !== 'support' && (
        <button
          type="button"
          className="floating-call-fab"
          onClick={() => handleOpenAiCall('career')}
          aria-label="Open AI Phone Call Support"
        >
          <span className="live-dot" />
          <PhoneCall size={17} color="#34d399" />
          <span>AI Support Call</span>
        </button>
      )}

      {/* Mobile Sticky Bottom Navigation */}
      <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isSupport = item.id === 'support';
          return (
            <button
              key={item.id}
              type="button"
              className={`mobile-nav-btn ${isSupport ? 'is-support' : ''} ${
                isActive ? 'active' : ''
              }`}
              onClick={() => setActiveTab(item.id)}
            >
              <Icon size={18} />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* AI Phone Call Studio Modal */}
      <AiPhoneCallModal
        isOpen={aiCallOpen}
        onClose={() => setAiCallOpen(false)}
        initialTopic={aiCallTopic}
        account={account}
        guidanceData={guidanceData}
        onCallLogged={handleCallLogged}
        onSaveReflection={handleAddReflection}
      />
    </div>
  );
}
