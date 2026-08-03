import { getCurrentUser } from '@/services/auth-server.service';
import { getStudentStatistics } from '@/services/student.service';
import { getPublishedQuizzesForStudent } from '@/services/quiz.service';
import { getStudentAttempts } from '@/services/student.service';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { QuizList } from '@/components/dashboard/QuizList';
import { BookOpen, Award, Clock, BarChart3 } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function StudentDashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [stats, quizzes, attempts] = await Promise.all([
    getStudentStatistics(user.id),
    getPublishedQuizzesForStudent(),
    getStudentAttempts(user.id),
  ]);

  const lastAttempt = attempts.length > 0 ? attempts[0] : null;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Tableau de bord étudiant</h2>
        <p className="text-muted-foreground">Bienvenue, {user.username}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Quiz disponibles" value={quizzes.length} icon={BookOpen} />
        <StatsCard title="Quiz réalisés" value={stats.total_attempts ?? 0} icon={BarChart3} />
        <StatsCard
          title="Moyenne"
          value={stats.average_score ? `${Math.round(stats.average_score)}%` : 'N/A'}
          icon={Award}
        />
        <StatsCard
          title="Dernier score"
          value={lastAttempt?.score != null ? `${lastAttempt.score}%` : 'N/A'}
          description={lastAttempt ? `${lastAttempt.quiz_title}` : 'Aucun quiz terminé'}
          icon={Clock}
        />
      </div>

      <div className="space-y-4">
        <h3 className="text-2xl font-semibold">Quiz disponibles</h3>
        <QuizList quizzes={quizzes} role="student" />
      </div>

      {attempts.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-2xl font-semibold">Historique récent</h3>
          <div className="rounded-lg border">
            <table className="min-w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left">Quiz</th>
                  <th className="px-4 py-3 text-left">Score</th>
                  <th className="px-4 py-3 text-left">Temps</th>
                  <th className="px-4 py-3 text-left">Date</th>
                </tr>
              </thead>
              <tbody>
                {attempts.slice(0, 5).map(attempt => (
                  <tr key={attempt.id} className="border-t">
                    <td className="px-4 py-3">{attempt.quiz_title ?? 'Quiz'}</td>
                    <td className="px-4 py-3">
                      {attempt.score != null ? `${attempt.score}%` : 'En cours'}
                    </td>
                    <td className="px-4 py-3">
                      {attempt.time_spent_seconds != null
                        ? `${Math.floor(attempt.time_spent_seconds / 60)} min`
                        : '-'}
                    </td>
                    <td className="px-4 py-3">
                      {new Date(attempt.started_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}