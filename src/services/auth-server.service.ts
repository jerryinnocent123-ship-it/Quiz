// services/auth-server.service.ts
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { AuthUser } from '@/services/auth.service';

export async function getServerUser(): Promise<AuthUser | null> {
  const supabaseServer = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabaseServer.auth.getUser();

  console.log('🔍 getServerUser – user :', user ? 'OK' : 'AUCUNE');
  console.log('🔍 getServerUser – userError :', userError?.message ?? null);
  if (userError || !user) return null;

  const { data: profile, error } = await supabaseServer
    .from('profiles')
    .select('username, role, is_active')
    .eq('id', user.id)
    .single();

  if (error || !profile || !profile.is_active) return null;

  return {
    id: user.id,
    email: user.email!,
    username: profile.username,
    role: profile.role as AuthUser['role'],
    isActive: profile.is_active,
  };
}