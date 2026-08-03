import { getServerUser } from '@/services/auth-server.service';
import { getAllProfiles } from '@/services/admin.service';
import { redirect } from 'next/navigation';
import { UserManagementPanel } from '@/components/admin/UserManagementPanel';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const user = await getServerUser();
  if (!user || user.role !== 'admin') redirect('/login');

  const profiles = await getAllProfiles();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Gestion des utilisateurs</h2>
        <p className="text-muted-foreground">Créez, modifiez et gérez les comptes administrateur, professeur et étudiant depuis l’application.</p>
      </div>

      <UserManagementPanel users={profiles.map(profile => ({
        id: profile.id,
        username: profile.username,
        email: profile.email,
        role: profile.role,
        is_active: profile.is_active,
        full_name: profile.full_name ?? null,
      }))} />
    </div>
  );
}
