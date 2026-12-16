import { useCallback, useEffect, useState } from 'react';
import { AdminApiError, fetchAdminAuthStatus } from '../../services/adminApiClient';
import type { AdminAuthStatus, AdminSession } from '../../types/admin';
import type { SiteSettings } from '../../types/siteSettings';
import { AdminAuthGate } from './AdminAuthGate';
import { AdminDashboard } from './AdminDashboard';

interface AdminPageProps {
  onBackToSite: () => void;
  onSettingsUpdated?: (next: SiteSettings) => void;
}

export function AdminPage({ onBackToSite, onSettingsUpdated }: AdminPageProps) {
  // Auth token is kept strictly in React memory (never persisted to localStorage/sessionStorage)
  const [session, setSession] = useState<AdminSession | null>(null);
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(true);
  const [statusError, setStatusError] = useState<string | null>(null);

  const loadAuthStatus = useCallback(async () => {
    setIsCheckingStatus(true);
    setStatusError(null);
    try {
      const status = await fetchAdminAuthStatus();
      setAuthStatus(status);
    } catch (err) {
      if (err instanceof AdminApiError) {
        setStatusError(err.message);
      } else {
        setStatusError('Tidak dapat terhubung ke server autentikasi admin.');
      }
    } finally {
      setIsCheckingStatus(false);
    }
  }, []);

  useEffect(() => {
    loadAuthStatus();
  }, [loadAuthStatus]);

  const handleAuthenticated = (nextSession: AdminSession) => {
    setSession(nextSession);
    setStatusError(null);
    setAuthStatus((prev) => (prev ? { ...prev, requiresSetup: false } : prev));
  };

  const handleSessionRefreshed = (nextSession: AdminSession) => {
    setSession(nextSession);
  };

  const handleSessionExpired = (message: string) => {
    setSession(null);
    setStatusError(message);
    loadAuthStatus();
  };

  const handleCredentialsReset = (message: string) => {
    setSession(null);
    setStatusError(message);
    loadAuthStatus();
  };

  const handleLogout = () => {
    setSession(null);
    loadAuthStatus();
  };

  if (!session) {
    return (
      <AdminAuthGate
        authStatus={authStatus}
        isCheckingStatus={isCheckingStatus}
        statusError={statusError}
        onRetryStatus={loadAuthStatus}
        onAuthenticated={handleAuthenticated}
        onBackToSite={onBackToSite}
      />
    );
  }

  return (
    <AdminDashboard
      token={session.token}
      username={session.username}
      onSessionExpired={handleSessionExpired}
      onSessionRefreshed={handleSessionRefreshed}
      onCredentialsReset={handleCredentialsReset}
      onSettingsUpdated={onSettingsUpdated}
      onLogout={handleLogout}
      onBackToSite={onBackToSite}
    />
  );
}
