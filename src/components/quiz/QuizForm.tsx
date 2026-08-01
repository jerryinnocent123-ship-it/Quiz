// components/quiz/QuizForm.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { quizFormSchema, type QuizFormValues } from '@/validators/quiz.validator';
import { createQuiz, addQuestion, getQuizWithQuestions, updateQuiz, updateQuestion, deleteQuestion } from '@/services/quiz-crud.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { PlusCircle, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface QuizFormProps {
  teacherId: string;
  quizId?: string;
}

export function QuizForm({ teacherId, quizId }: QuizFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(Boolean(quizId));

  const form = useForm<QuizFormValues>({
    resolver: zodResolver(quizFormSchema),
    defaultValues: {
      title: '',
      description: '',
      duration_minutes: 10,
      is_published: false,
      questions: [
        {
          question_text: '',
          explanation: '',
          choices: [
            { choice_text: '', is_correct: false },
            { choice_text: '', is_correct: false },
            { choice_text: '', is_correct: false },
            { choice_text: '', is_correct: false },
          ],
        },
      ],
    },
  });

  const { fields: questionFields, append: appendQuestion, remove: removeQuestion } =
    useFieldArray({
      control: form.control,
      name: 'questions',
    });

  useEffect(() => {
    if (!quizId) return;

    const loadQuiz = async () => {
      try {
        const quiz = await getQuizWithQuestions(quizId);
        form.reset({
          title: quiz.title,
          description: quiz.description ?? '',
          duration_minutes: quiz.duration_minutes,
          is_published: quiz.is_published,
          questions: (quiz.questions ?? []).map((question: any) => ({
            question_text: question.question_text,
            explanation: question.explanation ?? '',
            choices: (question.choices ?? []).map((choice: any) => ({
              choice_text: choice.choice_text,
              is_correct: choice.is_correct,
            })),
          })),
        });
      } catch {
        setError('Impossible de charger le quiz à modifier.');
      }
    };

    loadQuiz();
  }, [quizId, form]);

  async function onSubmit(values: QuizFormValues) {
    setError(null);
    setIsSubmitting(true);

    try {
      if (isEditing && quizId) {
        await updateQuiz(quizId, {
          title: values.title,
          description: values.description,
          duration_minutes: values.duration_minutes,
          is_published: values.is_published,
        });

        const existingQuestions = (await getQuizWithQuestions(quizId)).questions ?? [];
        const existingIds = existingQuestions.map((q: any) => q.id);

        await Promise.all(
          existingIds.map((questionId: string) => deleteQuestion(questionId))
        );

        await Promise.all(
          values.questions.map((q, index) =>
            addQuestion(quizId, {
              question_text: q.question_text,
              explanation: q.explanation ?? null,
              order_index: index + 1,
              choices: q.choices.map((c, cIndex) => ({
                choice_text: c.choice_text,
                is_correct: c.is_correct,
                order_index: cIndex + 1,
              })),
            })
          )
        );
      } else {
        const createdQuizId = await createQuiz(teacherId, {
          title: values.title,
          description: values.description,
          duration_minutes: values.duration_minutes,
          is_published: values.is_published,
        });

        await Promise.all(
          values.questions.map((q, index) =>
            addQuestion(createdQuizId, {
              question_text: q.question_text,
              explanation: q.explanation ?? null,
              order_index: index + 1,
              choices: q.choices.map((c, cIndex) => ({
                choice_text: c.choice_text,
                is_correct: c.is_correct,
                order_index: cIndex + 1,
              })),
            })
          )
        );
      }

      toast.success(isEditing ? 'Quiz mis à jour avec succès.' : 'Quiz créé avec succès.');
      router.push('/dashboard/teacher/quizzes');
      router.refresh();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erreur lors de la création';
      toast.error(message);
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{isEditing ? 'Modifier le quiz' : 'Créer un nouveau quiz'}</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">
                  {error}
                </div>
              )}

              {/* Métadonnées du quiz */}
              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Titre</FormLabel>
                      <FormControl>
                        <Input placeholder="Titre du quiz" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="duration_minutes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Durée (minutes)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={1}
                          {...field}
                          onChange={e => field.onChange(parseInt(e.target.value) || 0)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (optionnelle)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Décrivez le quiz..."
                        className="resize-none"
                        {...field}
                        value={field.value ?? ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="is_published"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-4">
                    <div>
                      <FormLabel className="text-base">Publier immédiatement</FormLabel>
                      <p className="text-sm text-muted-foreground">
                        Les étudiants pourront voir ce quiz
                      </p>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />

              {/* Questions */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">Questions</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      appendQuestion({
                        question_text: '',
                        explanation: '',
                        choices: [
                          { choice_text: '', is_correct: false },
                          { choice_text: '', is_correct: false },
                          { choice_text: '', is_correct: false },
                          { choice_text: '', is_correct: false },
                        ],
                      })
                    }
                  >
                    <PlusCircle className="mr-2 h-4 w-4" /> Ajouter une question
                  </Button>
                </div>

                {questionFields.map((questionField, qIndex) => (
                  <Card key={questionField.id} className="p-4">
                    <div className="flex items-start justify-between">
                      <h4 className="font-semibold">Question {qIndex + 1}</h4>
                      {questionFields.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeQuestion(qIndex)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      )}
                    </div>

                    <FormField
                      control={form.control}
                      name={`questions.${qIndex}.question_text`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Énoncé</FormLabel>
                          <FormControl>
                            <Input placeholder="Énoncé de la question" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`questions.${qIndex}.explanation`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Explication (optionnelle)</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Explication de la réponse"
                              {...field}
                              value={field.value ?? ''}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Choix */}
                    <div className="mt-4 space-y-2">
                      <label className="text-sm font-medium">Choix</label>
                      {[0, 1, 2, 3].map(choiceIndex => (
                        <div
                          key={choiceIndex}
                          className="flex items-center gap-2"
                        >
                          <FormField
                            control={form.control}
                            name={`questions.${qIndex}.choices.${choiceIndex}.choice_text`}
                            render={({ field }) => (
                              <FormItem className="flex-1">
                                <FormControl>
                                  <Input
                                    placeholder={`Choix ${choiceIndex + 1}`}
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`questions.${qIndex}.choices.${choiceIndex}.is_correct`}
                            render={({ field }) => (
                              <FormItem>
                                <FormControl>
                                  <div className="flex items-center gap-1">
                                    <Switch
                                      checked={field.value}
                                      onCheckedChange={field.onChange}
                                    />
                                    <span className="text-xs text-muted-foreground">
                                      Correcte
                                    </span>
                                  </div>
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </div>
                      ))}
                      {/* Validation message for correct answers count */}
                      {form.formState.errors.questions?.[qIndex]?.choices?.message && (
                        <p className="text-sm text-red-500">
                          {form.formState.errors.questions[qIndex]?.choices?.message}
                        </p>
                      )}
                    </div>
                  </Card>
                ))}
                {form.formState.errors.questions?.message && (
                  <p className="text-sm text-red-500">
                    {form.formState.errors.questions.message}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                >
                  Annuler
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (isEditing ? 'Enregistrement...' : 'Création...') : (isEditing ? 'Enregistrer les modifications' : 'Créer le quiz')}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}