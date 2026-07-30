import { supabase } from '@/lib/supabase';

export interface Profile {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'teacher' | 'student';
  is_active: boolean;
  created_at: string;
}

export async function getAllProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as Profile[];
}

export async function getAdminStatistics() {
  const { data, error } = await supabase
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