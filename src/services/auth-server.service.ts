// services/auth-server.service.ts
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { Session } from '@supabase/supabase-js';
import type { AuthUser } from '@/services/auth.service';

export async function getSession(): Promise<Session | null> {
  const supabaseServer = await createSupabaseServerClient();
  const {
    data: { session },
  } = await supabaseServer.auth.getSession();
  return session;
}

export async function getProfile(userId: string): Promise<AuthUser | null> {
  const supabaseServer = await createSupabaseServerClient();
  const { data: profile, error } = await supabaseServer
    .from('profiles')
    .select('email, username, role, is_active')
    .eq('id', userId)
    .maybeSingle();

  if (error || !profile || !profile.is_active) return null;

  return {
    id: userId,
    email: profile.email ?? '',
    username: profile.username,
    role: profile.role as AuthUser['role'],
    isActive: profile.is_active,
  };
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const supabaseServer = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabaseServer.auth.getUser();

  if (userError || !user) return null;

  return getProfile(user.id);
}

export async function getServerUser(): Promise<AuthUser | null> {
  return getCurrentUser();
}