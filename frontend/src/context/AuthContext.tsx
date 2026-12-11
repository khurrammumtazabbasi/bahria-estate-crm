import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { AuthUser } from '../types/auth.types';
import { decodeJwt } from '../utils/jwtHelper';

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  sessionTimeLeft: number | null;
  login: (jwtToken: string, userData: AuthUser) => void;
  logout: (reason?: 'manual' | 'expired') => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isAgent: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const savedUser = sessionStorage.getItem('bahria_crm_user');
    return savedUser ? (JSON.parse(savedUser) as AuthUser) : null;
  });

  const [token, setToken] = useState<string | null>(() => {
    return sessionStorage.getItem('bahria_crm_token') || null;
  });

  const [sessionTimeLeft, setSessionTimeLeft] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const logoutTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Clear session storage, timers, and optionally redirect on expiry
  const logout = (reason: 'manual' | 'expired' = 'manual') => {
    if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);

    sessionStorage.removeItem('bahria_crm_token');
    sessionStorage.removeItem('bahria_crm_user');
    setUser(null);
    setToken(null);
    setSessionTimeLeft(null);

    if (reason === 'expired') {
      window.location.href = '/login?expired=1';
    }
  };

  // Start live countdown and auto-logout timer from JWT exp timestamp
  const startSessionTimer = (jwtToken: string) => {
    if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);

    const decoded = decodeJwt(jwtToken);
    if (!decoded || !decoded.exp) return;

    const remainingMs = decoded.exp * 1000 - Date.now();
    if (remainingMs <= 0) {
      logout('expired');
      return;
    }

    setSessionTimeLeft(Math.floor(remainingMs / 1000));

    countdownIntervalRef.current = setInterval(() => {
      setSessionTimeLeft((prev) => {
        if (prev === null || prev <= 1) {
          if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    logoutTimerRef.current = setTimeout(() => {
      logout('expired');
    }, remainingMs);
  };

  // Save token & user to sessionStorage and start session timer
  const login = (jwtToken: string, userData: AuthUser) => {
    sessionStorage.setItem('bahria_crm_token', jwtToken);
    sessionStorage.setItem('bahria_crm_user', JSON.stringify(userData));

    setToken(jwtToken);
    setUser(userData);
    startSessionTimer(jwtToken);
  };

  useEffect(() => {
    const savedToken = sessionStorage.getItem('bahria_crm_token');
    const savedUser = sessionStorage.getItem('bahria_crm_user');

    if (savedToken && savedUser) {
      const decoded = decodeJwt(savedToken);
      if (decoded && decoded.exp * 1000 > Date.now()) {
        setUser(JSON.parse(savedUser) as AuthUser);
        setToken(savedToken);
        startSessionTimer(savedToken);
      } else {
        logout('expired');
      }
    }

    setLoading(false);

    const handleExpired = () => logout('expired');
    window.addEventListener('auth:expired', handleExpired);

    return () => {
      window.removeEventListener('auth:expired', handleExpired);
      if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, []);

  const value: AuthContextType = {
    user,
    token,
    loading,
    sessionTimeLeft,
    login,
    logout,
    isAuthenticated: !!user && !!token,
    isAdmin: user?.role === 'admin',
    isAgent: user?.role === 'user'
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
