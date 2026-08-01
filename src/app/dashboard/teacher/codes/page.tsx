import { getServerUser } from '@/services/auth-server.service';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const dynamic = 'force-dynamic';

export default async function TeacherCodesPage() {
  const user = await getServerUser();
  if (!user || user.role !== 'teacher') redirect('/login');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Codes d&apos;accès</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">Cette vue prépare la gestion des codes d&apos;accès pour vos étudiants.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Gestion des codes</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600 dark:text-slate-300">
          Les codes d&apos;accès peuvent être générés et réinitialisés depuis cette section une fois la logique de création d&apos;utilisateur complétée.
        </CardContent>
      </Card>
    </div>
  );
}
