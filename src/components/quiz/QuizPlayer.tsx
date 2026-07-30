// components/quiz/QuizPlayer.tsx
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Clock, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import type { Question } from '@/services/question.service';

interface QuizPlayerProps {
  quizId: string;
  quizTitle: string;
  durationMinutes: number;
  questions: Question[];
  studentId: string;
}

export function QuizPlayer({ quizId, quizTitle, durationMinutes, questions, studentId }: QuizPlayerProps) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(durationMinutes * 60);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Créer la tentative au chargement
  useEffect(() => {
    const createAttempt = async () => {
      const { data, error } = await supabase
        .from('quiz_attempts')
        .insert({
          quiz_id: quizId,
          student_id: studentId,
          total_questions: questions.length,
          status: 'in_progress',
        })
        .select('id')
        .single();

      if (error) {
        setError('Impossible de démarrer le quiz.');
        return;
      }
      setAttemptId(data.id);
    };
    createAttempt();
  }, [quizId, studentId, questions.length]);

  // Chronomètre
  useEffect(() => {
    if (!attemptId) return;
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timeLeft, attemptId]);

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const progress = questions.length > 0 ? ((currentIndex + 1) / questions.length) * 100 : 0;

  const currentQuestion = questions[currentIndex];

  const handleSelectAnswer = async (choiceId: string) => {
    setSelectedAnswers(prev => ({ ...prev, [currentQuestion.id]: choiceId }));

    if (!attemptId) return;

    // Vérifier si la réponse est correcte (côté client) pour l'enregistrement direct
    const isCorrect = currentQuestion.choices.find(c => c.id === choiceId)?.is_correct ?? false;

    // Enregistrer la réponse (upsert pour éviter les doublons si l'étudiant change)
    await supabase
      .from('quiz_answers')
      .upsert({
        attempt_id: attemptId,
        question_id: currentQuestion.id,
        selected_choice_id: choiceId,
        is_correct: isCorrect,
      }, { onConflict: 'attempt_id, question_id' });
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (!attemptId || isSubmitting) return;
    setIsSubmitting(true);
    setError(null);

    try {
      // Sauvegarder toute réponse non encore enregistrée (si l'étudiant n'a pas sélectionné de réponse pour la question courante, on ignore)
      // Appeler la fonction SQL pour finaliser la tentative
      const { error: rpcError } = await supabase.rpc('finalize_attempt', {
        p_attempt_id: attemptId,
      });

      if (rpcError) throw rpcError;

      router.push(`/quiz/${quizId}/results?attempt=${attemptId}`);
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue lors de la soumission.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (error && !attemptId) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!attemptId || !currentQuestion) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Chargement du quiz...</p>
      </div>
    );
  }

  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <div className="container mx-auto max-w-3xl py-8 px-4">
      <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="text-xl">{quizTitle}</CardTitle>
            <p className="text-sm text-muted-foreground">
              Question {currentIndex + 1} sur {questions.length}
            </p>
          </div>
          <div className="flex items-center gap-2 text-lg font-semibold">
            <Clock className="h-5 w-5 text-muted-foreground" />
            <span className={timeLeft < 60 ? 'text-red-600' : ''}>{formatTime(timeLeft)}</span>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <Progress value={progress} className="h-2" />

          <div>
            <h3 className="text-lg font-medium">{currentQuestion.question_text}</h3>
            {currentQuestion.explanation && (
              <p className="mt-2 text-sm text-muted-foreground italic">{currentQuestion.explanation}</p>
            )}
          </div>

          <RadioGroup
            value={selectedAnswers[currentQuestion.id] ?? ''}
            onValueChange={handleSelectAnswer}
          >
            <div className="space-y-3">
              {currentQuestion.choices.map(choice => (
                <div key={choice.id} className="flex items-center space-x-2 rounded-md border p-3 hover:bg-muted/50">
                  <RadioGroupItem value={choice.id} id={choice.id} />
                  <Label htmlFor={choice.id} className="flex-1 cursor-pointer text-sm">
                    {choice.choice_text}
                  </Label>
                </div>
              ))}
            </div>
          </RadioGroup>
        </CardContent>

        <CardFooter className="flex justify-between">
          <Button variant="outline" onClick={handlePrevious} disabled={currentIndex === 0}>
            <ChevronLeft className="mr-2 h-4 w-4" /> Précédent
          </Button>

          {currentIndex < questions.length - 1 ? (
            <Button onClick={handleNext} disabled={!selectedAnswers[currentQuestion.id]}>
              Suivant <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={isSubmitting || answeredCount === 0}>
              {isSubmitting ? 'Soumission...' : 'Terminer le quiz'}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}