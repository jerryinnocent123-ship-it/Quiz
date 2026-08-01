// app/dashboard/layout.tsx
import { Sidebar } from '@/components/dashboard/Sidebar';
import { getServerUser } from '@/services/auth-server.service';
import { redirect } from 'next/navigation';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  console.log('🧭 DashboardLayout: checking server user');
  const user = await getServerUser();
  console.log('🧭 DashboardLayout: server user', user ? { role: user.role, email: user.email } : null);
  if (!user) redirect('/login');

  return (
    <div className="flex min-h-screen">
      <Sidebar role={user.role} username={user.username} />
      <main className="flex-1 overflow-auto p-6 md:p-8">{children}</main>
    </div>
  );
}