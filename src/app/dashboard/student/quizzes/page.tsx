import { getServerUser } from '@/services/auth-server.service';
import { getPublishedQuizzesForStudent } from '@/services/quiz.service';
import { redirect } from 'next/navigation';
import { QuizList } from '@/components/dashboard/QuizList';

export const dynamic = 'force-dynamic';

export default async function StudentQuizzesPage() {
  const user = await getServerUser();
  if (!user || user.role !== 'student') redirect('/login');

  const quizzes = await getPublishedQuizzesForStudent();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Quiz disponibles</h2>
        <p className="text-muted-foreground">Sélectionnez un quiz publié pour commencer.</p>
      </div>

      <QuizList quizzes={quizzes} role="student" />
    </div>
  );
}
