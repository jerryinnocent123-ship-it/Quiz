import { supabase as browserSupabase } from '@/lib/supabase';

export interface TeacherStudent {
  profile_id: string;
  username: string;
  email: string;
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

export async function getTeacherStudents(teacherId: string): Promise<TeacherStudent[]> {
  const supabaseClient = await getSupabaseClient();
  const { data, error } = await supabaseClient
    .from('students')
    .select(`profile_id, profiles!students_profile_id_fkey(username, email, is_active, created_at, full_name)`)
    .eq('teacher_id', teacherId);

  if (error) throw error;

  return (data as unknown as {
    profile_id: string;
    profiles: {
      username: string;
      email: string;
      is_active: boolean;
      created_at: string;
      full_name?: string | null;
    } | null;
  }[]).map(s => ({
    profile_id: s.profile_id,
    username: s.profiles?.username ?? '',
    email: s.profiles?.email ?? '',
    is_active: s.profiles?.is_active ?? false,
    created_at: s.profiles?.created_at ?? '',
    full_name: s.profiles?.full_name ?? null,
  }));
}

export async function getTeacherStatistics(teacherId: string) {
  const supabaseClient = await getSupabaseClient();
  const { data, error } = await supabaseClient
    .from('teacher_statistics')
    .select('*')
    .eq('teacher_id', teacherId)
    .single();

  if (error) throw error;
  return data as {
    teacher_id: string;
    username: string;
    total_quizzes: number;
    total_students: number;
    total_attempts: number;
    overall_average_score: number;
  };
}