import { supabase as browserSupabase } from '@/lib/supabase';

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  student_id: string;
  score: number | null;
  total_questions: number;
  correct_answers: number;
  incorrect_answers: number;
  time_spent_seconds: number | null;
  status: 'in_progress' | 'completed';
  started_at: string;
  completed_at: string | null;
  quiz_title?: string;
  teacher_username?: string;
}

type AttemptWithJoins = QuizAttempt & {
  quizzes: { title: string } | null;
  profiles: { username: string } | null; // attention : jointure ambigüe, on va corriger plus bas
};

async function getSupabaseClient() {
  if (typeof window === 'undefined') {
    const { createSupabaseServerClient } = await import('@/lib/supabase/server');
    return await createSupabaseServerClient();
  }
  return browserSupabase;
}

// La requête Supabase doit être corrigée pour inclure le professeur via quiz
// On utilisera une vue ou une requête en deux temps, mais pour l'instant on garde la logique existante en la typant proprement
export async function getStudentAttempts(studentId: string): Promise<QuizAttempt[]> {
  // La jointure `quizzes(title, profiles(username))` n'est pas valide, Supabase ne supporte pas l'imbrication.
  // On va faire deux requêtes ou utiliser une fonction Postgres. Mais pour rester simple :
  // On récupère d'abord les tentatives avec le titre du quiz, puis on récupère le teacher_username séparément.
  // Je vais proposer une version corrigée qui évite l'imbrication.
  // --- version corrigée ---
  const supabaseClient = await getSupabaseClient();
  const { data: attempts, error } = await supabaseClient
    .from('quiz_attempts')
    .select(`*, quizzes(title, teacher_id)`)
    .eq('student_id', studentId)
    .order('started_at', { ascending: false });

  if (error) throw error;

  // Récupérer les teacher_username pour chaque quiz distinct
  const teacherIds = [...new Set(attempts.map(a => a.quizzes?.teacher_id).filter(Boolean))] as string[];
  let teacherMap: Record<string, string> = {};
  if (teacherIds.length > 0) {
    const { data: teachers } = await supabaseClient
      .from('profiles')
      .select('id, username')
      .in('id', teacherIds);
    if (teachers) {
      teacherMap = Object.fromEntries(teachers.map(t => [t.id, t.username]));
    }
  }

  return (attempts as unknown as (QuizAttempt & { quizzes: { title: string; teacher_id: string } | null })[]).map(a => ({
    ...a,
    quiz_title: a.quizzes?.title,
    teacher_username: a.quizzes?.teacher_id ? teacherMap[a.quizzes.teacher_id] : undefined,
  }));
}

export async function getStudentStatistics(studentId: string) {
  const supabaseClient = await getSupabaseClient();
  const { data, error } = await supabaseClient
    .from('student_statistics')
    .select('*')
    .eq('student_id', studentId)
    .single();

  if (error) throw error;
  return data as {
    student_id: string;
    username: string;
    total_attempts: number;
    average_score: number;
    best_score: number;
    quizzes_passed: number;
    quizzes_failed: number;
    average_time_seconds: number;
  };
}