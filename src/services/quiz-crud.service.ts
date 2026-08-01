// services/quiz-crud.service.ts
import { supabase } from '@/lib/supabase';

// ---------- Types ----------
export interface CreateQuizPayload {
  title: string;
  description?: string | null;
  duration_minutes: number;
  is_published?: boolean;
}

export interface UpdateQuizPayload {
  title?: string;
  description?: string | null;
  duration_minutes?: number;
  is_published?: boolean;
}

export interface CreateQuestionPayload {
  question_text: string;
  explanation?: string | null;
  order_index: number;
  choices: {
    choice_text: string;
    is_correct: boolean;
    order_index: number;
  }[];
}

// ---------- Quiz ----------
export async function createQuiz(teacherId: string, payload: CreateQuizPayload) {
  const { data, error } = await supabase
    .from('quizzes')
    .insert({
      teacher_id: teacherId,
      title: payload.title,
      description: payload.description ?? null,
      duration_minutes: payload.duration_minutes,
      is_published: payload.is_published ?? false,
    })
    .select('id')
    .single();

  if (error) throw error;
  return data.id as string;
}

export async function toggleQuizPublished(quizId: string, isPublished: boolean) {
  const { error } = await supabase
    .from('quizzes')
    .update({ is_published: isPublished })
    .eq('id', quizId);

  if (error) throw error;
}

export async function updateQuiz(quizId: string, payload: UpdateQuizPayload) {
  const { error } = await supabase
    .from('quizzes')
    .update(payload)
    .eq('id', quizId);

  if (error) throw error;
}

export async function getQuizWithQuestions(quizId: string) {
  const { data, error } = await supabase
    .from('quizzes')
    .select(`*, questions(*, choices(*))`)
    .eq('id', quizId)
    .single();

  if (error) throw error;
  return data;
}

export async function deleteQuiz(quizId: string) {
  const { error } = await supabase.from('quizzes').delete().eq('id', quizId);
  if (error) throw error;
}

// ---------- Questions ----------
export async function addQuestion(quizId: string, payload: CreateQuestionPayload) {
  // Insert question
  const { data: question, error: questionError } = await supabase
    .from('questions')
    .insert({
      quiz_id: quizId,
      question_text: payload.question_text,
      explanation: payload.explanation ?? null,
      order_index: payload.order_index,
    })
    .select('id')
    .single();

  if (questionError || !question) throw questionError;

  // Insert choices
  const choicesData = payload.choices.map(c => ({
    question_id: question.id,
    choice_text: c.choice_text,
    is_correct: c.is_correct,
    order_index: c.order_index,
  }));

  const { error: choicesError } = await supabase.from('choices').insert(choicesData);
  if (choicesError) throw choicesError;
}

export async function updateQuestion(
  questionId: string,
  payload: Partial<CreateQuestionPayload>
) {
  // Update question text / explanation / order
  const updateFields: Record<string, unknown> = {};
  if (payload.question_text !== undefined) updateFields.question_text = payload.question_text;
  if (payload.explanation !== undefined) updateFields.explanation = payload.explanation;
  if (payload.order_index !== undefined) updateFields.order_index = payload.order_index;

  if (Object.keys(updateFields).length > 0) {
    const { error } = await supabase
      .from('questions')
      .update(updateFields)
      .eq('id', questionId);
    if (error) throw error;
  }

  // If choices provided, replace them (delete old, insert new)
  if (payload.choices) {
    // Delete existing choices
    const { error: deleteError } = await supabase
      .from('choices')
      .delete()
      .eq('question_id', questionId);
    if (deleteError) throw deleteError;

    // Insert new choices
    const newChoices = payload.choices.map(c => ({
      question_id: questionId,
      choice_text: c.choice_text,
      is_correct: c.is_correct,
      order_index: c.order_index,
    }));

    const { error: insertError } = await supabase.from('choices').insert(newChoices);
    if (insertError) throw insertError;
  }
}

export async function deleteQuestion(questionId: string) {
  const { error } = await supabase.from('questions').delete().eq('id', questionId);
  if (error) throw error;
}