"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { signIn as signInAction, signUp as signUpAction, logout as logoutAction } from '@/actions/auth';

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Restore session from localStorage on load (no email confirmation flow)
    const token = localStorage.getItem('token');
    const stored = localStorage.getItem('auth_user');
    if (token && stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        // ignore malformed stored user
      }
    }
    setIsLoading(false);
  }, []);

  const signIn = async (email: string, password: string) => {
    const data = await signInAction(email, password);

    const token = data.token;
    const userObj: User = {
      id: email,
      email,
      name: email.split('@')[0],
    };

    localStorage.setItem('token', token ?? '');
    localStorage.setItem('auth_user', JSON.stringify(userObj));
    setUser(userObj);
  };

  const signUp = async (name: string, email: string, password: string) => {
    await signUpAction(name, email, password);
  };

  const signOut = async () => {
    // Call backend logout (best effort) then clear local session
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await logoutAction(token);
      }
    } catch {
      // Ignore logout errors; local session is cleared regardless
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('auth_user');
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isLoading,
      signIn,
      signUp,
      signOut,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};