'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, HelpCircle, User, Calendar } from 'lucide-react';
import type { Quiz } from '@/services/quiz.service';
import { useRouter } from 'next/navigation';

interface QuizListProps {
  quizzes: Quiz[];
  role: 'student' | 'teacher' | 'admin';
}

export function QuizList({ quizzes, role }: QuizListProps) {
  const router = useRouter();

  if (!quizzes.length) {
    return (
      <div className="flex h-40 items-center justify-center rounded-lg border border-dashed text-muted-foreground">
        Aucun quiz trouvé
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {quizzes.map(quiz => (
        <Card key={quiz.id} className="flex flex-col">
          <CardHeader>
            <div className="flex items-start justify-between">
              <CardTitle className="text-lg">{quiz.title}</CardTitle>
              {quiz.is_published ? (
                <Badge variant="default">Publié</Badge>
              ) : (
                <Badge variant="secondary">Brouillon</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="flex-1 space-y-2 text-sm text-muted-foreground">
            {quiz.description && <p>{quiz.description}</p>}
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>{quiz.duration_minutes} min</span>
            </div>
            <div className="flex items-center gap-2">
              <HelpCircle className="h-4 w-4" />
              <span>{quiz.question_count} questions</span>
            </div>
            {quiz.teacher_username && (
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>{quiz.teacher_username}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>{new Date(quiz.created_at).toLocaleDateString()}</span>
            </div>
          </CardContent>
          <CardFooter>
            {role === 'student' && quiz.is_published && (
              <Button
                className="w-full"
                onClick={() => router.push(`/quiz/${quiz.id}`)}
              >
                Commencer
              </Button>
            )}
            {(role === 'teacher' || role === 'admin') && (
              <div className="flex w-full gap-2">
                <Button variant="outline" className="flex-1" onClick={() => router.push(`/quiz/${quiz.id}/edit`)}>
                  Modifier
                </Button>
                <Button variant="outline" className="flex-1" onClick={() => router.push(`/quiz/${quiz.id}/results`)}>
                  Résultats
                </Button>
              </div>
            )}
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}