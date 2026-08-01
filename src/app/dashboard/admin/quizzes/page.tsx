import { getServerUser } from '@/services/auth-server.service';
import { getAllQuizzes } from '@/services/quiz.service';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export const dynamic = 'force-dynamic';

export default async function AdminQuizzesPage() {
  const user = await getServerUser();
  if (!user || user.role !== 'admin') redirect('/login');

  const quizzes = await getAllQuizzes();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Gestion des quiz</h2>
        <p className="text-muted-foreground">Liste complète des quiz de la plateforme.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quiz</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Titre</TableHead>
                <TableHead>Professeur</TableHead>
                <TableHead>Durée</TableHead>
                <TableHead>Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {quizzes.map(quiz => (
                <TableRow key={quiz.id}>
                  <TableCell>{quiz.title}</TableCell>
                  <TableCell>{quiz.teacher_username ?? '—'}</TableCell>
                  <TableCell>{quiz.duration_minutes} min</TableCell>
                  <TableCell>
                    <Badge variant={quiz.is_published ? 'default' : 'secondary'}>
                      {quiz.is_published ? 'Publié' : 'Brouillon'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
