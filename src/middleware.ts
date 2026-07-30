// src/middleware.ts
import { type NextRequest } from 'next/server';
import { updateSession } from '@/utils/supabase/middleware';
import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';

export async function middleware(request: NextRequest) {
  // 1. Rafraîchir la session et préparer la réponse de base
  const supabaseResponse = await updateSession(request);

  // 2. Créer un client serveur pour interroger le profil
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            request.cookies.set(name, value)
          );
          // On ne touche pas à la réponse ici, updateSession l'a déjà fait
        },
      },
    }
  );

  // 3. Récupérer la session
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const url = request.nextUrl.clone();

  // Chemins publics
  const publicPaths = ['/login', '/auth/callback'];
  if (publicPaths.some(path => url.pathname.startsWith(path))) {
    if (session) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single();

      if (profile) {
        url.pathname = `/dashboard/${profile.role}`;
        return NextResponse.redirect(url);
      }
    }
    return supabaseResponse; // Laisse passer la réponse de session
  }

  // 4. Routes protégées
  if (!session) {
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('role, is_active')
    .eq('id', session.user.id)
    .single();

  if (error || !profile || !profile.is_active) {
    await supabase.auth.signOut();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  const role = profile.role;

  // Protection par rôle : empêcher les accès croisés
  if (url.pathname.startsWith('/dashboard/admin') && role !== 'admin') {
    url.pathname = `/dashboard/${role}`;
    return NextResponse.redirect(url);
  }
  if (url.pathname.startsWith('/dashboard/teacher') && role !== 'teacher') {
    url.pathname = `/dashboard/${role}`;
    return NextResponse.redirect(url);
  }
  if (url.pathname.startsWith('/dashboard/student') && role !== 'student') {
    url.pathname = `/dashboard/${role}`;
    return NextResponse.redirect(url);
  }

  // Redirection automatique depuis /dashboard vers le dashboard du rôle
  if (url.pathname === '/dashboard') {
    url.pathname = `/dashboard/${role}`;
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};