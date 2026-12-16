import { useCallback, useEffect, useState } from 'react';
import {
  AdminApiError,
  fetchAdminAuthStatus,
  logoutAdmin,
  restoreAdminSession,
} from '../../services/adminApiClient';
import type { AdminAuthStatus, AdminSession } from '../../types/admin';
import type { SiteSettings } from '../../types/siteSettings';
import { AdminAuthGate } from './AdminAuthGate';
import { AdminDashboard } from './AdminDashboard';

interface AdminPageProps {
  onBackToSite: () => void;
  onSettingsUpdated?: (next: SiteSettings) => void;
}

export function AdminPage({ onBackToSite, onSettingsUpdated }: AdminPageProps) {
  // Active session is held in React memory and restored across reloads via server HttpOnly cookie
  const [session, setSession] = useState<AdminSession | null>(null);
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(true);
  const [statusError, setStatusError] = useState<string | null>(null);

  const loadAuthStatus = useCallback(async (attemptSessionRestore = false) => {
    setIsCheckingStatus(true);
    setStatusError(null);
    try {
      const [status, existingSession] = await Promise.all([
        fetchAdminAuthStatus(),
        attemptSessionRestore ? restoreAdminSession() : Promise.resolve(null),
      ]);
      setAuthStatus(status);
      if (existingSession) {
        setSession(existingSession);
      }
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
    loadAuthStatus(true);
  }, [loadAuthStatus]);

  const handleAuthenticated = useCallback((nextSession: AdminSession) => {
    setSession(nextSession);
    setStatusError(null);
    setAuthStatus((prev) => (prev ? { ...prev, requiresSetup: false } : prev));
  }, []);

  const handleSessionRefreshed = useCallback((nextSession: AdminSession) => {
    setSession(nextSession);
  }, []);

  const handleSessionExpired = useCallback(
    (message: string) => {
      setSession(null);
      setStatusError(message);
      loadAuthStatus(false);
    },
    [loadAuthStatus],
  );

  const handleCredentialsReset = useCallback(
    (message: string) => {
      setSession(null);
      setStatusError(message);
      loadAuthStatus(false);
    },
    [loadAuthStatus],
  );

  const handleLogout = useCallback(async () => {
    await logoutAdmin();
    setSession(null);
    loadAuthStatus(false);
  }, [loadAuthStatus]);

  const handleRetryStatus = useCallback(() => {
    loadAuthStatus(true);
  }, [loadAuthStatus]);

  if (!session) {
    return (
      <AdminAuthGate
        authStatus={authStatus}
        isCheckingStatus={isCheckingStatus}
        statusError={statusError}
        onRetryStatus={handleRetryStatus}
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
