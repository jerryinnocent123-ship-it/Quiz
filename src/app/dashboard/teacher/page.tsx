import { getCurrentUser } from '@/services/auth-server.service';
import { getTeacherStatistics } from '@/services/teacher.service';
import { getTeacherQuizzes } from '@/services/quiz.service';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { QuizList } from '@/components/dashboard/QuizList';
import { BookOpen, Users, BarChart3, Clock } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function TeacherDashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [stats, quizzes] = await Promise.all([
    getTeacherStatistics(user.id),
    getTeacherQuizzes(user.id),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Tableau de bord professeur</h2>
        <p className="text-muted-foreground">Bienvenue, {user.username}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Quiz créés" value={stats.total_quizzes ?? 0} icon={BookOpen} />
        <StatsCard title="Étudiants" value={stats.total_students ?? 0} icon={Users} />
        <StatsCard title="Tentatives totales" value={stats.total_attempts ?? 0} icon={BarChart3} />
        <StatsCard title="Score moyen global" value={stats.overall_average_score ? `${Math.round(stats.overall_average_score)}%` : 'N/A'} icon={Clock} />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-semibold">Mes quiz</h3>
          <Link href="/dashboard/teacher/quizzes" className="text-sm text-blue-600 hover:underline">
            Gérer tous les quiz
          </Link>
        </div>
        <QuizList quizzes={quizzes} role="teacher" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href="/dashboard/teacher/students"
          className="rounded-lg border bg-card p-6 transition-shadow hover:shadow-md"
        >
          <h3 className="text-lg font-semibold">Mes étudiants</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Gérer vos étudiants, consulter leurs résultats.
          </p>
        </Link>
        <Link
          href="/dashboard/teacher/codes"
          className="rounded-lg border bg-card p-6 transition-shadow hover:shadow-md"
        >
          <h3 className="text-lg font-semibold">Codes d’accès</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Créer des codes pour vos étudiants.
          </p>
        </Link>
      </div>
    </div>
  );
}