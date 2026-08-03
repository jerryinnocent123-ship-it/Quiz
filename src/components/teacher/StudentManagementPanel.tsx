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
import { toast } from 'sonner';
import { createStudentForTeacherAction, deleteStudentForTeacherAction, resetStudentCodeForTeacherAction, toggleStudentStatusForTeacherAction, updateStudentForTeacherAction } from '@/services/user-management.service';

const studentSchema = z.object({
  user_id: z.string().optional(),
  full_name: z.string().min(1, 'Le nom est requis'),
  email: z.string().email('Email invalide'),
  username: z.string().min(1, 'Le nom d’utilisateur est requis'),
  access_code: z.string().optional(),
  is_active: z.boolean().default(true),
});

type StudentFormValues = z.infer<typeof studentSchema>;

interface StudentItem {
  profile_id: string;
  username: string;
  email: string;
  is_active: boolean;
  full_name?: string | null;
}

interface StudentManagementPanelProps {
  students: StudentItem[];
}

export function StudentManagementPanel({ students }: StudentManagementPanelProps) {
  const [open, setOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentItem | null>(null);
  const [pending, setPending] = useState(false);

  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      full_name: '',
      email: '',
      username: '',
      access_code: '',
      is_active: true,
    },
  });

  const resetForm = () => {
    form.reset({
      full_name: '',
      email: '',
      username: '',
      access_code: '',
      is_active: true,
    });
    setEditingStudent(null);
  };

  const handleOpenCreate = () => {
    resetForm();
    setOpen(true);
  };

  const handleOpenEdit = (student: StudentItem) => {
    form.reset({
      user_id: student.profile_id,
      full_name: student.full_name ?? '',
      email: student.email,
      username: student.username,
      access_code: '',
      is_active: student.is_active,
    });
    setEditingStudent(student);
    setOpen(true);
  };

  const submitForm = form.handleSubmit(async (values) => {
    setPending(true);
    try {
      const formData = new FormData();
      if (editingStudent) formData.set('user_id', editingStudent.profile_id);
      formData.set('full_name', values.full_name);
      formData.set('email', values.email);
      formData.set('username', values.username);
      formData.set('is_active', String(values.is_active));
      if (values.access_code) formData.set('access_code', values.access_code);

      if (editingStudent) {
        await updateStudentForTeacherAction(formData);
        toast.success('Étudiant mis à jour.');
      } else {
        await createStudentForTeacherAction(formData);
        toast.success('Étudiant créé.');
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
      await resetStudentCodeForTeacherAction(formData);
      toast.success('Code réinitialisé.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Une erreur est survenue.');
    } finally {
      setPending(false);
    }
  };

  const handleToggleStatus = async (student: StudentItem) => {
    setPending(true);
    try {
      const formData = new FormData();
      formData.set('user_id', student.profile_id);
      formData.set('is_active', String(!student.is_active));
      await toggleStudentStatusForTeacherAction(formData);
      toast.success(student.is_active ? 'Étudiant désactivé.' : 'Étudiant activé.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Une erreur est survenue.');
    } finally {
      setPending(false);
    }
  };

  const handleDelete = async (userId: string) => {
    if (!window.confirm('Supprimer cet étudiant ?')) return;
    setPending(true);
    try {
      const formData = new FormData();
      formData.set('user_id', userId);
      await deleteStudentForTeacherAction(formData);
      toast.success('Étudiant supprimé.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Une erreur est survenue.');
    } finally {
      setPending(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Mes étudiants</CardTitle>
        <Dialog open={open} onOpenChange={(value) => {
          setOpen(value);
          if (!value) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button onClick={handleOpenCreate}>Créer un étudiant</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingStudent ? 'Modifier l’étudiant' : 'Créer un étudiant'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={submitForm} className="space-y-4">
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
              <div className="flex items-center justify-between">
                <Label>Actif</Label>
                <Switch checked={form.watch('is_active')} onCheckedChange={(checked) => form.setValue('is_active', checked)} />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
                <Button type="submit" disabled={pending}>{pending ? 'En cours…' : editingStudent ? 'Enregistrer' : 'Créer'}</Button>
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
              <TableHead>Statut</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map((student) => (
              <TableRow key={student.profile_id}>
                <TableCell>{student.full_name ?? student.username}</TableCell>
                <TableCell>{student.email}</TableCell>
                <TableCell><Badge variant={student.is_active ? 'default' : 'outline'}>{student.is_active ? 'Actif' : 'Inactif'}</Badge></TableCell>
                <TableCell className="space-x-2 text-right">
                  <Button variant="outline" size="sm" onClick={() => handleOpenEdit(student)}>Éditer</Button>
                  <Button variant="outline" size="sm" onClick={() => handleResetCode(student.profile_id)}>Reset code</Button>
                  <Button variant="outline" size="sm" onClick={() => handleToggleStatus(student)}>{student.is_active ? 'Désactiver' : 'Activer'}</Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(student.profile_id)}>Supprimer</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
