// services/question.service.ts
import { supabase } from '@/lib/supabase';

export interface Choice {
  id: string;
  question_id: string;
  choice_text: string;
  is_correct: boolean;
  order_index: number;
}

export interface Question {
  id: string;
  quiz_id: string;
  question_text: string;
  explanation: string | null;
  order_index: number;
  choices: Choice[];
}

// Récupère les questions d'un quiz avec leurs choix (ordre croissant)
export async function getQuestionsWithChoices(quizId: string): Promise<Question[]> {
  const { data: questions, error } = await supabase
    .from('questions')
    .select(`*, choices(*)`)
    .eq('quiz_id', quizId)
    .order('order_index', { ascending: true });

  if (error) throw error;

  return (questions as unknown as (Question & { choices: Choice[] })[]).map(q => ({
    ...q,
    choices: q.choices.sort((a, b) => a.order_index - b.order_index),
  }));
}