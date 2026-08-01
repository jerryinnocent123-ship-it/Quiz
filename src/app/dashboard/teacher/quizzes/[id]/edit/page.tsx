import { getServerUser } from '@/services/auth-server.service';
import { redirect, notFound } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { QuizForm } from '@/components/quiz/QuizForm';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: { id: string };
}

export default async function EditQuizPage({ params }: PageProps) {
  const user = await getServerUser();
  if (!user || user.role !== 'teacher') redirect('/login');

  const supabase = await createSupabaseServerClient();
  const { data: quiz, error } = await supabase
    .from('quizzes')
    .select('id, teacher_id')
    .eq('id', params.id)
    .single();

  if (error || !quiz || quiz.teacher_id !== user.id) notFound();

  return <QuizForm teacherId={user.id} quizId={params.id} />;
}
