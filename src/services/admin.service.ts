import { supabase as browserSupabase } from '@/lib/supabase';

export interface Profile {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'teacher' | 'student';
  is_active: boolean;
  created_at: string;
  full_name?: string | null;
}

async function getSupabaseClient() {
  if (typeof window === 'undefined') {
    const { createSupabaseServerClient } = await import('@/lib/supabase/server');
    return await createSupabaseServerClient();
  }
  return browserSupabase;
}

export async function getAllProfiles(): Promise<Profile[]> {
  const supabaseClient = await getSupabaseClient();
  const { data, error } = await supabaseClient
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as Profile[];
}

export async function getAdminStatistics() {
  const supabaseClient = await getSupabaseClient();
  const { data, error } = await supabaseClient
    .from('admin_statistics')
    .select('*')
    .single();

  if (error) throw error;
  return data as {
    total_students: number;
    total_teachers: number;
    total_quizzes: number;
    total_attempts: number;
    recent_activity: number;
  };
}