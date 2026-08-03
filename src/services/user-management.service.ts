'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getServerUser } from '@/services/auth-server.service';

export type ManagedRole = 'admin' | 'teacher' | 'student';

interface BaseUserPayload {
  full_name: string;
  email: string;
  username: string;
  access_code: string;
  is_active: boolean;
}

interface ManagedUserPayload extends BaseUserPayload {
  role: ManagedRole;
}

interface TeacherStudentPayload extends BaseUserPayload {}

function normalizeUsername(username: string, email: string) {
  const fromEmail = email.split('@')[0]?.toLowerCase().replace(/[^a-z0-9._-]+/g, '') || 'user';
  const base = username.trim() || fromEmail;
  return base.replace(/[^a-z0-9._-]+/g, '').slice(0, 40) || fromEmail;
}

function generateAccessCode() {
  return Math.random().toString(36).slice(2, 10).toUpperCase();
}

function getFormString(formData: FormData, key: string) {
  return formData.get(key)?.toString().trim() ?? '';
}

function getFormBoolean(formData: FormData, key: string) {
  return formData.get(key) === 'on' || formData.get(key) === 'true';
}

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) return null;

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

async function ensureProfileRow(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  profileId: string,
  payload: {
    email: string;
    username: string;
    role: ManagedRole;
    is_active: boolean;
    full_name?: string;
  }
) {
  const basePayload = {
    id: profileId,
    email: payload.email,
    username: payload.username,
    role: payload.role,
    is_active: payload.is_active,
  };

  const payloadWithFullName = payload.full_name
    ? { ...basePayload, full_name: payload.full_name }
    : basePayload;

  const { error } = await supabase.from('profiles').insert(payloadWithFullName);

  if (!error) return;

  if (error.message?.includes('full_name') || error.message?.includes('does not exist')) {
    const { error: fallbackError } = await supabase.from('profiles').insert(basePayload);
    if (!fallbackError) return;
  }

  throw error;
}

async function updateProfileRow(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  profileId: string,
  payload: {
    email?: string;
    username?: string;
    role?: ManagedRole;
    is_active?: boolean;
    full_name?: string;
  }
) {
  const basePayload = {
    ...(payload.email ? { email: payload.email } : {}),
    ...(payload.username ? { username: payload.username } : {}),
    ...(payload.role ? { role: payload.role } : {}),
    ...(payload.is_active !== undefined ? { is_active: payload.is_active } : {}),
  };

  const payloadWithFullName = payload.full_name !== undefined
    ? { ...basePayload, full_name: payload.full_name }
    : basePayload;

  const { error } = await supabase.from('profiles').update(payloadWithFullName).eq('id', profileId);

  if (!error) return;

  if (error.message?.includes('full_name') || error.message?.includes('does not exist')) {
    const { error: fallbackError } = await supabase.from('profiles').update(basePayload).eq('id', profileId);
    if (!fallbackError) return;
  }

  throw error;
}

async function createAuthUser(email: string, password: string, role: ManagedRole, username: string) {
  const supabase = await createSupabaseServerClient();
  const adminClient = getAdminClient();

  if (adminClient) {
    const { data: adminData, error: adminError } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { role, username },
    });

    if (!adminError && adminData.user?.id) {
      return { authUserId: adminData.user.id, supabase };
    }
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { role, username },
    },
  });

  if (error) throw error;

  if (!data.user?.id) throw new Error('Impossible de créer le compte utilisateur.');

  return { authUserId: data.user.id, supabase };
}

async function resetAuthPassword(userId: string, newPassword: string) {
  const adminClient = getAdminClient();
  if (!adminClient) {
    throw new Error('La réinitialisation du mot de passe n’est pas disponible sans clé de service.');
  }

  const { error } = await adminClient.auth.admin.updateUserById(userId, { password: newPassword });
  if (error) throw error;
}

async function deleteAuthUser(userId: string) {
  const adminClient = getAdminClient();
  if (!adminClient) return;

  await adminClient.auth.admin.deleteUser(userId);
}

export async function createManagedUserAction(formData: FormData) {
  const currentUser = await getServerUser();
  if (!currentUser || (currentUser.role !== 'admin' && currentUser.role !== 'teacher')) {
    throw new Error('Vous n’êtes pas autorisé à créer des utilisateurs.');
  }

  const full_name = getFormString(formData, 'full_name');
  const email = getFormString(formData, 'email');
  const username = normalizeUsername(getFormString(formData, 'username'), email);
  const access_code = getFormString(formData, 'access_code') || generateAccessCode();
  const is_active = getFormBoolean(formData, 'is_active');
  const role = (getFormString(formData, 'role') || 'student') as ManagedRole;
  const teacher_id = currentUser.role === 'teacher' ? currentUser.id : undefined;

  if (!email.includes('@')) {
    throw new Error('L’adresse e-mail est invalide.');
  }

  const authEmail = `${username}@internal.quiz`;
  const { authUserId, supabase } = await createAuthUser(authEmail, access_code, role, username);

  try {
    await ensureProfileRow(supabase, authUserId, {
      email,
      username,
      role,
      is_active,
      full_name,
    });

    if (teacher_id) {
      const { error: assignmentError } = await supabase.from('students').insert({
        profile_id: authUserId,
        teacher_id,
      });
      if (assignmentError) throw assignmentError;
    }
  } catch (error) {
    await deleteAuthUser(authUserId);
    throw error;
  }

  revalidatePath('/dashboard/admin/users');
  revalidatePath('/dashboard/teacher/students');
}

export async function createStudentForTeacherAction(formData: FormData) {
  const currentUser = await getServerUser();
  if (!currentUser || currentUser.role !== 'teacher') {
    throw new Error('Vous n’êtes pas autorisé à créer un étudiant.');
  }

  const full_name = getFormString(formData, 'full_name');
  const email = getFormString(formData, 'email');
  const username = normalizeUsername(getFormString(formData, 'username'), email);
  const access_code = getFormString(formData, 'access_code') || generateAccessCode();
  const is_active = getFormBoolean(formData, 'is_active');

  if (!email.includes('@')) {
    throw new Error('L’adresse e-mail est invalide.');
  }

  const authEmail = `${username}@internal.quiz`;
  const { authUserId, supabase } = await createAuthUser(authEmail, access_code, 'student', username);

  try {
    await ensureProfileRow(supabase, authUserId, {
      email,
      username,
      role: 'student',
      is_active,
      full_name,
    });

    const { error: assignmentError } = await supabase.from('students').insert({
      profile_id: authUserId,
      teacher_id: currentUser.id,
    });
    if (assignmentError) throw assignmentError;
  } catch (error) {
    await deleteAuthUser(authUserId);
    throw error;
  }

  revalidatePath('/dashboard/teacher/students');
}

export async function updateManagedUserAction(formData: FormData) {
  const currentUser = await getServerUser();
  if (!currentUser || currentUser.role !== 'admin') {
    throw new Error('Vous n’êtes pas autorisé à modifier cet utilisateur.');
  }

  const userId = getFormString(formData, 'user_id');
  const full_name = getFormString(formData, 'full_name');
  const email = getFormString(formData, 'email');
  const username = normalizeUsername(getFormString(formData, 'username'), email);
  const role = (getFormString(formData, 'role') || 'student') as ManagedRole;
  const is_active = getFormBoolean(formData, 'is_active');

  const supabase = await createSupabaseServerClient();
  await updateProfileRow(supabase, userId, {
    email,
    username,
    role,
    is_active,
    full_name,
  });

  revalidatePath('/dashboard/admin/users');
}

export async function updateStudentForTeacherAction(formData: FormData) {
  const currentUser = await getServerUser();
  if (!currentUser || currentUser.role !== 'teacher') {
    throw new Error('Vous n’êtes pas autorisé à modifier cet étudiant.');
  }

  const userId = getFormString(formData, 'user_id');
  const full_name = getFormString(formData, 'full_name');
  const email = getFormString(formData, 'email');
  const username = normalizeUsername(getFormString(formData, 'username'), email);
  const is_active = getFormBoolean(formData, 'is_active');

  const supabase = await createSupabaseServerClient();

  const { data: link, error: linkError } = await supabase
    .from('students')
    .select('profile_id')
    .eq('profile_id', userId)
    .eq('teacher_id', currentUser.id)
    .maybeSingle();

  if (linkError || !link) {
    throw new Error('Cet étudiant ne peut pas être modifié par votre profil.');
  }

  await updateProfileRow(supabase, userId, {
    email,
    username,
    is_active,
    full_name,
  });

  revalidatePath('/dashboard/teacher/students');
}

export async function deleteManagedUserAction(formData: FormData) {
  const currentUser = await getServerUser();
  if (!currentUser || currentUser.role !== 'admin') {
    throw new Error('Vous n’êtes pas autorisé à supprimer cet utilisateur.');
  }

  const userId = getFormString(formData, 'user_id');
  const supabase = await createSupabaseServerClient();

  await supabase.from('profiles').delete().eq('id', userId);
  await deleteAuthUser(userId);

  revalidatePath('/dashboard/admin/users');
}

export async function deleteStudentForTeacherAction(formData: FormData) {
  const currentUser = await getServerUser();
  if (!currentUser || currentUser.role !== 'teacher') {
    throw new Error('Vous n’êtes pas autorisé à supprimer cet étudiant.');
  }

  const userId = getFormString(formData, 'user_id');
  const supabase = await createSupabaseServerClient();

  const { data: link, error: linkError } = await supabase
    .from('students')
    .select('profile_id')
    .eq('profile_id', userId)
    .eq('teacher_id', currentUser.id)
    .maybeSingle();

  if (linkError || !link) {
    throw new Error('Cet étudiant ne peut pas être supprimé par votre profil.');
  }

  await supabase.from('students').delete().eq('profile_id', userId).eq('teacher_id', currentUser.id);
  await supabase.from('profiles').delete().eq('id', userId);
  await deleteAuthUser(userId);

  revalidatePath('/dashboard/teacher/students');
}

export async function toggleManagedUserStatusAction(formData: FormData) {
  const currentUser = await getServerUser();
  if (!currentUser || currentUser.role !== 'admin') {
    throw new Error('Vous n’êtes pas autorisé à modifier ce statut.');
  }

  const userId = getFormString(formData, 'user_id');
  const is_active = getFormBoolean(formData, 'is_active');
  const supabase = await createSupabaseServerClient();

  await updateProfileRow(supabase, userId, { is_active });
  revalidatePath('/dashboard/admin/users');
}

export async function toggleStudentStatusForTeacherAction(formData: FormData) {
  const currentUser = await getServerUser();
  if (!currentUser || currentUser.role !== 'teacher') {
    throw new Error('Vous n’êtes pas autorisé à modifier ce statut.');
  }

  const userId = getFormString(formData, 'user_id');
  const is_active = getFormBoolean(formData, 'is_active');
  const supabase = await createSupabaseServerClient();

  const { data: link, error: linkError } = await supabase
    .from('students')
    .select('profile_id')
    .eq('profile_id', userId)
    .eq('teacher_id', currentUser.id)
    .maybeSingle();

  if (linkError || !link) {
    throw new Error('Cet étudiant ne peut pas être modifié par votre profil.');
  }

  await updateProfileRow(supabase, userId, { is_active });
  revalidatePath('/dashboard/teacher/students');
}

export async function resetManagedUserCodeAction(formData: FormData) {
  const currentUser = await getServerUser();
  if (!currentUser || currentUser.role !== 'admin') {
    throw new Error('Vous n’êtes pas autorisé à réinitialiser ce code.');
  }

  const userId = getFormString(formData, 'user_id');
  const newCode = getFormString(formData, 'access_code') || generateAccessCode();
  const supabase = await createSupabaseServerClient();

  const { data: profile, error: profileError } = await supabase.from('profiles').select('username').eq('id', userId).maybeSingle();
  if (profileError || !profile) throw new Error('Profil introuvable');

  await resetAuthPassword(userId, newCode);
  revalidatePath('/dashboard/admin/users');
}

export async function resetStudentCodeForTeacherAction(formData: FormData) {
  const currentUser = await getServerUser();
  if (!currentUser || currentUser.role !== 'teacher') {
    throw new Error('Vous n’êtes pas autorisé à réinitialiser ce code.');
  }

  const userId = getFormString(formData, 'user_id');
  const newCode = getFormString(formData, 'access_code') || generateAccessCode();
  const supabase = await createSupabaseServerClient();

  const { data: link, error: linkError } = await supabase
    .from('students')
    .select('profile_id')
    .eq('profile_id', userId)
    .eq('teacher_id', currentUser.id)
    .maybeSingle();

  if (linkError || !link) {
    throw new Error('Cet étudiant ne peut pas être modifié par votre profil.');
  }

  await resetAuthPassword(userId, newCode);
  revalidatePath('/dashboard/teacher/students');
}
