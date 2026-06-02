/**
 * Fallback Question Service
 *
 * Queries the ranked_questions and practice_questions Supabase tables
 * when the AI question generation engine fails, times out, or is unavailable.
 *
 * Usage:
 *   const q = await fetchRankedFallbackQuestion(topics, difficulty, usedIds);
 *   const q = await fetchPracticeFallbackQuestion(topics, difficulty, usedIds);
 */

import { createClient } from '@/lib/supabase/client';

export interface FallbackQuestion {
  id: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  timeLimit: number;
  text: string;
  options: [string, string, string, string];
  correct: number;          // 0-indexed
  explanation: string;
  hint?: string;            // practice mode only
}

type RawRow = {
  id: string;
  topic: string;
  difficulty: string;
  time_limit: number;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_index: number;
  explanation: string;
  hint?: string;
};

function rowToQuestion(row: RawRow): FallbackQuestion {
  return {
    id: row.id,
    topic: row.topic,
    difficulty: row.difficulty as 'Easy' | 'Medium' | 'Hard',
    timeLimit: row.time_limit,
    text: row.question,
    options: [row.option_a, row.option_b, row.option_c, row.option_d],
    correct: row.correct_index,
    explanation: row.explanation,
    hint: row.hint ?? '',
  };
}

/**
 * Fetch a single fallback question for Ranked Mode.
 * Filters by topics (if provided) and excludes already-used question IDs.
 * Falls back to any active question if no match found for the given topics.
 */
export async function fetchRankedFallbackQuestion(
  topics: string[] = [],
  usedIds: string[] = []
): Promise<FallbackQuestion | null> {
  try {
    const supabase = createClient();
    if (!supabase) return null;

    let query = supabase
      .from('ranked_questions')
      .select('id, topic, difficulty, time_limit, question, option_a, option_b, option_c, option_d, correct_index, explanation')
      .eq('is_active', true);

    if (topics.length > 0) {
      query = query.in('topic', topics);
    }
    if (usedIds.length > 0) {
      query = query.not('id', 'in', `(${usedIds.map((id) => `'${id}'`).join(',')})`);
    }

    const { data, error } = await query;

    if (error || !data || data.length === 0) {
      // Retry without topic filter if no results
      if (topics.length > 0) {
        return fetchRankedFallbackQuestion([], usedIds);
      }
      return null;
    }

    // Pick a random question from the result set
    const row = data[Math.floor(Math.random() * data.length)] as RawRow;
    return rowToQuestion(row);
  } catch {
    return null;
  }
}

/**
 * Fetch a single fallback question for Practice Mode.
 * Filters by topics and difficulty (if provided) and excludes already-used question IDs.
 * Falls back progressively: topic+difficulty → topic only → any active question.
 */
export async function fetchPracticeFallbackQuestion(
  topics: string[] = [],
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Mixed' = 'Mixed',
  usedIds: string[] = []
): Promise<FallbackQuestion | null> {
  try {
    const supabase = createClient();
    if (!supabase) return null;

    let query = supabase
      .from('practice_questions')
      .select('id, topic, difficulty, time_limit, question, option_a, option_b, option_c, option_d, correct_index, explanation, hint')
      .eq('is_active', true);

    if (topics.length > 0) {
      query = query.in('topic', topics);
    }
    if (difficulty !== 'Mixed') {
      query = query.eq('difficulty', difficulty);
    }
    if (usedIds.length > 0) {
      query = query.not('id', 'in', `(${usedIds.map((id) => `'${id}'`).join(',')})`);
    }

    const { data, error } = await query;

    if (error || !data || data.length === 0) {
      // Progressive fallback: drop difficulty filter first, then topic filter
      if (difficulty !== 'Mixed') {
        return fetchPracticeFallbackQuestion(topics, 'Mixed', usedIds);
      }
      if (topics.length > 0) {
        return fetchPracticeFallbackQuestion([], 'Mixed', usedIds);
      }
      return null;
    }

    const row = data[Math.floor(Math.random() * data.length)] as RawRow;
    return rowToQuestion(row);
  } catch {
    return null;
  }
}

/**
 * Fetch multiple fallback questions for Practice Mode (batch).
 * Returns up to `count` unique questions.
 */
export async function fetchPracticeFallbackBatch(
  count: number,
  topics: string[] = [],
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Mixed' = 'Mixed'
): Promise<FallbackQuestion[]> {
  try {
    const supabase = createClient();
    if (!supabase) return [];

    let query = supabase
      .from('practice_questions')
      .select('id, topic, difficulty, time_limit, question, option_a, option_b, option_c, option_d, correct_index, explanation, hint')
      .eq('is_active', true)
      .limit(count * 3); // fetch extra to allow random selection

    if (topics.length > 0) {
      query = query.in('topic', topics);
    }
    if (difficulty !== 'Mixed') {
      query = query.eq('difficulty', difficulty);
    }

    const { data, error } = await query;

    if (error || !data || data.length === 0) {
      if (difficulty !== 'Mixed') {
        return fetchPracticeFallbackBatch(count, topics, 'Mixed');
      }
      if (topics.length > 0) {
        return fetchPracticeFallbackBatch(count, [], 'Mixed');
      }
      return [];
    }

    // Shuffle and take `count`
    const shuffled = [...data].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count).map((row) => rowToQuestion(row as RawRow));
  } catch {
    return [];
  }
}
