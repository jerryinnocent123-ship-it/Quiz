// app/dashboard/teacher/quizzes/new/page.tsx
import { getServerUser } from '@/services/auth-server.service';
import { redirect } from 'next/navigation';
import { QuizForm } from '@/components/quiz/QuizForm';

export const dynamic = 'force-dynamic';

export default async function NewQuizPage() {
  const user = await getServerUser();
  if (!user || user.role !== 'teacher') redirect('/login');

  return <QuizForm teacherId={user.id} />;
}