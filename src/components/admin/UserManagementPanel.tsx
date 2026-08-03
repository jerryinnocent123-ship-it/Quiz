'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { createManagedUserAction, deleteManagedUserAction, resetManagedUserCodeAction, toggleManagedUserStatusAction, updateManagedUserAction } from '@/services/user-management.service';
import { toast } from 'sonner';

const userSchema = z.object({
  user_id: z.string().optional(),
  full_name: z.string().min(1, 'Le nom est requis'),
  email: z.string().email('Email invalide'),
  username: z.string().min(1, 'Le nom d’utilisateur est requis'),
  role: z.enum(['admin', 'teacher', 'student']),
  access_code: z.string().optional(),
  is_active: z.boolean().default(true),
});

type UserFormValues = z.infer<typeof userSchema>;

interface UserItem {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'teacher' | 'student';
  is_active: boolean;
  full_name?: string | null;
}

interface UserManagementPanelProps {
  users: UserItem[];
}

export function UserManagementPanel({ users }: UserManagementPanelProps) {
  const [open, setOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [pending, setPending] = useState(false);

  const form = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      full_name: '',
      email: '',
      username: '',
      role: 'student',
      access_code: '',
      is_active: true,
    },
  });

  const resetForm = () => {
    form.reset({
      full_name: '',
      email: '',
      username: '',
      role: 'student',
      access_code: '',
      is_active: true,
    });
    setEditingUser(null);
  };

  const handleOpenCreate = () => {
    resetForm();
    setOpen(true);
  };

  const handleOpenEdit = (user: UserItem) => {
    form.reset({
      user_id: user.id,
      full_name: user.full_name ?? '',
      email: user.email,
      username: user.username,
      role: user.role,
      access_code: '',
      is_active: user.is_active,
    });
    setEditingUser(user);
    setOpen(true);
  };

  const submitForm = form.handleSubmit(async (values) => {
    setPending(true);
    try {
      const formData = new FormData();
      if (editingUser) formData.set('user_id', editingUser.id);
      formData.set('full_name', values.full_name);
      formData.set('email', values.email);
      formData.set('username', values.username);
      formData.set('role', values.role);
      formData.set('is_active', String(values.is_active));
      if (values.access_code) formData.set('access_code', values.access_code);

      if (editingUser) {
        await updateManagedUserAction(formData);
        toast.success('Utilisateur mis à jour.');
      } else {
        await createManagedUserAction(formData);
        toast.success('Utilisateur créé.');
      }

      setOpen(false);
      resetForm();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Une erreur est survenue.');
    } finally {
      setPending(false);
    }
  });

  const handleResetCode = async (userId: string) => {
    setPending(true);
    try {
      const formData = new FormData();
      formData.set('user_id', userId);
      await resetManagedUserCodeAction(formData);
      toast.success('Code réinitialisé.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Une erreur est survenue.');
    } finally {
      setPending(false);
    }
  };

  const handleToggleStatus = async (user: UserItem) => {
    setPending(true);
    try {
      const formData = new FormData();
      formData.set('user_id', user.id);
      formData.set('is_active', String(!user.is_active));
      await toggleManagedUserStatusAction(formData);
      toast.success(user.is_active ? 'Utilisateur désactivé.' : 'Utilisateur activé.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Une erreur est survenue.');
    } finally {
      setPending(false);
    }
  };

  const handleDelete = async (userId: string) => {
    if (!window.confirm('Supprimer cet utilisateur ?')) return;
    setPending(true);
    try {
      const formData = new FormData();
      formData.set('user_id', userId);
      await deleteManagedUserAction(formData);
      toast.success('Utilisateur supprimé.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Une erreur est survenue.');
    } finally {
      setPending(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Utilisateurs</CardTitle>
        <Dialog open={open} onOpenChange={(value) => {
          setOpen(value);
          if (!value) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button onClick={handleOpenCreate}>Créer un utilisateur</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingUser ? 'Modifier l’utilisateur' : 'Créer un utilisateur'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={submitForm} className="space-y-4 text-black">
              <div className="space-y-2">
                <Label>Nom complet</Label>
                <Input {...form.register('full_name')} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" {...form.register('email')} />
              </div>
              <div className="space-y-2">
                <Label>Nom d’utilisateur</Label>
                <Input {...form.register('username')} />
              </div>
              <div className="space-y-2">
                <Label>Code d’accès</Label>
                <Input {...form.register('access_code')} />
              </div>
              <div className="space-y-2">
                <Label>Rôle</Label>
                <select {...form.register('role')} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  <option value="admin">Admin</option>
                  <option value="teacher">Professeur</option>
                  <option value="student">Étudiant</option>
                </select>
              </div>
              <div className="flex items-center justify-between">
                <Label>Actif</Label>
                <Switch checked={form.watch('is_active')} onCheckedChange={(checked) => form.setValue('is_active', checked)} />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
                <Button type="submit" disabled={pending}>{pending ? 'En cours…' : editingUser ? 'Enregistrer' : 'Créer'}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nom</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Rôle</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>{user.full_name ?? user.username}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell><Badge variant="secondary">{user.role}</Badge></TableCell>
                <TableCell><Badge variant={user.is_active ? 'default' : 'outline'}>{user.is_active ? 'Actif' : 'Inactif'}</Badge></TableCell>
                <TableCell className="space-x-2 text-right">
                  <Button variant="outline" size="sm" onClick={() => handleOpenEdit(user)}>Éditer</Button>
                  <Button variant="outline" size="sm" onClick={() => handleResetCode(user.id)}>Reset code</Button>
                  <Button variant="outline" size="sm" onClick={() => handleToggleStatus(user)}>{user.is_active ? 'Désactiver' : 'Activer'}</Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(user.id)}>Supprimer</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
