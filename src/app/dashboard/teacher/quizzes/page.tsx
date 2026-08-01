// app/dashboard/teacher/quizzes/page.tsx
import { getServerUser } from '@/services/auth-server.service';
import { getTeacherQuizzes } from '@/services/quiz.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { BookOpen } from 'lucide-react';
import { TeacherQuizzesClient } from './TeacherQuizzesClient';

export const dynamic = 'force-dynamic';

export default async function TeacherQuizzesPage() {
  const user = await getServerUser();
  if (!user || user.role !== 'teacher') redirect('/login');

  const quizzes = await getTeacherQuizzes(user.id);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Mes quiz</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">Gérez vos quiz, publiez-les et consultez leurs résultats.</p>
        </div>
        <Button >
          <Link href="/dashboard/teacher/quizzes/new">Créer un quiz</Link>
        </Button>
      </div>

      {quizzes.length === 0 ? (
        <Card className="border-dashed">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BookOpen className="h-5 w-5" /> Aucun quiz pour le moment
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600 dark:text-slate-300">
            Créez votre premier quiz pour le publier et le rendre disponible aux étudiants.
          </CardContent>
        </Card>
      ) : (
        <TeacherQuizzesClient quizzes={quizzes} />
      )}
    </div>
  );
}