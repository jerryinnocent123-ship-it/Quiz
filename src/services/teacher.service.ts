import { supabase } from '@/lib/supabase';

export interface TeacherStudent {
  profile_id: string;
  username: string;
  email: string;
  is_active: boolean;
  created_at: string;
}

export async function getTeacherStudents(teacherId: string): Promise<TeacherStudent[]> {
  const { data, error } = await supabase
    .from('students')
    .select(`profile_id, profiles!students_profile_id_fkey(username, email, is_active, created_at)`)
    .eq('teacher_id', teacherId);

  if (error) throw error;

  return (data as unknown as {
    profile_id: string;
    profiles: {
      username: string;
      email: string;
      is_active: boolean;
      created_at: string;
    } | null;
  }[]).map(s => ({
    profile_id: s.profile_id,
    username: s.profiles?.username ?? '',
    email: s.profiles?.email ?? '',
    is_active: s.profiles?.is_active ?? false,
    created_at: s.profiles?.created_at ?? '',
  }));
}

export async function getTeacherStatistics(teacherId: string) {
  const { data, error } = await supabase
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