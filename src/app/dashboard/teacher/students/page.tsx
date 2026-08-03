import { getServerUser } from '@/services/auth-server.service';
import { getTeacherStudents } from '@/services/teacher.service';
import { redirect } from 'next/navigation';
import { StudentManagementPanel } from '@/components/teacher/StudentManagementPanel';

export const dynamic = 'force-dynamic';

export default async function TeacherStudentsPage() {
  const user = await getServerUser();
  if (!user || user.role !== 'teacher') redirect('/login');

  const students = await getTeacherStudents(user.id);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Mes étudiants</h2>
        <p className="text-muted-foreground">Créez et gérez les étudiants qui vous sont assignés.</p>
      </div>

      <StudentManagementPanel students={students.map(student => ({
        profile_id: student.profile_id,
        username: student.username,
        email: student.email,
        is_active: student.is_active,
        full_name: student.full_name ?? null,
      }))} />
    </div>
  );
}
