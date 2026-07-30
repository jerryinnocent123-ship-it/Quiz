// app/login/page.tsx
import { LoginForm } from './LoginForm';

export const metadata = {
  title: 'Connexion – Plateforme Quiz',
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-4 dark:from-slate-900 dark:to-slate-800">
      <div className="w-full max-w-md">
        <LoginForm />
      </div>
    </div>
  );
}