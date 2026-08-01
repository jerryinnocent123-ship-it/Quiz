// components/QuizPl.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface QuizSummary {
  id: string;
  title: string;
  description: string | null;
  duration_minutes: number;
  is_published: boolean;
  created_at: string;
}

interface QuizQuestion {
  id: string;
  question_text: string;
  explanation: string | null;
  choices: Array<{ id: string; choice_text: string; is_correct: boolean }>;
}

interface QuizDetail extends QuizSummary {
  questions: QuizQuestion[];
}

export default function QuizPl() {
  const [quizzes, setQuizzes] = useState<QuizSummary[]>([]);
  const [selectedQuizId, setSelectedQuizId] = useState<string | null>(null);
  const [quizDetail, setQuizDetail] = useState<QuizDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);

  useEffect(() => {
    const loadQuizzes = async () => {
      const { data, error } = await supabase
        .from('quizzes')
        .select('id, title, description, duration_minutes, is_published, created_at')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (!error) setQuizzes(data ?? []);
      setLoading(false);
    };

    loadQuizzes();
  }, []);

  useEffect(() => {
    if (!selectedQuizId) {
      setQuizDetail(null);
      return;
    }

    const loadQuiz = async () => {
      const { data, error } = await supabase
        .from('quizzes')
        .select('id, title, description, duration_minutes, is_published, created_at, questions(id, question_text, explanation, choices(id, choice_text, is_correct))')
        .eq('id', selectedQuizId)
        .eq('is_published', true)
        .single();

      if (!error && data) {
        const normalizedQuestions = (data.questions ?? []).map((question: any) => ({
          id: question.id,
          question_text: question.question_text,
          explanation: question.explanation,
          choices: (question.choices ?? []).sort((a: any, b: any) => a.id.localeCompare(b.id)).map((choice: any) => ({
            id: choice.id,
            choice_text: choice.choice_text,
            is_correct: choice.is_correct,
          })),
        }));

        setQuizDetail({
          id: data.id,
          title: data.title,
          description: data.description,
          duration_minutes: data.duration_minutes,
          is_published: data.is_published,
          created_at: data.created_at,
          questions: normalizedQuestions,
        });
      }
    };

    loadQuiz();
  }, [selectedQuizId]);

  const question = quizDetail?.questions[currentQuestion];
  const totalQuestions = quizDetail?.questions.length || 0;

  const handleSelectQuiz = (quizId: string) => {
    setSelectedQuizId(quizId);
    setCurrentQuestion(0);
    setScore(0);
    setShowResults(false);
    setSelectedOption(null);
    setAnswered(false);
  };

  const handleOptionClick = (choiceId: string) => {
    if (!question || answered) return;
    setSelectedOption(choiceId);
    setAnswered(true);

    const isCorrect = question.choices.find(choice => choice.id === choiceId)?.is_correct ?? false;
    if (isCorrect) {
      setScore(prev => prev + 1);
    }

    setTimeout(() => {
      if (currentQuestion + 1 < totalQuestions) {
        setCurrentQuestion(prev => prev + 1);
        setSelectedOption(null);
        setAnswered(false);
      } else {
        setShowResults(true);
      }
    }, 1000);
  };

  const handleRestart = () => {
    setSelectedQuizId(null);
    setQuizDetail(null);
    setCurrentQuestion(0);
    setScore(0);
    setShowResults(false);
    setSelectedOption(null);
    setAnswered(false);
  };

  if (loading) {
    return <div className="mx-auto max-w-4xl px-4 py-12 text-slate-700">Chargement des quiz…</div>;
  }

  if (!selectedQuizId || !quizDetail) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Quiz disponibles</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-300">Sélectionnez un quiz publié pour commencer.</p>
        </div>

        {quizzes.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-10 text-center text-slate-600 dark:text-slate-300">
              Aucun quiz publié pour le moment.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {quizzes.map(quiz => (
              <Card key={quiz.id} className="border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-xl text-slate-900 dark:text-slate-100">{quiz.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
                  <p>{quiz.description ?? 'Aucune description'}</p>
                  <div className="flex items-center justify-between">
                    <span>{quiz.duration_minutes} min</span>
                    <Badge variant="default">Publié</Badge>
                  </div>
                  <Button className="w-full" onClick={() => handleSelectQuiz(quiz.id)}>
                    Commencer
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (showResults) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl text-slate-900 dark:text-slate-100">Résultats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-slate-700 dark:text-slate-300">
            <p>Vous avez terminé <strong>{quizDetail.title}</strong>.</p>
            <div className="text-5xl font-extrabold text-blue-600">{score} / {totalQuestions}</div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button onClick={handleRestart}>Choisir un autre quiz</Button>
              <Button variant="outline" onClick={() => {
                setCurrentQuestion(0);
                setScore(0);
                setShowResults(false);
                setSelectedOption(null);
                setAnswered(false);
              }}>
                Refaire le quiz
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!question) return null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{quizDetail.title}</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">Question {currentQuestion + 1} / {totalQuestions}</p>
        </div>
        <div className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">Score : {score}</div>
      </div>

      <Card className="shadow-lg">
        <CardContent className="space-y-6 p-6">
          <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{question.question_text}</h3>
          <div className="space-y-3">
            {question.choices.map(choice => (
              <button
                key={choice.id}
                onClick={() => handleOptionClick(choice.id)}
                disabled={answered}
                className={`w-full rounded-xl border p-4 text-left transition ${answered ? 'cursor-default' : 'hover:bg-slate-50'}`}
              >
                <span className="text-sm text-slate-700 dark:text-slate-300">{choice.choice_text}</span>
              </button>
            ))}
          </div>
          <div className="text-center text-sm text-slate-500">
            {!answered ? 'Choisissez une réponse' : 'Passage à la question suivante…'}
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 text-center">
        <Button variant="ghost" onClick={handleRestart}>← Retour à la sélection des quiz</Button>
      </div>
    </div>
  );
}