import { supabase as browserSupabase } from '@/lib/supabase';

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

type QuizRow = {
  id: string;
  teacher_id: string;
  title: string;
  description: string | null;
  duration_minutes: number;
  is_published: boolean;
  created_at: string;
  updated_at: string | null;
};

async function getSupabaseClient() {
  if (typeof window === 'undefined') {
    const { createSupabaseServerClient } = await import('@/lib/supabase/server');
    return await createSupabaseServerClient();
  }
  return browserSupabase;
}

// Récupérer les quiz publiés pour un étudiant
export async function getPublishedQuizzesForStudent(): Promise<Quiz[]> {
  const supabaseClient = await getSupabaseClient();
  const { data: quizzes, error } = await supabaseClient
    .from('quizzes')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (error) throw error;

  const teacherIds = [...new Set((quizzes ?? []).map(q => q.teacher_id).filter(Boolean))];
  let teacherMap: Record<string, string> = {};
  if (teacherIds.length > 0) {
    const { data: profiles } = await supabaseClient.from('profiles').select('id, username').in('id', teacherIds);
    teacherMap = Object.fromEntries((profiles ?? []).map(profile => [profile.id, profile.username]));
  }

  const quizIds = (quizzes ?? []).map(q => q.id);
  let questionCounts: Record<string, number> = {};
  if (quizIds.length > 0) {
    const { data: questions } = await supabaseClient.from('questions').select('quiz_id').in('quiz_id', quizIds);
    questionCounts = (questions ?? []).reduce<Record<string, number>>((acc, question) => {
      acc[question.quiz_id] = (acc[question.quiz_id] ?? 0) + 1;
      return acc;
    }, {});
  }

  return (quizzes ?? []).map(q => ({
    id: q.id,
    teacher_id: q.teacher_id,
    title: q.title,
    description: q.description,
    duration_minutes: q.duration_minutes,
    is_published: q.is_published,
    created_at: q.created_at,
    updated_at: q.updated_at,
    teacher_username: teacherMap[q.teacher_id] ?? undefined,
    question_count: questionCounts[q.id] ?? 0,
  }));
}

// Récupérer les quiz d'un professeur
export async function getTeacherQuizzes(teacherId: string): Promise<Quiz[]> {
  const supabaseClient = await getSupabaseClient();
  const { data: quizzes, error } = await supabaseClient
    .from('quizzes')
    .select('*')
    .eq('teacher_id', teacherId)
    .order('created_at', { ascending: false });

  if (error) throw error;

  const quizIds = (quizzes ?? []).map(q => q.id);
  let questionCounts: Record<string, number> = {};
  if (quizIds.length > 0) {
    const { data: questions } = await supabaseClient.from('questions').select('quiz_id').in('quiz_id', quizIds);
    questionCounts = (questions ?? []).reduce<Record<string, number>>((acc, question) => {
      acc[question.quiz_id] = (acc[question.quiz_id] ?? 0) + 1;
      return acc;
    }, {});
  }

  return (quizzes ?? []).map(q => ({
    id: q.id,
    teacher_id: q.teacher_id,
    title: q.title,
    description: q.description,
    duration_minutes: q.duration_minutes,
    is_published: q.is_published,
    created_at: q.created_at,
    updated_at: q.updated_at,
    question_count: questionCounts[q.id] ?? 0,
  }));
}

// Récupérer tous les quiz (admin)
export async function getAllQuizzes(): Promise<Quiz[]> {
  const supabaseClient = await getSupabaseClient();
  const { data: quizzes, error } = await supabaseClient
    .from('quizzes')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;

  const teacherIds = [...new Set((quizzes ?? []).map(q => q.teacher_id).filter(Boolean))];
  let teacherMap: Record<string, string> = {};
  if (teacherIds.length > 0) {
    const { data: profiles } = await supabaseClient.from('profiles').select('id, username').in('id', teacherIds);
    teacherMap = Object.fromEntries((profiles ?? []).map(profile => [profile.id, profile.username]));
  }

  const quizIds = (quizzes ?? []).map(q => q.id);
  let questionCounts: Record<string, number> = {};
  if (quizIds.length > 0) {
    const { data: questions } = await supabaseClient.from('questions').select('quiz_id').in('quiz_id', quizIds);
    questionCounts = (questions ?? []).reduce<Record<string, number>>((acc, question) => {
      acc[question.quiz_id] = (acc[question.quiz_id] ?? 0) + 1;
      return acc;
    }, {});
  }

  return (quizzes ?? []).map(q => ({
    id: q.id,
    teacher_id: q.teacher_id,
    title: q.title,
    description: q.description,
    duration_minutes: q.duration_minutes,
    is_published: q.is_published,
    created_at: q.created_at,
    updated_at: q.updated_at,
    teacher_username: teacherMap[q.teacher_id] ?? undefined,
    question_count: questionCounts[q.id] ?? 0,
  }));
}