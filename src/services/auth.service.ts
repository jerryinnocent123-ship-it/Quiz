// services/auth.service.ts
import { supabase as browserSupabase } from '@/lib/supabase';
import type { Session } from '@supabase/supabase-js';

export type UserRole = 'admin' | 'teacher' | 'student';

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  isActive: boolean;
}

export function usernameToEmail(username: string): string {
  return `${username}@internal.quiz`;
}

export async function loginWithUsername(username: string, code: string): Promise<AuthUser> {
  const email = usernameToEmail(username);

  const { data, error } = await browserSupabase.auth.signInWithPassword({
    email,
    password: code,
  });

  if (error || !data.user) {
    throw new Error(error?.message || 'Identifiants invalides');
  }

  const { data: profile, error: profileError } = await browserSupabase
    .from('profiles')
    .select('email, username, role, is_active')
    .eq('id', data.user.id)
    .maybeSingle();

  if (profileError || !profile) {
    await browserSupabase.auth.signOut();
    throw new Error('Profil utilisateur introuvable');
  }

  if (!profile.is_active) {
    await browserSupabase.auth.signOut();
    throw new Error('Compte désactivé');
  }

  return {
    id: data.user.id,
    email: profile.email ?? data.user.email ?? '',
    username: profile.username,
    role: profile.role as UserRole,
    isActive: profile.is_active,
  };
}

export async function logout(): Promise<void> {
  await browserSupabase.auth.signOut();
}

export async function getSession(): Promise<Session | null> {
  const {
    data: { session },
  } = await browserSupabase.auth.getSession();
  return session;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const {
    data: { user },
    error: userError,
  } = await browserSupabase.auth.getUser();

  if (userError || !user) return null;

  return getProfile(user.id);
}

export async function getProfile(userId: string): Promise<AuthUser | null> {
  const { data: profile, error } = await browserSupabase
    .from('profiles')
    .select('email, username, role, is_active')
    .eq('id', userId)
    .maybeSingle();

  if (error || !profile || !profile.is_active) return null;

  return {
    id: userId,
    email: profile.email ?? '',
    username: profile.username,
    role: profile.role as UserRole,
    isActive: profile.is_active,
  };
}