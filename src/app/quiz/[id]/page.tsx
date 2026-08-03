// app/quiz/[id]/page.tsx
import { notFound, redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/services/auth-server.service';
import { QuizPlayer } from '@/components/quiz/QuizPlayer';
import type { Question } from '@/services/question.service';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function QuizPage({ params }: PageProps) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.role !== 'student') redirect(`/dashboard/${user.role}`);

  const supabase = await createSupabaseServerClient();

  // Vérifier que le quiz existe et est publié
  const { data: quiz, error: quizError } = await supabase
    .from('quizzes')
    .select('id, title, duration_minutes, is_published, teacher_id')
    .eq('id', id)
    .single();

  if (quizError || !quiz || !quiz.is_published) notFound();

  // Récupérer les questions et les choix
  const { data: questions, error: questionsError } = await supabase
    .from('questions')
    .select(`*, choices(*)`)
    .eq('quiz_id', quiz.id)
    .order('order_index', { ascending: true });

  if (questionsError) throw questionsError;

  const formattedQuestions: Question[] = (questions as any[]).map(q => ({
    id: q.id,
    quiz_id: q.quiz_id,
    question_text: q.question_text,
    explanation: q.explanation,
    order_index: q.order_index,
    choices: (q.choices as any[]).sort((a, b) => a.order_index - b.order_index).map(c => ({
      id: c.id,
      question_id: c.question_id,
      choice_text: c.choice_text,
      is_correct: c.is_correct,
      order_index: c.order_index,
    })),
  }));

  return (
    <QuizPlayer
      quizId={quiz.id}
      quizTitle={quiz.title}
      durationMinutes={quiz.duration_minutes}
      questions={formattedQuestions}
      studentId={user.id}
    />
  );
}