// validators/quiz.validator.ts
import { z } from 'zod';

export const choiceSchema = z.object({
  choice_text: z.string().min(1, 'Le texte du choix est requis'),
  is_correct: z.boolean(),
});

export const questionSchema = z.object({
  question_text: z.string().min(1, 'La question est requise'),
  explanation: z.string().optional().nullable(),
  choices: z
    .array(choiceSchema)
    .length(4, 'Chaque question doit avoir exactement 4 choix')
    .refine(
      choices => choices.filter(c => c.is_correct).length === 1,
      'Une seule réponse correcte est autorisée'
    ),
});

export const quizFormSchema = z.object({
  title: z.string().min(1, 'Le titre est requis'),
  description: z.string().optional().nullable(),
  duration_minutes: z
    .number({ error: 'La durée doit être un nombre' })
    .int('Doit être un nombre entier')
    .min(1, 'La durée minimum est 1 minute'),
  is_published: z.boolean(), // ← supprime .default(false)
  questions: z.array(questionSchema).min(1, 'Ajoutez au moins une question'),
});

export type QuizFormValues = z.infer<typeof quizFormSchema>;