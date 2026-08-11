"use client";

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import type { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import type { Profile } from "@/lib/types";

export { supabase }; // Re-export: un solo cliente Supabase en el navegador.

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  isAdmin: boolean;
  loading: boolean;
  initialized: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error?: string; needsEmailConfirmation?: boolean }>;
  signInWithGoogle: () => Promise<{ error?: string }>;
  resetPassword: (email: string) => Promise<{ error?: string }>;
  updatePassword: (password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  const loadProfile = useCallback(async (userId: string | null) => {
    if (!userId) {
      setProfile(null);
      return;
    }
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, phone, address, role, points_balance, created_at")
      .eq("id", userId)
      .maybeSingle();
    setProfile((data as Profile) ?? null);
  }, []);

  const ensureProfileRow = useCallback(async (user: User | null) => {
    if (!user) return;
    const fullName =
      user.user_metadata?.full_name?.toString().trim() ||
      user.user_metadata?.name?.toString().trim() ||
      null;
    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        id: user.id,
        full_name: fullName,
      },
      { onConflict: "id", ignoreDuplicates: true }
    );
    if (profileError && process.env.NODE_ENV !== "production") {
      console.warn("[auth] No se pudo asegurar el perfil:", profileError.message);
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setUser(s?.user ?? null);
      void ensureProfileRow(s?.user ?? null);
      void loadProfile(s?.user?.id ?? null);
      setLoading(false);
      setInitialized(true);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, s) => {
      const nextUser = event === "SIGNED_OUT" ? null : (s?.user ?? null);
      setSession(s);
      setUser(nextUser);
      void ensureProfileRow(nextUser);
      void loadProfile(nextUser?.id ?? null);
    });

    return () => subscription.unsubscribe();
  }, [ensureProfileRow, loadProfile]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error, data } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: getAuthErrorMessage(error.message) };

    if (data.user) {
      const { error: profileError } = await supabase.from("profiles").upsert(
        {
          id: data.user.id,
          full_name: data.user.user_metadata?.full_name ?? null,
        },
        { onConflict: "id", ignoreDuplicates: true }
      );
      if (profileError && process.env.NODE_ENV !== "production") {
        console.warn("[auth] No se pudo asegurar el perfil:", profileError.message);
      }
      void loadProfile(data.user.id);
    }

    return {};
  }, [loadProfile]);

  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    const { error, data } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/auth`,
      },
    });
    if (error) return { error: getAuthErrorMessage(error.message) };

    if (data.user && data.session) {
      const { error: profileError } = await supabase.from("profiles").upsert({
        id: data.user.id,
        full_name: fullName,
      }, { onConflict: "id" });
      if (profileError && process.env.NODE_ENV !== "production") {
        console.warn("[auth] No se pudo crear el perfil:", profileError.message);
      }
      void loadProfile(data.user.id);
    }
    return { needsEmailConfirmation: !data.session };
  }, [loadProfile]);

  const signInWithGoogle = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/completar-perfil`,
      },
    });
    if (error) return { error: getAuthErrorMessage(error.message) };
    return {};
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/restablecer`,
    });
    return error ? { error: getAuthErrorMessage(error.message) } : {};
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password });
    return error ? { error: getAuthErrorMessage(error.message) } : {};
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const isAdmin = profile?.role === "admin";

  return (
    <AuthContext.Provider value={{ user, session, profile, isAdmin, loading, initialized, signIn, signUp, signInWithGoogle, resetPassword, updatePassword, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
