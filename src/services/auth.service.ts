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

async function getSupabaseClient() {
  if (typeof window === 'undefined') {
    const { createSupabaseServerClient } = await import('@/lib/supabase/server');
    return await createSupabaseServerClient();
  }
  return browserSupabase;
}

export function usernameToEmail(username: string): string {
  return `${username}@internal.quiz`;
}

export async function loginWithUsername(username: string, code: string): Promise<AuthUser> {
  const email = usernameToEmail(username);

  const supabaseClient = await getSupabaseClient();
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email,
    password: code,
  });

  console.log('🔐 Supabase auth response:', { error: error?.message ?? null, user: data.user?.id ?? null, email: data.user?.email ?? null });

  if (error || !data.user) {
    throw new Error(error?.message || 'Identifiants invalides');
  }

  const { data: profile, error: profileError } = await supabaseClient
    .from('profiles')
    .select('username, role, is_active')
    .eq('id', data.user.id)
    .single();
    

  if (profileError || !profile) {
    console.log('Error fetching profile:', profileError);
    await supabaseClient.auth.signOut();
    throw new Error('Profil utilisateur introuvable');
  }

  if (!profile.is_active) {
    await supabaseClient.auth.signOut();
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
  const supabaseClient = await getSupabaseClient();
  await supabaseClient.auth.signOut();
}

export async function getSession(): Promise<Session | null> {
  const supabaseClient = await getSupabaseClient();
  const { data: { session } } = await supabaseClient.auth.getSession();
  return session;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const supabaseClient = await getSupabaseClient();
  const {
    data: { user },
    error: userError,
  } = await supabaseClient.auth.getUser();

  if (userError || !user) return null;

  const { data: profile, error } = await supabaseClient
    .from('profiles')
    .select('username, role, is_active')
    .eq('id', user.id)
    .single();

  if (error || !profile || !profile.is_active) return null;

  return {
    id: user.id,
    email: user.email!,
    username: profile.username,
    role: profile.role as UserRole,
    isActive: profile.is_active,
  };
}