'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { logout } from '@/services/auth.service';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  GraduationCap,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';

interface SidebarProps {
  role: 'admin' | 'teacher' | 'student';
  username: string;
}

export function Sidebar({ role, username }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const adminLinks = [
    { href: '/dashboard/admin', label: 'Tableau de bord', icon: LayoutDashboard },
    { href: '/dashboard/admin/users', label: 'Utilisateurs', icon: Users },
    { href: '/dashboard/admin/quizzes', label: 'Quiz', icon: BookOpen },
    { href: '/dashboard/admin/statistics', label: 'Statistiques', icon: BarChart3 },
    { href: '/dashboard/admin/settings', label: 'Paramètres', icon: Settings },
  ];

  const teacherLinks = [
    { href: '/dashboard/teacher', label: 'Tableau de bord', icon: LayoutDashboard },
    { href: '/dashboard/teacher/students', label: 'Mes étudiants', icon: GraduationCap },
    { href: '/dashboard/teacher/quizzes', label: 'Mes quiz', icon: BookOpen },
    { href: '/dashboard/teacher/codes', label: 'Codes d’accès', icon: Settings },
  ];

  const studentLinks = [
    { href: '/dashboard/student', label: 'Accueil', icon: LayoutDashboard },
    { href: '/dashboard/student/quizzes', label: 'Quiz disponibles', icon: BookOpen },
    { href: '/dashboard/student/history', label: 'Historique', icon: BarChart3 },
  ];

  const links = role === 'admin' ? adminLinks : role === 'teacher' ? teacherLinks : studentLinks;

  return (
    <>
      {/* Bouton mobile */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed left-4 top-4 z-50 rounded-md border bg-white p-2 shadow-md md:hidden"
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Overlay mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-gray-900 text-white transition-transform md:static md:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-center border-b border-gray-700">
          <h1 className="text-xl font-bold">QuizMaster</h1>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <p className="mb-4 text-sm text-gray-400">Connecté en tant que <strong>{username}</strong> ({role})</p>
          <nav className="space-y-1">
            {links.map(link => {
              const Icon = link.icon;
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                    active ? 'bg-gray-700 text-white' : 'text-gray-300 hover:bg-gray-700'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-gray-700 p-4">
          <Button
            variant="ghost"
            className="w-full justify-start text-gray-300 hover:bg-gray-700 hover:text-white"
            onClick={handleLogout}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Déconnexion
          </Button>
        </div>
      </aside>
    </>
  );
}