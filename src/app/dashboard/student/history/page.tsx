import { getServerUser } from '@/services/auth-server.service';
import { getStudentAttempts } from '@/services/student.service';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export const dynamic = 'force-dynamic';

export default async function StudentHistoryPage() {
  const user = await getServerUser();
  if (!user || user.role !== 'student') redirect('/login');

  const attempts = await getStudentAttempts(user.id);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Historique</h2>
        <p className="text-muted-foreground">Consultez vos tentatives précédentes.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Mes tentatives</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Quiz</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Temps</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attempts.map(attempt => (
                <TableRow key={attempt.id}>
                  <TableCell>{attempt.quiz_title ?? '—'}</TableCell>
                  <TableCell>{attempt.score != null ? `${attempt.score}%` : '—'}</TableCell>
                  <TableCell>{attempt.time_spent_seconds ? `${Math.floor(attempt.time_spent_seconds / 60)} min` : '—'}</TableCell>
                  <TableCell>{new Date(attempt.started_at).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
