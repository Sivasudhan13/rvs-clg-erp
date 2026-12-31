import React, { createContext, useState, useEffect, useCallback } from 'react';
import * as authService from '../services/authService.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    let cancelled = false;

    const restoreSession = async () => {
      try {
        const data = await authService.getMe();
        if (!cancelled) {
          setUser(data?.data?.user || data?.user || null);
        }
      } catch {
        // 401 or network error — no active session
        if (!cancelled) {
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);
    const token = data?.data?.token || data?.token;
    if (token) {
      localStorage.setItem('rvs_auth_token', token);
    }
    const loggedInUser = data?.data?.user || data?.user || data;
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Ignore errors on logout; clear state regardless
    } finally {
      localStorage.removeItem('rvs_auth_token');
      setUser(null);
    }
  }, []);

  const updateUser = useCallback((data) => {
    setUser((prev) => (prev ? { ...prev, ...data } : data));
  }, []);

  /**
   * Check if the current user has one of the provided roles.
   * @param {string | string[]} roles
   */
  const hasRole = useCallback(
    (roles) => {
      if (!user) return false;
      const allowed = Array.isArray(roles) ? roles : [roles];
      return allowed.includes(user.role);
    },
    [user]
  );

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    login,
    logout,
    updateUser,
    hasRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
