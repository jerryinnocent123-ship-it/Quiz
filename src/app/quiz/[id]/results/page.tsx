// app/quiz/[id]/results/page.tsx
import { notFound } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ attempt?: string }>;
}

export default async function QuizResultsPage({ params, searchParams }: Props) {
  const [{ id }, { attempt: attemptId }] = await Promise.all([params, searchParams]);
  if (!attemptId) notFound();

  const supabase = await createSupabaseServerClient();

  // Récupérer la tentative
  const { data: attempt, error } = await supabase
    .from('quiz_attempts')
    .select(`*, quizzes(title)`)
    .eq('id', attemptId)
    .single();

  if (error || !attempt) notFound();

  // Récupérer les réponses détaillées
  const { data: answers } = await supabase
    .from('quiz_answers')
    .select(`*, questions(question_text), choices(choice_text, is_correct)`)
    .eq('attempt_id', attemptId)
    .order('answered_at', { ascending: true });

  const totalQuestions = attempt.total_questions;
  const correct = attempt.correct_answers ?? 0;
  const incorrect = attempt.incorrect_answers ?? 0;
  const score = attempt.score ?? 0;
  const timeSpent = attempt.time_spent_seconds
    ? `${Math.floor(attempt.time_spent_seconds / 60)} min ${attempt.time_spent_seconds % 60} sec`
    : 'N/A';

  return (
    <div className="container mx-auto max-w-3xl py-8 px-4">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl">Résultats du quiz : {attempt.quizzes?.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-lg border p-4 text-center">
              <p className="text-sm text-muted-foreground">Score</p>
              <p className="text-2xl font-bold">{score}%</p>
            </div>
            <div className="rounded-lg border p-4 text-center">
              <p className="text-sm text-muted-foreground">Correctes</p>
              <p className="text-2xl font-bold text-green-600">{correct}</p>
            </div>
            <div className="rounded-lg border p-4 text-center">
              <p className="text-sm text-muted-foreground">Incorrectes</p>
              <p className="text-2xl font-bold text-red-600">{incorrect}</p>
            </div>
            <div className="rounded-lg border p-4 text-center">
              <p className="text-sm text-muted-foreground">Temps</p>
              <p className="text-2xl font-bold">{timeSpent}</p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Détail des réponses</h3>
            {answers?.map((answer, idx) => (
              <div key={answer.id} className="rounded-lg border p-4">
                <div className="flex items-start gap-2">
                  {answer.is_correct ? (
                    <CheckCircle className="mt-1 h-5 w-5 text-green-600" />
                  ) : (
                    <XCircle className="mt-1 h-5 w-5 text-red-600" />
                  )}
                  <div>
                    <p className="font-medium">{answer.questions?.question_text}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Votre réponse : {answer.choices?.choice_text}
                    </p>
                    {!answer.is_correct && (
                      <p className="text-sm text-red-600">
                        Réponse correcte : {answer.choices?.is_correct === false ? 'Autre choix' : 'Non sélectionnée'}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center gap-4">
            <Button asChild>
              <Link href="/dashboard/student/quizzes">Retour aux quiz</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/quiz/${id}`}>Refaire le quiz</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}