import { getServerUser } from '@/services/auth-server.service';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function TeacherQuizDetailPage({ params }: PageProps) {
  const { id } = await params;
  const user = await getServerUser();
  if (!user || user.role !== 'teacher') redirect('/login');

  const supabase = await createSupabaseServerClient();
  const { data: quiz, error } = await supabase
    .from('quizzes')
    .select('id, title, description, duration_minutes, is_published, teacher_id')
    .eq('id', id)
    .single();

  if (error || !quiz || quiz.teacher_id !== user.id) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{quiz.title}</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">Détails du quiz et statut de publication.</p>
      </div>
    </div>
  );
}
