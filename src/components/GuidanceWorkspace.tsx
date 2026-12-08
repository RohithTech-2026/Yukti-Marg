import {
  Activity,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Cloud,
  CloudOff,
  FileText,
  Heart,
  Info,
  LayoutDashboard,
  Library,
  Lock,
  LogOut,
  Menu,
  PhoneCall,
  RefreshCw,
  Settings,
  Sparkles,
  User,
  WifiOff,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  CAREER_DOMAIN_LABELS,
  CAREER_STAGE_LABELS,
  DAILY_INSIGHTS,
  LIFE_WHEEL_META,
} from '../data/guidanceContent';
import { getTailoredResources, type LearningResource } from '../data/learningResources';
import { buildTailoredGuidance } from '../data/onboardingQuestions';
import { useI18n } from '../i18n';
import type {
  ActiveTab,
  ActivityEvent,
  AppLanguage,
  CareerMilestone,
  LifeWheelScores,
  ReflectionEntry,
  ResourceProgressState,
  SupportCallLog,
  SupportTopic,
  SyncStatus,
  UserAccount,
  UserGuidanceData,
  VoicePreference,
} from '../types/app';
import { getSupportCallLogs, saveSupportCallLog } from '../utils/aiSupportEngine';
import { isFirebaseConfigured } from '../utils/firebase';
import {
  addCloudActivityEvent,
  addCloudMilestone,
  addCloudReflection,
  clearCloudActivityEvents,
  deleteCloudMilestone,
  deleteCloudReflection,
  saveCloudProfileGuidance,
  subscribeCloudGuidance,
  toggleCloudMilestone,
} from '../utils/firestoreService';
import { getUserGuidanceData, saveUserGuidanceData } from '../utils/storage';
import { AboutView } from './AboutView';
import { AiPhoneCallModal } from './AiPhoneCallModal';
import { AiSupportView } from './AiSupportView';
import { AppLogo } from './AppLogo';
import { CareerGuidanceView } from './CareerGuidanceView';
import { LanguageSelector } from './LanguageSelector';
import { LifeGuidanceView } from './LifeGuidanceView';
import type { MotionPosterId } from './MotionPosterBackdrop';
import { PrivacyPolicyModal } from './PrivacyPolicyModal';
import { ResourcesView } from './ResourcesView';
import { SecuritySettingsView } from './SecuritySettingsView';
import { SourceActivityView } from './SourceActivityView';

interface GuidanceWorkspaceProps {
  account: UserAccount;
  initialGuidance: UserGuidanceData | null;
  onAccountUpdated: (account: UserAccount) => void;
  onLockNow: () => void;
  onReplayWelcome: () => void;
  onEditQuestionnaire: () => void;
  onSyncLanguage: (lang: AppLanguage) => void;
  onTabChange?: (tab: ActiveTab) => void;
  posterPreference: 'auto' | MotionPosterId;
  posterMotionPaused: boolean;
  onChangePosterPreference: (pref: 'auto' | MotionPosterId) => void;
  onTogglePosterMotion: (paused: boolean) => void;
  onSignOut: () => void;
}

function getGreetingKey(): 'dashboard.greetingMorning' | 'dashboard.greetingAfternoon' | 'dashboard.greetingEvening' {
  const hr = new Date().getHours();
  if (hr < 12) return 'dashboard.greetingMorning';
  if (hr < 17) return 'dashboard.greetingAfternoon';
  return 'dashboard.greetingEvening';
}

export function GuidanceWorkspace({
  account,
  initialGuidance,
  onAccountUpdated,
  onLockNow,
  onReplayWelcome,
  onEditQuestionnaire,
  onSyncLanguage,
  onTabChange,
  posterPreference,
  posterMotionPaused,
  onChangePosterPreference,
  onTogglePosterMotion,
  onSignOut,
}: GuidanceWorkspaceProps) {
  const { language, t } = useI18n();
  const isGuest = Boolean(account.isGuest || account.provider === 'guest');
  const isCloudAccount =
    !isGuest && account.provider !== 'local-demo' && isFirebaseConfigured;
  const cacheKey = isCloudAccount ? account.uid : account.email;

  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [guidanceData, setGuidanceData] = useState<UserGuidanceData>(() => {
    const base = initialGuidance ?? getUserGuidanceData(cacheKey, isGuest);
    saveUserGuidanceData(cacheKey, base, isGuest);
    return base;
  });
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() =>
    isCloudAccount ? 'synced' : 'local-only'
  );
  const [callLogs, setCallLogs] = useState<SupportCallLog[]>(() =>
    getSupportCallLogs(cacheKey)
  );
  const [aiCallOpen, setAiCallOpen] = useState(false);
  const [aiCallTopic, setAiCallTopic] = useState<SupportTopic>('career');
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const [insightIndex] = useState(() => new Date().getDate() % DAILY_INSIGHTS.length);
  const profileWriteTimer = useRef<number | null>(null);
  const accountRef = useRef(account);

  useEffect(() => {
    accountRef.current = account;
  }, [account]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (!isCloudAccount) {
      return;
    }

    const unsubscribe = subscribeCloudGuidance(account.uid, {
      onProfileChange: (patch, appLockHash) => {
        setGuidanceData((prev) => {
          const next: UserGuidanceData = {
            ...prev,
            ...patch,
          };
          saveUserGuidanceData(cacheKey, next, isGuest);
          return next;
        });
        if (patch.language && patch.language !== language) {
          onSyncLanguage(patch.language);
        }
        if (appLockHash && !accountRef.current.appLockHash) {
          onAccountUpdated({ ...accountRef.current, appLockHash });
        }
        setSyncStatus('synced');
      },
      onReflectionsChange: (reflections) => {
        setGuidanceData((prev) => {
          const next = { ...prev, reflections };
          saveUserGuidanceData(cacheKey, next, isGuest);
          return next;
        });
        setSyncStatus('synced');
      },
      onMilestonesChange: (milestones) => {
        setGuidanceData((prev) => {
          const next = { ...prev, milestones };
          saveUserGuidanceData(cacheKey, next, isGuest);
          return next;
        });
        setSyncStatus('synced');
      },
      onActivityChange: (activityEvents) => {
        setGuidanceData((prev) => {
          const next = { ...prev, activityEvents };
          saveUserGuidanceData(cacheKey, next, isGuest);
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
  }, [account.uid, cacheKey, isCloudAccount, isGuest, language, onAccountUpdated, onSyncLanguage]);

  const handleUpdateProfileFields = (
    patch: Partial<
      Pick<
        UserGuidanceData,
        | 'lifeWheel'
        | 'careerStage'
        | 'careerDomain'
        | 'studyHabits'
        | 'language'
        | 'voicePreference'
        | 'shareContextWithAi'
        | 'resourceProgress'
      >
    >
  ) => {
    setGuidanceData((prev) => {
      const next: UserGuidanceData = {
        ...prev,
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      saveUserGuidanceData(cacheKey, next, isGuest);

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
              language: next.language ?? language,
              voicePreference: next.voicePreference,
              shareContextWithAi: next.shareContextWithAi,
              resourceProgress: next.resourceProgress,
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

  const appendActivityEvent = async (
    kind: ActivityEvent['kind'],
    title: string,
    targetId: string
  ) => {
    const newEvt: ActivityEvent = {
      id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      kind,
      title: title.slice(0, 200),
      targetId: targetId.slice(0, 120),
      createdAt: new Date().toISOString(),
    };
    setGuidanceData((prev) => {
      const next: UserGuidanceData = {
        ...prev,
        activityEvents: [newEvt, ...(prev.activityEvents ?? [])].slice(0, 50),
      };
      saveUserGuidanceData(cacheKey, next, isGuest);
      return next;
    });

    if (isCloudAccount) {
      try {
        await addCloudActivityEvent(account.uid, newEvt);
      } catch {
        // Non-fatal if offline
      }
    }
  };

  const handleOpenResource = (res: LearningResource) => {
    const prevProgress = guidanceData.resourceProgress ?? {
      openedIds: [],
      completedIds: [],
      updatedAt: new Date().toISOString(),
    };
    const nextOpened = prevProgress.openedIds.includes(res.id)
      ? prevProgress.openedIds
      : [res.id, ...prevProgress.openedIds].slice(0, 100);

    handleUpdateProfileFields({
      resourceProgress: {
        ...prevProgress,
        openedIds: nextOpened,
        updatedAt: new Date().toISOString(),
      },
    });
    void appendActivityEvent('resource_opened', res.title, res.id);
  };

  const handleToggleResourceComplete = (res: LearningResource) => {
    const prevProgress = guidanceData.resourceProgress ?? {
      openedIds: [],
      completedIds: [],
      updatedAt: new Date().toISOString(),
    };
    const currentlyDone = prevProgress.completedIds.includes(res.id);
    const nextCompleted = currentlyDone
      ? prevProgress.completedIds.filter((id) => id !== res.id)
      : [res.id, ...prevProgress.completedIds].slice(0, 100);

    handleUpdateProfileFields({
      resourceProgress: {
        ...prevProgress,
        completedIds: nextCompleted,
        updatedAt: new Date().toISOString(),
      },
    });
    void appendActivityEvent(
      currentlyDone ? 'resource_uncompleted' : 'resource_completed',
      res.title,
      res.id
    );
  };

  const handleResetSourceActivity = async () => {
    const emptyProgress: ResourceProgressState = {
      openedIds: [],
      completedIds: [],
      updatedAt: new Date().toISOString(),
    };
    setGuidanceData((prev) => {
      const next: UserGuidanceData = {
        ...prev,
        resourceProgress: emptyProgress,
        activityEvents: [],
        updatedAt: new Date().toISOString(),
      };
      saveUserGuidanceData(cacheKey, next, isGuest);
      return next;
    });

    if (isCloudAccount) {
      setSyncStatus('syncing');
      try {
        await clearCloudActivityEvents(account.uid, emptyProgress);
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    }
  };

  const handleAddReflection = async (entry: ReflectionEntry) => {
    setGuidanceData((prev) => {
      const next = { ...prev, reflections: [entry, ...prev.reflections] };
      saveUserGuidanceData(cacheKey, next, isGuest);
      return next;
    });
    void appendActivityEvent('reflection_added', entry.title, entry.id);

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
      saveUserGuidanceData(cacheKey, next, isGuest);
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
      saveUserGuidanceData(cacheKey, next, isGuest);
      return next;
    });
    void appendActivityEvent('milestone_added', milestone.title, milestone.id);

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
    const msTitle = guidanceData.milestones.find((m) => m.id === id)?.title ?? 'Milestone';
    setGuidanceData((prev) => {
      const next = {
        ...prev,
        milestones: prev.milestones.map((ms) =>
          ms.id === id ? { ...ms, completed: nextCompleted } : ms
        ),
      };
      saveUserGuidanceData(cacheKey, next, isGuest);
      return next;
    });
    if (nextCompleted) {
      void appendActivityEvent('milestone_completed', msTitle, id);
    }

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
      saveUserGuidanceData(cacheKey, next, isGuest);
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
    void appendActivityEvent('ai_session', `AI Voice Call (${log.topic})`, log.id);
  };

  const handleUpdateVoicePreference = (pref: VoicePreference) => {
    handleUpdateProfileFields({ voicePreference: pref });
  };

  const handleToggleShareContext = (share: boolean) => {
    handleUpdateProfileFields({ shareContextWithAi: share });
  };

  const lifeKeys = Object.keys(guidanceData.lifeWheel) as (keyof LifeWheelScores)[];
  const lifeValues = Object.values(guidanceData.lifeWheel);
  const lifeAvg = (lifeValues.reduce((a, b) => a + b, 0) / lifeValues.length).toFixed(1);
  const lowestLifeKey = lifeKeys.reduce(
    (low, k) => (guidanceData.lifeWheel[k] < guidanceData.lifeWheel[low] ? k : low),
    lifeKeys[0]
  );

  const doneMilestones = guidanceData.milestones.filter((m) => m.completed).length;
  const insight = DAILY_INSIGHTS[insightIndex];
  const tailored = guidanceData.onboarding?.confirmed
    ? buildTailoredGuidance(guidanceData.onboarding.answers, language)
    : null;
  const topResources = getTailoredResources({
    domain: guidanceData.careerDomain,
    language,
    guidanceFocus: guidanceData.onboarding?.answers?.q9_focus,
  }).slice(0, 3);

  const openedResourcesCount = guidanceData.resourceProgress?.openedIds.length ?? 0;
  const completedResourcesCount = guidanceData.resourceProgress?.completedIds.length ?? 0;

  const authModeLabel =
    account.provider === 'google'
      ? t('dashboard.authModeGoogle')
      : account.provider === 'email'
      ? t('dashboard.authModeEmail')
      : account.provider === 'guest'
      ? t('dashboard.authModeGuest')
      : t('dashboard.authModeDemo');

  const renderSyncPill = () => {
    if (!isOnline) {
      return (
        <span className="sync-pill sync-pill-amber">
          <WifiOff size={12} /> Offline
        </span>
      );
    }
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
      <span className="sync-pill sync-pill-indigo">
        <CheckCircle2 size={12} /> {isGuest ? 'Guest' : 'Local'}
      </span>
    );
  };

  const navItems: {
    id: ActiveTab;
    label: string;
    shortLabel: string;
    icon: typeof LayoutDashboard;
  }[] = [
    { id: 'overview', label: t('nav.overview'), shortLabel: t('nav.shortOverview'), icon: LayoutDashboard },
    { id: 'life', label: t('nav.life'), shortLabel: t('nav.shortLife'), icon: Heart },
    { id: 'career', label: t('nav.career'), shortLabel: t('nav.shortCareer'), icon: Briefcase },
    { id: 'resources', label: t('nav.resources'), shortLabel: t('nav.shortResources'), icon: Library },
    { id: 'activity', label: t('nav.activity'), shortLabel: t('nav.shortActivity'), icon: Activity },
    { id: 'support', label: t('nav.support'), shortLabel: t('nav.shortSupport'), icon: PhoneCall },
    { id: 'settings', label: t('nav.settings'), shortLabel: t('nav.shortSettings'), icon: Settings },
    { id: 'about', label: t('nav.about'), shortLabel: t('nav.shortAbout'), icon: Info },
  ];

  const primaryMobileTabs = navItems.slice(0, 4);

  const selectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    onTabChange?.(tab);
    setMobileMenuOpen(false);
  };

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
              {t('common.appName')}
            </div>
            <div
              style={{
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                maxWidth: 180,
              }}
            >
              {account.fullName}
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
                onClick={() => selectTab(item.id)}
              >
                <Icon size={14} /> {item.label}
              </button>
            );
          })}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          {renderSyncPill()}
          <LanguageSelector compact id="header-language-select" />
          {!isGuest && (
            <button
              type="button"
              className="btn btn-secondary hide-xs"
              onClick={onLockNow}
              style={{ padding: '7px 11px', fontSize: '0.8rem', minHeight: 34 }}
              title={t('common.lockNow')}
            >
              <Lock size={14} />
            </button>
          )}
        </div>
      </header>

      {/* Offline Banner */}
      {!isOnline && (
        <div className="alert alert-info" role="status" style={{ marginBottom: 16 }}>
          <WifiOff size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{t('common.offlineNotice')}</span>
        </div>
      )}

      {/* Home / Dashboard */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Hero Greeting + Profile & Quick Links */}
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
                    <Sparkles size={13} /> {t('dashboard.sanctuaryBadge')}
                  </span>
                  <span className="badge badge-emerald">
                    <span className="live-dot" /> {t('dashboard.aiOnlineBadge')}
                  </span>
                </div>

                <h1 className="display-title" style={{ fontSize: 'clamp(1.6rem, 3.2vw, 2.3rem)', lineHeight: 1.16 }}>
                  {t(getGreetingKey())},{' '}
                  <span className="gradient-text-hero">{account.fullName}</span>
                </h1>
                <p style={{ color: 'var(--text-secondary)', maxWidth: 650, margin: '10px 0 16px', fontSize: '0.95rem' }}>
                  &ldquo;{insight.quote}&rdquo;
                </p>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => selectTab('life')}
                  >
                    <Heart size={16} /> {t('dashboard.openLifeBtn')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-teal"
                    onClick={() => selectTab('career')}
                  >
                    <Briefcase size={16} /> {t('dashboard.openCareerBtn')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => selectTab('resources')}
                  >
                    <Library size={16} /> {t('dashboard.openResourcesBtn')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-call"
                    onClick={() => selectTab('support')}
                  >
                    <PhoneCall size={16} /> {t('dashboard.openSupportBtn')}
                  </button>
                </div>
              </div>

              {/* Profile & Quick Links Card */}
              <div
                className="glass-card"
                style={{
                  padding: 16,
                  flex: '0 1 300px',
                  minWidth: 250,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="icon-tile" style={{ background: 'var(--accent-indigo-soft)', color: '#c7d2fe' }}>
                    <User size={18} />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {account.fullName}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {isGuest ? authModeLabel : account.email}
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  {t('dashboard.profileCardTitle')} · <strong style={{ color: '#5eead4' }}>{authModeLabel}</strong>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  <button type="button" className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: '0.76rem' }} onClick={() => selectTab('settings')}>
                    <User size={13} /> {t('dashboard.linkProfile')}
                  </button>
                  <button type="button" className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: '0.76rem' }} onClick={onEditQuestionnaire}>
                    <ClipboardCheck size={13} /> {t('dashboard.linkQuestionnaire')}
                  </button>
                  <button type="button" className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: '0.76rem' }} onClick={() => selectTab('settings')}>
                    <Settings size={13} /> {t('dashboard.linkSettings')}
                  </button>
                  <button type="button" className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: '0.76rem' }} onClick={() => setPrivacyOpen(true)}>
                    <FileText size={13} /> {t('dashboard.linkPrivacy')}
                  </button>
                  <button type="button" className="btn btn-danger-outline" style={{ padding: '5px 10px', fontSize: '0.76rem' }} onClick={onSignOut}>
                    <LogOut size={13} /> {t('dashboard.linkSignOut')}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Prominent Life Guidance & Career Guidance Sections */}
          <div className="grid-2">
            <article className="glass-panel section-card interactive-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-teal">
                  <Heart size={13} /> {t('dashboard.lifeSectionTitle')}
                </span>
                <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#5eead4' }}>
                  {lifeAvg}/10
                </span>
              </div>

              <h2 style={{ margin: 0, fontSize: '1.2rem' }}>{t('dashboard.lifeSectionTitle')}</h2>

              {tailored ? (
                <div className="glass-card" style={{ padding: 14 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.92rem', color: '#5eead4', marginBottom: 4 }}>
                    {tailored.lifeSuggestions[0].title}
                  </div>
                  <p style={{ margin: '0 0 8px', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {tailored.lifeSuggestions[0].detail}
                  </p>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    <strong style={{ color: 'var(--accent-amber-bright)' }}>{t('common.whyAppears')}:</strong>{' '}
                    {tailored.lifeSuggestions[0].reason}
                  </div>
                </div>
              ) : (
                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  {LIFE_WHEEL_META[lowestLifeKey].label}: {LIFE_WHEEL_META[lowestLifeKey].tipLow}
                </p>
              )}

              <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {t('common.guidanceDisclaimer')}
              </p>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => selectTab('life')}
                style={{ marginTop: 'auto' }}
              >
                {t('dashboard.openLifeBtn')} <ArrowRight size={15} />
              </button>
            </article>

            <article className="glass-panel section-card interactive-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-indigo">
                  <Briefcase size={13} /> {t('dashboard.careerSectionTitle')}
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {CAREER_STAGE_LABELS[guidanceData.careerStage].label}
                </span>
              </div>

              <h2 style={{ margin: 0, fontSize: '1.2rem' }}>
                {CAREER_DOMAIN_LABELS[guidanceData.careerDomain]}
              </h2>

              {tailored ? (
                <div className="glass-card" style={{ padding: 14 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.92rem', color: '#c7d2fe', marginBottom: 4 }}>
                    {tailored.careerSuggestions[0].title}
                  </div>
                  <p style={{ margin: '0 0 8px', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {tailored.careerSuggestions[0].detail}
                  </p>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    <strong style={{ color: 'var(--accent-amber-bright)' }}>{t('common.whyAppears')}:</strong>{' '}
                    {tailored.careerSuggestions[0].reason}
                  </div>
                </div>
              ) : (
                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  {doneMilestones} / {guidanceData.milestones.length} milestones completed.
                </p>
              )}

              <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {t('common.guidanceDisclaimer')}
              </p>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => selectTab('career')}
                style={{ marginTop: 'auto' }}
              >
                {t('dashboard.openCareerBtn')} <ArrowRight size={15} />
              </button>
            </article>
          </div>

          {/* Resources & Source Activity Overview */}
          <div className="grid-2">
            <section className="glass-panel section-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Library size={17} color="#5eead4" /> {t('dashboard.resourcesPreviewTitle')}
                </h2>
                <button type="button" className="btn btn-ghost" style={{ fontSize: '0.8rem' }} onClick={() => selectTab('resources')}>
                  {t('common.next')} <ArrowRight size={14} />
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {topResources.map((res) => (
                  <div key={res.id} className="glass-card" style={{ padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.86rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {res.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{res.provider}</div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ padding: '5px 10px', fontSize: '0.76rem', flexShrink: 0 }}
                      onClick={() => selectTab('resources')}
                    >
                      <BookOpen size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="glass-panel section-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Activity size={17} color="var(--accent-amber-bright)" /> {t('dashboard.activityPreviewTitle')}
                </h2>
                <button type="button" className="btn btn-ghost" style={{ fontSize: '0.8rem' }} onClick={() => selectTab('activity')}>
                  {t('dashboard.openActivityBtn')} <ArrowRight size={14} />
                </button>
              </div>

              {openedResourcesCount === 0 && completedResourcesCount === 0 ? (
                <div className="glass-card" style={{ padding: 16, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  {t('dashboard.noActivityYet')}
                </div>
              ) : (
                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="glass-card" style={{ padding: 12 }}>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{t('activity.openedCountLabel')}</div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--accent-amber-bright)' }}>{openedResourcesCount}</div>
                  </div>
                  <div className="glass-card" style={{ padding: 12 }}>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{t('activity.completedCountLabel')}</div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#5eead4' }}>{completedResourcesCount}</div>
                  </div>
                </div>
              )}
            </section>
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

      {activeTab === 'resources' && (
        <ResourcesView
          data={guidanceData}
          onOpenResource={handleOpenResource}
          onToggleResourceComplete={handleToggleResourceComplete}
        />
      )}

      {activeTab === 'activity' && (
        <SourceActivityView
          data={guidanceData}
          onResetActivity={handleResetSourceActivity}
          onNavigateTab={selectTab}
        />
      )}

      {activeTab === 'support' && (
        <AiSupportView
          account={account}
          guidanceData={guidanceData}
          callLogs={callLogs}
          onStartAiCall={handleOpenAiCall}
          onUpdateVoicePreference={handleUpdateVoicePreference}
          onToggleShareContext={handleToggleShareContext}
          onRecordAiActivity={(title) => void appendActivityEvent('ai_session', title, 'ai')}
        />
      )}

      {activeTab === 'settings' && (
        <SecuritySettingsView
          account={account}
          syncStatus={syncStatus}
          onAccountUpdated={onAccountUpdated}
          onLockNow={onLockNow}
          onReplayWelcome={onReplayWelcome}
          onEditQuestionnaire={onEditQuestionnaire}
          onOpenPrivacy={() => setPrivacyOpen(true)}
          posterPreference={posterPreference}
          posterMotionPaused={posterMotionPaused}
          onChangePosterPreference={onChangePosterPreference}
          onTogglePosterMotion={onTogglePosterMotion}
          onSignOut={onSignOut}
        />
      )}

      {activeTab === 'about' && <AboutView account={account} />}

      {/* Mobile Drawer for full 8-section navigation */}
      {mobileMenuOpen && (
        <div
          className="call-modal-backdrop animate-enter"
          role="dialog"
          aria-modal="true"
          aria-label={t('nav.moreMenu')}
        >
          <div className="call-phone-shell" style={{ maxWidth: 420 }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>{t('nav.moreMenu')}</strong>
              <button type="button" className="btn btn-ghost" onClick={() => setMobileMenuOpen(false)} aria-label={t('common.close')}>
                <X size={18} />
              </button>
            </div>
            <div className="call-stage-body" style={{ gap: 8 }}>
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`btn ${activeTab === item.id ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ justifyContent: 'flex-start' }}
                    onClick={() => selectTab(item.id)}
                  >
                    <Icon size={16} /> {item.label}
                  </button>
                );
              })}
              <button type="button" className="btn btn-secondary" style={{ justifyContent: 'flex-start' }} onClick={() => { setMobileMenuOpen(false); setPrivacyOpen(true); }}>
                <FileText size={16} /> {t('common.privacyPolicy')}
              </button>
              <button type="button" className="btn btn-danger-outline" style={{ justifyContent: 'flex-start' }} onClick={onSignOut}>
                <LogOut size={16} /> {t('common.signOut')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Sticky Bottom Navigation */}
      <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
        {primaryMobileTabs.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`mobile-nav-btn ${isActive ? 'active' : ''}`}
              onClick={() => selectTab(item.id)}
            >
              <Icon size={18} />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
        <button
          type="button"
          className={`mobile-nav-btn ${
            ['activity', 'support', 'settings', 'about'].includes(activeTab) ? 'active' : ''
          }`}
          onClick={() => setMobileMenuOpen(true)}
        >
          <Menu size={18} />
          <span>{t('nav.moreMenu')}</span>
        </button>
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

      <PrivacyPolicyModal isOpen={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </div>
  );
}
