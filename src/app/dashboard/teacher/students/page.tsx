import { getServerUser } from '@/services/auth-server.service';
import { getTeacherStudents } from '@/services/teacher.service';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export const dynamic = 'force-dynamic';

export default async function TeacherStudentsPage() {
  const user = await getServerUser();
  if (!user || user.role !== 'teacher') redirect('/login');

  const students = await getTeacherStudents(user.id);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Mes étudiants</h2>
        <p className="text-muted-foreground">Liste des étudiants associés à votre profil.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Étudiants</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom d&apos;utilisateur</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map(student => (
                <TableRow key={student.profile_id}>
                  <TableCell>{student.username}</TableCell>
                  <TableCell>{student.email}</TableCell>
                  <TableCell>
                    <Badge variant={student.is_active ? 'default' : 'outline'}>
                      {student.is_active ? 'Actif' : 'Inactif'}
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
