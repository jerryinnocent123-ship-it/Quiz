import { getAdminStatistics } from '@/services/admin.service';
import { getAllQuizzes } from '@/services/quiz.service';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { QuizList } from '@/components/dashboard/QuizList';
import { Users, BookOpen, Activity, GraduationCap } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const stats = await getAdminStatistics();
  const quizzes = await getAllQuizzes();

  const recentQuizzes = quizzes.slice(0, 5);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Tableau de bord administrateur</h2>
        <p className="text-muted-foreground">Vue d’ensemble de la plateforme</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Étudiants"
          value={stats.total_students ?? 0}
          icon={GraduationCap}
        />
        <StatsCard
          title="Professeurs"
          value={stats.total_teachers ?? 0}
          icon={Users}
        />
        <StatsCard
          title="Total Quiz"
          value={stats.total_quizzes ?? 0}
          icon={BookOpen}
        />
        <StatsCard
          title="Activité récente (7j)"
          value={stats.recent_activity ?? 0}
          icon={Activity}
          description="actions enregistrées"
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-semibold">Derniers quiz créés</h3>
          <Link href="/dashboard/admin/quizzes" className="text-sm text-blue-600 hover:underline">
            Voir tous les quiz
          </Link>
        </div>
        <QuizList quizzes={recentQuizzes} role="admin" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href="/dashboard/admin/users"
          className="rounded-lg border bg-card p-6 transition-shadow hover:shadow-md"
        >
          <h3 className="text-lg font-semibold">Gérer les utilisateurs</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Ajouter, modifier ou désactiver des professeurs et des étudiants.
          </p>
        </Link>
        <Link
          href="/dashboard/admin/settings"
          className="rounded-lg border bg-card p-6 transition-shadow hover:shadow-md"
        >
          <h3 className="text-lg font-semibold">Paramètres du site</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Configurer les paramètres généraux de la plateforme.
          </p>
        </Link>
      </div>
    </div>
  );
}