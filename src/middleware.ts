// src/middleware.ts
import { type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';
import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';

export async function middleware(request: NextRequest) {
  const supabaseResponse = await updateSession(request);

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  const url = request.nextUrl.clone();
  const publicPaths = ['/login', '/auth/callback'];

  if (publicPaths.some(path => url.pathname.startsWith(path))) {
    if (user && !userError) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();

      if (profile) {
        url.pathname = `/dashboard/${profile.role}`;
        return NextResponse.redirect(url);
      }
    }
    return supabaseResponse;
  }

  if (!user || userError) {
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('role, is_active')
    .eq('id', user.id)
    .maybeSingle();

  if (error || !profile || !profile.is_active) {
    await supabase.auth.signOut();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  const role = profile.role;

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