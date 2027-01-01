import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { AuthService } from '../services/authService';
import { tokenStorage } from '../services/tokenStorage';
import type { CurrentUserResponse } from '../types/auth';


// ─── Types ────────────────────────────────────────────────────────────────────

export interface AuthContextType {
  user: CurrentUserResponse | null;
  loading: boolean;
  login: (mobile: string, password: string) => Promise<CurrentUserResponse>;
  /** Creates the account and signs the customer in. */
  register: (name: string, mobile: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Re-fetches the current user from the server (useful after profile updates). */
  refreshUser: () => Promise<void>;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CurrentUserResponse | null>(null);
  const [loading, setLoading] = useState(true);

  // On mount: restore session using the stored access token.
  // If no tokens exist the user is not logged in — skip the network call entirely.
  // If the access token has expired the 401 interceptor in apiClient will silently
  // refresh it and retry getMe automatically — no proactive refresh needed here.
  useEffect(() => {
    if (!tokenStorage.getAccessToken() && !tokenStorage.hasRefreshToken()) {
      setLoading(false);
      return;
    }

    AuthService.getMe()
      .then((currentUser) => setUser(currentUser))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const signedOut = () => setUser(null);
    window.addEventListener('coolzo:signed-out', signedOut);
    return () => window.removeEventListener('coolzo:signed-out', signedOut);
  }, []);

  const login = useCallback(async (mobile: string, password: string): Promise<CurrentUserResponse> => {
    const currentUser = await AuthService.login(mobile, password);
    setUser(currentUser);
    return currentUser;
  }, []);

  const register = useCallback(async (name: string, mobile: string, password: string) => {
    await AuthService.register(name, mobile, password);
    await login(mobile, password);
  }, [login]);

  const logout = useCallback(async () => {
    await AuthService.logout();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const currentUser = await AuthService.getMe();
      setUser(currentUser);
    } catch {
      // If the token has expired the 401 interceptor will refresh it automatically
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refreshUser }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
