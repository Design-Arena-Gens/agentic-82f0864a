import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type AuthProvider = 'anon' | 'convex' | 'supabase';

export type User = {
  id: string;
  email?: string;
  displayName: string;
  authProvider: AuthProvider;
  supabaseUserId?: string;
  createdAt: number;
};

export type Session = {
  user: User | null;
};

const SessionContext = createContext<{
  session: Session;
  signInAnon: () => void;
  signInEmail: (email: string, password: string) => Promise<void>;
  signInGoogle: () => Promise<void>;
  signOut: () => void;
}>({
  session: { user: null },
  signInAnon: () => {},
  signInEmail: async () => {},
  signInGoogle: async () => {},
  signOut: () => {},
});

function generateId(prefix: string = 'u'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

const STORAGE_KEY = 'ai-tutor/session-v1';
const USERS_KEY = 'ai-tutor/users-v1';

export const SessionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session>({ user: null });

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        setSession(JSON.parse(raw));
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }, [session]);

  const signInAnon = () => {
    const user: User = {
      id: generateId('anon'),
      displayName: 'Guest',
      authProvider: 'anon',
      createdAt: Date.now(),
    };
    setSession({ user });
  };

  const signInEmail = async (email: string, password: string) => {
    const users: Record<string, User & { password?: string } > = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
    const existing = Object.values(users).find(u => u.email === email && u.authProvider === 'convex');
    if (existing) {
      // naive password check stored locally (demo only)
      if ((existing as any).password !== password) {
        throw new Error('Invalid credentials');
      }
      setSession({ user: { ...existing } });
      return;
    }
    const newUser: User & { password?: string } = {
      id: generateId('cvx'),
      email,
      displayName: email.split('@')[0],
      authProvider: 'convex',
      createdAt: Date.now(),
      password,
    };
    users[newUser.id] = newUser;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    setSession({ user: newUser });
  };

  const signInGoogle = async () => {
    // Optional Supabase integration if env present; fallback to demo account
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    if (supabaseUrl && supabaseKey) {
      // dynamic import to avoid bundling if unused
      const { createClient } = await import('@supabase/supabase-js');
      const supabase = createClient(supabaseUrl, supabaseKey);
      const { data, error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
      if (error) throw error;
      // redirect-based; for demo we set a pending flag
      sessionStorage.setItem('auth:redirect', '1');
      window.location.href = data.url || '/';
      return;
    }
    const demo: User = {
      id: generateId('sup'),
      displayName: 'Google User',
      authProvider: 'supabase',
      supabaseUserId: generateId('sb'),
      createdAt: Date.now(),
    };
    setSession({ user: demo });
  };

  const signOut = () => {
    setSession({ user: null });
    // clear demo sessions
    localStorage.removeItem(STORAGE_KEY);
  };

  const value = useMemo(() => ({ session, signInAnon, signInEmail, signInGoogle, signOut }), [session]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
};

export function useSession() {
  return useContext(SessionContext);
}
