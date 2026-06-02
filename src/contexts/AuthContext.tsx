'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { createClient } from '../lib/supabase/client';

const AuthContext = createContext<any>({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [guestSession, setGuestSession] = useState<{ name: string; token: string } | null>(null);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Restore guest session from localStorage
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('gm_guest_session');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed?.token && parsed?.name) {
            setGuestSession(parsed);
          }
        } catch {
          localStorage.removeItem('gm_guest_session');
        }
      }
    }

    return () => subscription.unsubscribe();
  }, []);

  // ── Google OAuth ──────────────────────────────────────────
  const signInWithGoogle = async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    });
    if (error) throw error;
    return data;
  };

  // ── Email OTP ─────────────────────────────────────────────
  const sendEmailOTP = async (email: string) => {
    const { data, error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        shouldCreateUser: true,
      },
    });
    if (error) throw error;
    return data;
  };

  const verifyEmailOTP = async (email: string, token: string) => {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    });
    if (error) throw error;
    // Profile is auto-created by DB trigger on first sign-in
    return data;
  };

  // ── Guest Access ──────────────────────────────────────────
  const signInAsGuest = async (guestName: string) => {
    const sessionToken = `guest_${Date.now()}_${Math.random().toString(36).slice(2)}`;

    const { error } = await supabase.from('guest_sessions').insert({
      guest_name: guestName,
      session_token: sessionToken,
    });
    if (error) throw error;

    const gs = { name: guestName, token: sessionToken };
    setGuestSession(gs);
    if (typeof window !== 'undefined') {
      localStorage.setItem('gm_guest_session', JSON.stringify(gs));
    }
    return gs;
  };

  const signOutGuest = () => {
    setGuestSession(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('gm_guest_session');
    }
  };

  // ── Sign Out ──────────────────────────────────────────────
  const signOut = async () => {
    signOutGuest();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  // ── Legacy helpers (kept for backward compat) ─────────────
  const signUp = async (email: string, password: string, metadata = {}) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: (metadata as any)?.fullName || '',
          avatar_url: (metadata as any)?.avatarUrl || '',
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) throw error;
    return data;
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  const getCurrentUser = async () => {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    return user;
  };

  const isEmailVerified = () => user?.email_confirmed_at !== null;

  const getUserProfile = async () => {
    if (!user) return null;
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .single();
    if (error) throw error;
    return data;
  };

  const isGuest = !!guestSession && !user;
  const isAuthenticated = !!user || isGuest;

  const value = {
    user,
    session,
    loading,
    guestSession,
    isGuest,
    isAuthenticated,
    // New auth methods
    signInWithGoogle,
    sendEmailOTP,
    verifyEmailOTP,
    signInAsGuest,
    signOutGuest,
    // Legacy
    signUp,
    signIn,
    signOut,
    getCurrentUser,
    isEmailVerified,
    getUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
