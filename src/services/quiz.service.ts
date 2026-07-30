import { supabase } from '@/lib/supabase';

export interface Quiz {
  id: string;
  teacher_id: string;
  title: string;
  description: string | null;
  duration_minutes: number;
  is_published: boolean;
  created_at: string;
  updated_at: string | null;
  question_count?: number;
  teacher_username?: string;
}

// Type correspondant exactement à la jointure Supabase
type QuizWithProfilesAndQuestions = Quiz & {
  profiles: { username: string } | null;
  questions: { count: number }[];
};

// Récupérer les quiz publiés pour un étudiant
export async function getPublishedQuizzesForStudent(): Promise<Quiz[]> {
  const { data, error } = await supabase
    .from('quizzes')
    .select(`*, profiles!quizzes_teacher_id_fkey(username), questions(count)`)
    .eq('is_published', true);

  if (error) throw error;

  return (data as unknown as QuizWithProfilesAndQuestions[]).map(q => ({
    id: q.id,
    teacher_id: q.teacher_id,
    title: q.title,
    description: q.description,
    duration_minutes: q.duration_minutes,
    is_published: q.is_published,
    created_at: q.created_at,
    updated_at: q.updated_at,
    teacher_username: q.profiles?.username ?? undefined,
    question_count: q.questions?.[0]?.count ?? 0,
  }));
}

// Récupérer les quiz d'un professeur
export async function getTeacherQuizzes(teacherId: string): Promise<Quiz[]> {
  const { data, error } = await supabase
    .from('quizzes')
    .select(`*, questions(count)`)
    .eq('teacher_id', teacherId)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data as unknown as (Quiz & { questions: { count: number }[] })[]).map(q => ({
    ...q,
    question_count: q.questions?.[0]?.count ?? 0,
  }));
}

// Récupérer tous les quiz (admin)
export async function getAllQuizzes(): Promise<Quiz[]> {
  const { data, error } = await supabase
    .from('quizzes')
    .select(`*, profiles!quizzes_teacher_id_fkey(username), questions(count)`)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data as unknown as QuizWithProfilesAndQuestions[]).map(q => ({
    id: q.id,
    teacher_id: q.teacher_id,
    title: q.title,
    description: q.description,
    duration_minutes: q.duration_minutes,
    is_published: q.is_published,
    created_at: q.created_at,
    updated_at: q.updated_at,
    teacher_username: q.profiles?.username ?? undefined,
    question_count: q.questions?.[0]?.count ?? 0,
  }));
}