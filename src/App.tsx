import { getRedirectResult, onAuthStateChanged, signOut } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { AppLockSetupScreen } from './components/AppLockSetupScreen';
import { AppLockVerifyScreen } from './components/AppLockVerifyScreen';
import { GuidanceWorkspace } from './components/GuidanceWorkspace';
import { LoginScreen } from './components/LoginScreen';
import { WelcomeScreen } from './components/WelcomeScreen';
import type { AppStage, UserAccount, UserGuidanceData } from './types/app';
import { firebaseAuth, isFirebaseConfigured } from './utils/firebase';
import { loadOrCreateCloudProfile } from './utils/firestoreService';
import {
  cacheCloudProfile,
  ensureDemoAccountSeeded,
  findAccountByEmail,
  getActiveUserEmail,
  getCachedCloudProfile,
  hasSeenWelcome,
  markWelcomeSeen,
  setActiveUserEmail,
} from './utils/storage';

export function App() {
  const [ready, setReady] = useState(false);
  const [stage, setStage] = useState<AppStage>('welcome');
  const [activeAccount, setActiveAccount] = useState<UserAccount | null>(null);
  const [initialGuidance, setInitialGuidance] = useState<UserGuidanceData | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function bootstrapLocalDemo() {
      await ensureDemoAccountSeeded();
      if (cancelled) return;

      if (!hasSeenWelcome()) {
        setStage('welcome');
        setReady(true);
        return;
      }

      const activeEmail = getActiveUserEmail();
      const account = activeEmail ? findAccountByEmail(activeEmail) : undefined;

      if (!account) {
        setActiveUserEmail(null);
        setActiveAccount(null);
        setStage('login');
      } else if (!account.appLockHash) {
        setActiveAccount(account);
        setStage('setup-lock');
      } else {
        setActiveAccount(account);
        setStage('verify-lock');
      }

      setReady(true);
    }

    if (!isFirebaseConfigured || !firebaseAuth) {
      bootstrapLocalDemo();
      return () => {
        cancelled = true;
      };
    }

    // Complete any pending Google Sign-In redirect flow (common on mobile browsers)
    getRedirectResult(firebaseAuth).catch(() => {
      // Handled by auth state listener or LoginScreen
    });

    const unsubscribe = onAuthStateChanged(firebaseAuth, async (firebaseUser) => {
      if (cancelled) return;

      if (!firebaseUser) {
        setActiveAccount(null);
        setInitialGuidance(null);
        if (!hasSeenWelcome()) {
          setStage('welcome');
        } else {
          setStage('login');
        }
        setReady(true);
        return;
      }

      try {
        const { account, guidance } = await loadOrCreateCloudProfile(firebaseUser);
        if (cancelled) return;
        cacheCloudProfile(account);
        setActiveAccount(account);
        setInitialGuidance(guidance);

        if (!hasSeenWelcome()) {
          setStage('welcome');
        } else if (!account.appLockHash) {
          setStage('setup-lock');
        } else {
          setStage((prev) => (prev === 'app' ? 'app' : 'verify-lock'));
        }
      } catch {
        // Offline fallback using cached profile if available
        const cached = getCachedCloudProfile(firebaseUser.uid);
        if (cancelled) return;
        if (cached) {
          setActiveAccount(cached);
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
  }, []);

  const handleWelcomeComplete = useCallback(() => {
    markWelcomeSeen(true);
    if (activeAccount) {
      setStage(activeAccount.appLockHash ? 'verify-lock' : 'setup-lock');
    } else {
      setStage('login');
    }
  }, [activeAccount]);

  const handleLoginSuccess = useCallback((account: UserAccount) => {
    setActiveAccount(account);
    if (!account.appLockHash) {
      setStage('setup-lock');
    } else {
      setStage('verify-lock');
    }
  }, []);

  const handleAppLockCreated = useCallback((updatedAccount: UserAccount) => {
    setActiveAccount(updatedAccount);
    setStage('app');
  }, []);

  const handleUnlockSuccess = useCallback(() => {
    setStage('app');
  }, []);

  const handleLockNow = useCallback(() => {
    setStage('verify-lock');
  }, []);

  const handleReplayWelcome = useCallback(() => {
    setStage('welcome');
  }, []);

  const handleSignOut = useCallback(async () => {
    setActiveUserEmail(null);
    if (isFirebaseConfigured && firebaseAuth) {
      await signOut(firebaseAuth).catch(() => {});
    }
    setActiveAccount(null);
    setInitialGuidance(null);
    setStage('login');
  }, []);

  if (!ready) {
    return (
      <div className="ambient-shell">
        <div className="ambient-grid" />
        <div className="ambient-orbs" aria-hidden="true">
          <div className="ambient-orb ambient-orb-1" />
          <div className="ambient-orb ambient-orb-2" />
          <div className="ambient-orb ambient-orb-3" />
        </div>
        <div className="center-stage">
          <div className="glass-panel" style={{ padding: '24px 32px', color: 'var(--text-secondary)' }}>
            Initializing Yukti Marg…
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ambient-shell">
      <div className="ambient-grid" />
      <div className="ambient-orbs" aria-hidden="true">
        <div className="ambient-orb ambient-orb-1" />
        <div className="ambient-orb ambient-orb-2" />
        <div className="ambient-orb ambient-orb-3" />
      </div>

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

      {stage === 'app' && activeAccount && (
        <GuidanceWorkspace
          account={activeAccount}
          initialGuidance={initialGuidance}
          onAccountUpdated={setActiveAccount}
          onLockNow={handleLockNow}
          onReplayWelcome={handleReplayWelcome}
          onSignOut={handleSignOut}
        />
      )}

      <Analytics />
    </div>
  );
}

export default App;
