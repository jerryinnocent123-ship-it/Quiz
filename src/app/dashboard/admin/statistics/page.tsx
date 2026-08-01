import { getServerUser } from '@/services/auth-server.service';
import { getAdminStatistics } from '@/services/admin.service';
import { redirect } from 'next/navigation';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { Users, BookOpen, GraduationCap, Activity } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminStatisticsPage() {
  const user = await getServerUser();
  if (!user || user.role !== 'admin') redirect('/login');

  const stats = await getAdminStatistics();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold">Statistiques</h2>
        <p className="text-muted-foreground">Indicateurs globaux de la plateforme.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Étudiants" value={stats.total_students ?? 0} icon={GraduationCap} />
        <StatsCard title="Professeurs" value={stats.total_teachers ?? 0} icon={Users} />
        <StatsCard title="Quiz" value={stats.total_quizzes ?? 0} icon={BookOpen} />
        <StatsCard title="Tentatives" value={stats.total_attempts ?? 0} icon={Activity} />
      </div>
    </div>
  );
}
