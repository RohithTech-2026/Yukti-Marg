import { getRedirectResult, onAuthStateChanged, signOut } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { AppLockSetupScreen } from './components/AppLockSetupScreen';
import { AppLockVerifyScreen } from './components/AppLockVerifyScreen';
import { GuidanceWorkspace } from './components/GuidanceWorkspace';
import { LoginScreen } from './components/LoginScreen';
import {
  MotionPosterBackdrop,
  resolveMotionPoster,
  type MotionPosterId,
} from './components/MotionPosterBackdrop';
import { OnboardingQuestionnaire } from './components/OnboardingQuestionnaire';
import { PersonalisedWelcomeScreen } from './components/PersonalisedWelcomeScreen';
import { WelcomeScreen } from './components/WelcomeScreen';
import { deriveProfileFromAnswers } from './data/onboardingQuestions';
import { I18nProvider, useI18n } from './i18n';
import type {
  ActiveTab,
  AppLanguage,
  AppStage,
  OnboardingAnswers,
  UserAccount,
  UserGuidanceData,
} from './types/app';
import { firebaseAuth, isFirebaseConfigured } from './utils/firebase';
import {
  loadOrCreateCloudProfile,
  saveCloudProfileGuidance,
} from './utils/firestoreService';
import {
  cacheCloudProfile,
  endGuestSession,
  ensureDemoAccountSeeded,
  findAccountByEmail,
  getActiveGuestAccount,
  getActiveUserEmail,
  getCachedCloudProfile,
  getPreferredLanguage,
  getUserGuidanceData,
  hasSeenWelcome,
  markWelcomeSeen,
  savePreferredLanguage,
  saveUserGuidanceData,
  setActiveUserEmail,
} from './utils/storage';

function resolvePostUnlockStage(guidance: UserGuidanceData | null): AppStage {
  if (!guidance?.onboarding?.confirmed) {
    return 'onboarding';
  }
  if (!guidance.onboarding.welcomeShown) {
    return 'personalised-welcome';
  }
  return 'app';
}

function AppContent({
  appLanguage,
  onLanguageChange,
}: {
  appLanguage: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
}) {
  const { t } = useI18n();
  const [ready, setReady] = useState(false);
  const [stage, setStage] = useState<AppStage>('welcome');
  const [activeAccount, setActiveAccount] = useState<UserAccount | null>(null);
  const [initialGuidance, setInitialGuidance] = useState<UserGuidanceData | null>(null);
  const [isUpdatingQuestionnaire, setIsUpdatingQuestionnaire] = useState(false);
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<ActiveTab>('overview');
  const [posterPreference, setPosterPreference] = useState<'auto' | MotionPosterId>(() => {
    try {
      const saved = localStorage.getItem('yukti_marg_v1_poster_pref');
      return saved ? (saved as 'auto' | MotionPosterId) : 'auto';
    } catch {
      return 'auto';
    }
  });
  const [posterMotionPaused, setPosterMotionPaused] = useState<boolean>(() => {
    try {
      return localStorage.getItem('yukti_marg_v1_poster_paused') === 'true';
    } catch {
      return false;
    }
  });

  const activePosterId =
    posterPreference === 'auto'
      ? resolveMotionPoster(stage, activeWorkspaceTab)
      : posterPreference;

  const handleChangePosterPreference = useCallback((pref: 'auto' | MotionPosterId) => {
    setPosterPreference(pref);
    try {
      localStorage.setItem('yukti_marg_v1_poster_pref', pref);
    } catch {
      // Ignore
    }
  }, []);

  const handleTogglePosterMotion = useCallback((paused: boolean) => {
    setPosterMotionPaused(paused);
    try {
      localStorage.setItem('yukti_marg_v1_poster_paused', String(paused));
    } catch {
      // Ignore
    }
  }, []);

  const getCacheKey = useCallback((account: UserAccount) => {
    const isGuest = Boolean(account.isGuest || account.provider === 'guest');
    const isCloud = !isGuest && account.provider !== 'local-demo' && isFirebaseConfigured;
    return {
      isGuest,
      isCloud,
      cacheKey: isCloud ? account.uid : account.email,
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function bootstrapLocalOrGuest() {
      await ensureDemoAccountSeeded();
      if (cancelled) return;

      if (!hasSeenWelcome()) {
        setStage('welcome');
        setReady(true);
        return;
      }

      const guestAccount = getActiveGuestAccount();
      if (guestAccount) {
        const guestGuidance = getUserGuidanceData(guestAccount.email, true);
        setActiveAccount(guestAccount);
        setInitialGuidance(guestGuidance);
        setStage(resolvePostUnlockStage(guestGuidance));
        setReady(true);
        return;
      }

      const activeEmail = getActiveUserEmail();
      const account = activeEmail ? findAccountByEmail(activeEmail) : undefined;

      if (!account) {
        setActiveUserEmail(null);
        setActiveAccount(null);
        setStage('login');
      } else {
        const localGuidance = getUserGuidanceData(account.email, false);
        setActiveAccount(account);
        setInitialGuidance(localGuidance);
        if (localGuidance.language && localGuidance.language !== appLanguage) {
          onLanguageChange(localGuidance.language);
        }
        if (!account.appLockHash) {
          setStage('setup-lock');
        } else {
          setStage('verify-lock');
        }
      }

      setReady(true);
    }

    if (!isFirebaseConfigured || !firebaseAuth) {
      void bootstrapLocalOrGuest();
      return () => {
        cancelled = true;
      };
    }

    getRedirectResult(firebaseAuth).catch(() => {
      // Handled by auth state listener or LoginScreen
    });

    const unsubscribe = onAuthStateChanged(firebaseAuth, async (firebaseUser) => {
      if (cancelled) return;

      if (!firebaseUser) {
        const guestAccount = getActiveGuestAccount();
        if (guestAccount) {
          const guestGuidance = getUserGuidanceData(guestAccount.email, true);
          setActiveAccount(guestAccount);
          setInitialGuidance(guestGuidance);
          setStage(resolvePostUnlockStage(guestGuidance));
          setReady(true);
          return;
        }

        setActiveAccount(null);
        setInitialGuidance(null);
        setStage(hasSeenWelcome() ? 'login' : 'welcome');
        setReady(true);
        return;
      }

      try {
        const { account, guidance } = await loadOrCreateCloudProfile(firebaseUser);
        if (cancelled) return;
        cacheCloudProfile(account);
        setActiveAccount(account);
        setInitialGuidance(guidance);
        if (guidance.language && guidance.language !== appLanguage) {
          onLanguageChange(guidance.language);
        }

        if (!hasSeenWelcome()) {
          setStage('welcome');
        } else if (!account.appLockHash) {
          setStage('setup-lock');
        } else {
          setStage((prev) => (prev === 'app' ? 'app' : 'verify-lock'));
        }
      } catch {
        const cached = getCachedCloudProfile(firebaseUser.uid);
        if (cancelled) return;
        if (cached) {
          const cachedGuidance = getUserGuidanceData(cached.uid, false);
          setActiveAccount(cached);
          setInitialGuidance(cachedGuidance);
          if (!hasSeenWelcome()) {
            setStage('welcome');
          } else {
            setStage(cached.appLockHash ? 'verify-lock' : 'setup-lock');
          }
        } else {
          setStage('login');
        }
      } finally {
        if (!cancelled) {
          setReady(true);
        }
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [appLanguage, onLanguageChange]);

  const handleWelcomeComplete = useCallback(() => {
    markWelcomeSeen(true);
    if (!activeAccount) {
      setStage('login');
      return;
    }
    if (activeAccount.isGuest || activeAccount.provider === 'guest') {
      const g = initialGuidance ?? getUserGuidanceData(activeAccount.email, true);
      setStage(resolvePostUnlockStage(g));
      return;
    }
    setStage(activeAccount.appLockHash ? 'verify-lock' : 'setup-lock');
  }, [activeAccount, initialGuidance]);

  const handleLoginSuccess = useCallback(
    (account: UserAccount) => {
      setActiveAccount(account);
      const { isGuest, cacheKey } = getCacheKey(account);
      const loadedGuidance = getUserGuidanceData(cacheKey, isGuest);
      setInitialGuidance(loadedGuidance);
      if (!isGuest && loadedGuidance.language) {
        onLanguageChange(loadedGuidance.language);
      }
      if (isGuest) {
        setStage(resolvePostUnlockStage(loadedGuidance));
      } else if (!account.appLockHash) {
        setStage('setup-lock');
      } else {
        setStage('verify-lock');
      }
    },
    [getCacheKey, onLanguageChange]
  );

  const handleAppLockCreated = useCallback(
    (updatedAccount: UserAccount) => {
      setActiveAccount(updatedAccount);
      const { isGuest, cacheKey } = getCacheKey(updatedAccount);
      const g = initialGuidance ?? getUserGuidanceData(cacheKey, isGuest);
      setInitialGuidance(g);
      setStage(resolvePostUnlockStage(g));
    },
    [getCacheKey, initialGuidance]
  );

  const handleUnlockSuccess = useCallback(() => {
    if (!activeAccount) {
      setStage('login');
      return;
    }
    const { isGuest, cacheKey } = getCacheKey(activeAccount);
    const g = initialGuidance ?? getUserGuidanceData(cacheKey, isGuest);
    setInitialGuidance(g);
    setStage(resolvePostUnlockStage(g));
  }, [activeAccount, getCacheKey, initialGuidance]);

  const handleSaveDraftAnswers = useCallback(
    (answers: OnboardingAnswers) => {
      if (!activeAccount) return;
      const { isGuest, cacheKey } = getCacheKey(activeAccount);
      const current = initialGuidance ?? getUserGuidanceData(cacheKey, isGuest);
      const now = new Date().toISOString();
      const updated: UserGuidanceData = {
        ...current,
        onboarding: {
          answers,
          confirmed: Boolean(current.onboarding?.confirmed),
          confirmedAt: current.onboarding?.confirmedAt ?? null,
          welcomeShown: Boolean(current.onboarding?.welcomeShown),
          updatedAt: now,
        },
        updatedAt: now,
      };
      saveUserGuidanceData(cacheKey, updated, isGuest);
      setInitialGuidance(updated);
    },
    [activeAccount, getCacheKey, initialGuidance]
  );

  const handleConfirmOnboarding = useCallback(
    async (answers: OnboardingAnswers) => {
      if (!activeAccount) return;
      const { isGuest, isCloud, cacheKey } = getCacheKey(activeAccount);
      const current = initialGuidance ?? getUserGuidanceData(cacheKey, isGuest);
      const derived = deriveProfileFromAnswers(answers);
      const now = new Date().toISOString();

      const updated: UserGuidanceData = {
        ...current,
        careerStage: derived.careerStage,
        careerDomain: derived.careerDomain,
        studyHabits: {
          ...current.studyHabits,
          dailyFocusMinutes: derived.dailyFocusMinutes,
          targetHoursPerWeek: derived.targetHoursPerWeek,
        },
        language: appLanguage,
        onboarding: {
          answers,
          confirmed: true,
          confirmedAt: now,
          welcomeShown: isUpdatingQuestionnaire ? true : false,
          updatedAt: now,
        },
        updatedAt: now,
      };

      saveUserGuidanceData(cacheKey, updated, isGuest);
      setInitialGuidance(updated);

      if (isCloud) {
        await saveCloudProfileGuidance(activeAccount.uid, {
          careerStage: updated.careerStage,
          careerDomain: updated.careerDomain,
          studyHabits: updated.studyHabits,
          language: updated.language,
          onboarding: updated.onboarding,
        }).catch(() => {});
      }

      if (isUpdatingQuestionnaire) {
        setIsUpdatingQuestionnaire(false);
        setStage('app');
      } else {
        setStage('personalised-welcome');
      }
    },
    [activeAccount, appLanguage, getCacheKey, initialGuidance, isUpdatingQuestionnaire]
  );

  const handlePersonalisedWelcomeComplete = useCallback(async () => {
    if (!activeAccount) return;
    const { isGuest, isCloud, cacheKey } = getCacheKey(activeAccount);
    const current = initialGuidance ?? getUserGuidanceData(cacheKey, isGuest);
    const now = new Date().toISOString();
    const updated: UserGuidanceData = {
      ...current,
      onboarding: {
        answers: current.onboarding?.answers ?? {},
        confirmed: true,
        confirmedAt: current.onboarding?.confirmedAt ?? now,
        welcomeShown: true,
        updatedAt: now,
      },
      updatedAt: now,
    };
    saveUserGuidanceData(cacheKey, updated, isGuest);
    setInitialGuidance(updated);

    if (isCloud) {
      await saveCloudProfileGuidance(activeAccount.uid, {
        onboarding: updated.onboarding,
      }).catch(() => {});
    }
    setStage('app');
  }, [activeAccount, getCacheKey, initialGuidance]);

  const handleEditQuestionnaire = useCallback(() => {
    setIsUpdatingQuestionnaire(true);
    setStage('onboarding');
  }, []);

  const handleLanguageSync = useCallback(
    (nextLang: AppLanguage) => {
      onLanguageChange(nextLang);
      if (!activeAccount) return;
      const { isGuest, isCloud, cacheKey } = getCacheKey(activeAccount);
      const current = initialGuidance ?? getUserGuidanceData(cacheKey, isGuest);
      const updated: UserGuidanceData = {
        ...current,
        language: nextLang,
        updatedAt: new Date().toISOString(),
      };
      saveUserGuidanceData(cacheKey, updated, isGuest);
      setInitialGuidance(updated);
      if (isCloud) {
        void saveCloudProfileGuidance(activeAccount.uid, { language: nextLang }).catch(() => {});
      }
    },
    [activeAccount, getCacheKey, initialGuidance, onLanguageChange]
  );

  const handleLockNow = useCallback(() => {
    setStage('verify-lock');
  }, []);

  const handleReplayWelcome = useCallback(() => {
    setStage('welcome');
  }, []);

  const handleSignOut = useCallback(async () => {
    setActiveUserEmail(null);
    endGuestSession();
    if (isFirebaseConfigured && firebaseAuth) {
      await signOut(firebaseAuth).catch(() => {});
    }
    setActiveAccount(null);
    setInitialGuidance(null);
    setIsUpdatingQuestionnaire(false);
    setStage('login');
  }, []);

  if (!ready) {
    return (
      <div className="ambient-shell">
        <MotionPosterBackdrop posterId={activePosterId} paused={posterMotionPaused} />
        <div className="center-stage">
          <div className="glass-panel" style={{ padding: '24px 32px', color: 'var(--text-secondary)' }}>
            {t('common.loading')}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ambient-shell">
      <MotionPosterBackdrop posterId={activePosterId} paused={posterMotionPaused} />

      {stage === 'welcome' && <WelcomeScreen onComplete={handleWelcomeComplete} />}

      {stage === 'login' && (
        <LoginScreen
          onLoginSuccess={handleLoginSuccess}
          onReplayWelcome={handleReplayWelcome}
        />
      )}

      {stage === 'setup-lock' && activeAccount && (
        <AppLockSetupScreen
          account={activeAccount}
          onAppLockCreated={handleAppLockCreated}
          onSignOut={handleSignOut}
        />
      )}

      {stage === 'verify-lock' && activeAccount && (
        <AppLockVerifyScreen
          account={activeAccount}
          onUnlockSuccess={handleUnlockSuccess}
          onSignOut={handleSignOut}
        />
      )}

      {stage === 'onboarding' && activeAccount && (
        <OnboardingQuestionnaire
          initialAnswers={initialGuidance?.onboarding?.answers ?? {}}
          isUpdatingExisting={isUpdatingQuestionnaire}
          onSaveDraft={handleSaveDraftAnswers}
          onConfirm={handleConfirmOnboarding}
          onCancelEdit={
            isUpdatingQuestionnaire
              ? () => {
                  setIsUpdatingQuestionnaire(false);
                  setStage('app');
                }
              : undefined
          }
        />
      )}

      {stage === 'personalised-welcome' && activeAccount && (
        <PersonalisedWelcomeScreen
          account={activeAccount}
          answers={initialGuidance?.onboarding?.answers ?? {}}
          onContinueToDashboard={handlePersonalisedWelcomeComplete}
        />
      )}

      {stage === 'app' && activeAccount && (
        <GuidanceWorkspace
          account={activeAccount}
          initialGuidance={initialGuidance}
          onAccountUpdated={setActiveAccount}
          onLockNow={handleLockNow}
          onReplayWelcome={handleReplayWelcome}
          onEditQuestionnaire={handleEditQuestionnaire}
          onSyncLanguage={handleLanguageSync}
          onTabChange={setActiveWorkspaceTab}
          posterPreference={posterPreference}
          posterMotionPaused={posterMotionPaused}
          onChangePosterPreference={handleChangePosterPreference}
          onTogglePosterMotion={handleTogglePosterMotion}
          onSignOut={handleSignOut}
        />
      )}

      <Analytics />
    </div>
  );
}

export function App() {
  const [appLanguage, setAppLanguage] = useState<AppLanguage>(() => getPreferredLanguage());

  const handleLanguageChange = useCallback((lang: AppLanguage) => {
    setAppLanguage(lang);
    savePreferredLanguage(lang);
  }, []);

  return (
    <I18nProvider language={appLanguage} onChangeLanguage={handleLanguageChange}>
      <AppContent appLanguage={appLanguage} onLanguageChange={handleLanguageChange} />
    </I18nProvider>
  );
}

export default App;
