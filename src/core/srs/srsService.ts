import { storage, type StorageAdapter } from '@/core/storage';
import type { ReviewRating, Word } from '@/core/types/models';
import { calculateNextReview, type SrsReviewResult } from './sm2';

/**
 * Loads words due for review, prioritizing learning/overdue words before brand-new words.
 */
export async function getDueStudyQueue(
  folderId?: string,
  now: Date = new Date(),
  adapter: StorageAdapter = storage
): Promise<Word[]> {
  const dueWords = await adapter.listDueWords(folderId, now.toISOString());

  return [...dueWords].sort((a, b) => {
    const aIsNew = a.status === 'new' ? 1 : 0;
    const bIsNew = b.status === 'new' ? 1 : 0;
    if (aIsNew !== bIsNew) return aIsNew - bIsNew;
    return a.next_review_at.localeCompare(b.next_review_at);
  });
}

export interface SubmitReviewResponse {
  updatedWord: Word;
  result: SrsReviewResult;
}

/**
 * Applies SM-2 scheduling to a word, persists updated SRS state, and records a review log.
 */
export async function submitWordReview(
  word: Word,
  rating: ReviewRating,
  now: Date = new Date(),
  adapter: StorageAdapter = storage
): Promise<SubmitReviewResponse> {
  const result = calculateNextReview(
    {
      ease_factor: word.ease_factor,
      interval_days: word.interval_days,
      repetitions: word.repetitions,
    },
    rating,
    now
  );

  const [updatedWord] = await Promise.all([
    adapter.updateWord(word.id, {
      ease_factor: result.ease_factor,
      interval_days: result.interval_days,
      repetitions: result.repetitions,
      next_review_at: result.next_review_at,
      last_reviewed_at: result.last_reviewed_at,
      status: result.status,
    }),
    adapter.createReviewLog(word.id, rating, result.last_reviewed_at),
  ]);

  return { updatedWord, result };
}
