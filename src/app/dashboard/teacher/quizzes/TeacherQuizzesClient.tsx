'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { deleteQuiz, toggleQuizPublished } from '@/services/quiz-crud.service';

interface QuizItem {
  id: string;
  title: string;
  description: string | null;
  duration_minutes: number;
  is_published: boolean;
  question_count?: number;
}

interface TeacherQuizzesClientProps {
  quizzes: QuizItem[];
}

export function TeacherQuizzesClient({ quizzes }: TeacherQuizzesClientProps) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);

  const handleTogglePublished = async (quiz: QuizItem) => {
    try {
      setPendingId(quiz.id);
      await toggleQuizPublished(quiz.id, !quiz.is_published);
      toast.success(quiz.is_published ? 'Quiz dépublié avec succès.' : 'Quiz publié avec succès.');
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Impossible de modifier le statut du quiz.';
      toast.error(message);
    } finally {
      setPendingId(null);
    }
  };

  const handleDelete = async (quizId: string) => {
    const confirmed = window.confirm('Supprimer ce quiz ? Cette action est irréversible.');
    if (!confirmed) return;

    try {
      setPendingId(quizId);
      await deleteQuiz(quizId);
      toast.success('Quiz supprimé avec succès.');
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Impossible de supprimer le quiz.';
      toast.error(message);
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {quizzes.map(quiz => (
        <Card key={quiz.id} className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg text-slate-900 dark:text-slate-100">{quiz.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
            <p>{quiz.description ?? 'Aucune description'}</p>
            <div className="flex items-center justify-between">
              <span>{quiz.duration_minutes} min</span>
              <span className={quiz.is_published ? 'text-emerald-600' : 'text-amber-600'}>
                {quiz.is_published ? 'Publié' : 'Brouillon'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{quiz.question_count ?? 0} questions</span>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Link href={`/dashboard/teacher/quizzes/${quiz.id}/edit`} className="inline-flex h-7 items-center rounded-[min(var(--radius-md),12px)] border border-border bg-background px-2.5 text-[0.8rem] font-medium text-foreground transition-colors hover:bg-muted hover:text-foreground">
                Modifier
              </Link>
              <Button size="sm" variant="secondary" onClick={() => handleTogglePublished(quiz)} disabled={pendingId === quiz.id}>
                {pendingId === quiz.id ? 'Chargement…' : quiz.is_published ? 'Dépublier' : 'Publier'}
              </Button>
              <Button size="sm" variant="destructive" onClick={() => handleDelete(quiz.id)} disabled={pendingId === quiz.id}>
                Supprimer
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
