import { useCallback, useEffect, useState } from 'react';
import { AppLockSetupScreen } from './components/AppLockSetupScreen';
import { AppLockVerifyScreen } from './components/AppLockVerifyScreen';
import { GuidanceWorkspace } from './components/GuidanceWorkspace';
import { LoginScreen } from './components/LoginScreen';
import { WelcomeScreen } from './components/WelcomeScreen';
import type { AppStage, UserAccount } from './types/app';
import {
  ensureDemoAccountSeeded,
  findAccountByEmail,
  getActiveUserEmail,
  hasSeenWelcome,
  markWelcomeSeen,
  setActiveUserEmail,
} from './utils/storage';

export function App() {
  const [ready, setReady] = useState(false);
  const [stage, setStage] = useState<AppStage>('welcome');
  const [activeAccount, setActiveAccount] = useState<UserAccount | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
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
        // App Lock was not completed yet; enforce mandatory setup before entering app.
        setActiveAccount(account);
        setStage('setup-lock');
      } else {
        // Mandatory App Lock verification on every application open / reopen.
        setActiveAccount(account);
        setStage('verify-lock');
      }

      setReady(true);
    }

    bootstrap();
    return () => {
      cancelled = true;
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

  const handleSignOut = useCallback(() => {
    setActiveUserEmail(null);
    setActiveAccount(null);
    setStage('login');
  }, []);

  if (!ready) {
    return (
      <div className="ambient-shell">
        <div className="ambient-grid" />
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
          onAccountUpdated={setActiveAccount}
          onLockNow={handleLockNow}
          onReplayWelcome={handleReplayWelcome}
          onSignOut={handleSignOut}
        />
      )}
    </div>
  );
}

export default App;
