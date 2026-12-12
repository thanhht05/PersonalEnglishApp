import type { ReviewRating, WordStatus } from '@/core/types/models';

export const MIN_EASE_FACTOR = 1.3;
export const DEFAULT_EASE_FACTOR = 2.5;
export const MASTERED_INTERVAL_DAYS = 21;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export interface SrsCardState {
  ease_factor: number;
  interval_days: number;
  repetitions: number;
}

export interface SrsReviewResult extends SrsCardState {
  next_review_at: string;
  last_reviewed_at: string;
  status: WordStatus;
  requeueInSession: boolean;
}

function roundEase(value: number): number {
  return Math.round(Math.max(MIN_EASE_FACTOR, value) * 100) / 100;
}

function resolveStatus(intervalDays: number): WordStatus {
  return intervalDays >= MASTERED_INTERVAL_DAYS ? 'mastered' : 'learning';
}

export function calculateNextReview(
  card: SrsCardState,
  rating: ReviewRating,
  now: Date = new Date()
): SrsReviewResult {
  const ef = card.ease_factor || DEFAULT_EASE_FACTOR;
  const prevInterval = Math.max(0, card.interval_days || 0);
  const prevReps = Math.max(0, card.repetitions || 0);
  const nowIso = now.toISOString();

  if (rating === 'again') {
    return {
      ease_factor: roundEase(ef - 0.2),
      interval_days: 0,
      repetitions: 0,
      next_review_at: nowIso,
      last_reviewed_at: nowIso,
      status: 'learning',
      requeueInSession: true,
    };
  }

  let nextEase = ef;
  let nextReps = prevReps + 1;
  let nextInterval = 1;

  if (rating === 'hard') {
    nextEase = roundEase(ef - 0.15);
    nextReps = Math.max(1, prevReps);
    nextInterval = prevReps === 0 ? 1 : Math.max(1, Math.round(prevInterval * 1.2));
  } else if (rating === 'good') {
    nextEase = roundEase(ef);
    if (nextReps === 1) {
      nextInterval = 1;
    } else if (nextReps === 2) {
      nextInterval = 3;
    } else {
      nextInterval = Math.max(1, Math.round(prevInterval * nextEase));
    }
  } else {
    // easy
    nextEase = roundEase(ef + 0.15);
    if (nextReps === 1) {
      nextInterval = 4;
    } else if (nextReps === 2) {
      nextInterval = 7;
    } else {
      nextInterval = Math.max(1, Math.round(prevInterval * nextEase * 1.3));
    }
  }

  const nextReviewAt = new Date(now.getTime() + nextInterval * MS_PER_DAY).toISOString();

  return {
    ease_factor: nextEase,
    interval_days: nextInterval,
    repetitions: nextReps,
    next_review_at: nextReviewAt,
    last_reviewed_at: nowIso,
    status: resolveStatus(nextInterval),
    requeueInSession: false,
  };
}

export function formatIntervalLabel(intervalDays: number, requeueInSession: boolean): string {
  if (requeueInSession || intervalDays <= 0) {
    return 'Ôn lại ngay';
  }
  if (intervalDays < 30) {
    return `${intervalDays} ngày`;
  }
  const months = Math.round(intervalDays / 30);
  if (months < 12) {
    return `${months} tháng`;
  }
  const years = Math.round((intervalDays / 365) * 10) / 10;
  return `${years} năm`;
}

export function previewReviewIntervals(
  card: SrsCardState,
  now: Date = new Date()
): Record<ReviewRating, string> {
  const ratings: ReviewRating[] = ['again', 'hard', 'good', 'easy'];
  const result = {} as Record<ReviewRating, string>;

  for (const rating of ratings) {
    const next = calculateNextReview(card, rating, now);
    result[rating] = formatIntervalLabel(next.interval_days, next.requeueInSession);
  }

  return result;
}
