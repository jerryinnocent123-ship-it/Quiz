// services/auth.service.ts
import { supabase } from '@/lib/supabase';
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

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: code,
  });

  if (error || !data.user) {
    throw new Error(error?.message || 'Identifiants invalides');
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('username, role, is_active')
    .eq('id', data.user.id)
    .single();
    

  if (profileError || !profile) {
    console.log('Error fetching profile:', profileError);
    await supabase.auth.signOut();
    throw new Error('Profil utilisateur introuvable');
  }

  if (!profile.is_active) {
    await supabase.auth.signOut();
    throw new Error('Compte désactivé');
  }

  return {
    id: data.user.id,
    email: data.user.email!,
    username: profile.username,
    role: profile.role as UserRole,
    isActive: profile.is_active,
  };
}

export async function logout(): Promise<void> {
  await supabase.auth.signOut();
}

export async function getSession(): Promise<Session | null> {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) return null;

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('username, role, is_active')
    .eq('id', session.user.id)
    .single();

  if (error || !profile || !profile.is_active) return null;

  return {
    id: session.user.id,
    email: session.user.email!,
    username: profile.username,
    role: profile.role as UserRole,
    isActive: profile.is_active,
  };
}