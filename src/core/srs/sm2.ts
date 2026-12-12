import type { WordStatus } from '@/core/types/models';

export const FIXED_SRS_INTERVALS = [1, 2, 4, 7, 15, 30] as const;
export const DEFAULT_EASE_FACTOR = 2.5;
export const MASTERED_INTERVAL_DAYS = 30;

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

function resolveStatus(intervalDays: number): WordStatus {
  return intervalDays >= MASTERED_INTERVAL_DAYS ? 'mastered' : 'learning';
}

/**
 * Fixed spaced-repetition progression: 1 -> 2 -> 4 -> 7 -> 15 -> 30 days.
 * - If passed cleanly on first try (no mistakes in Listening/Typing), advances to the next milestone.
 * - If any mistake or answer reveal occurred, requeues the word at the end of the current session.
 */
export function calculateNextReview(
  card: SrsCardState,
  passedCleanly: boolean,
  now: Date = new Date()
): SrsReviewResult {
  const prevReps = Math.max(0, card.repetitions || 0);
  const nowIso = now.toISOString();

  if (!passedCleanly) {
    return {
      ease_factor: card.ease_factor || DEFAULT_EASE_FACTOR,
      interval_days: card.interval_days || 0,
      repetitions: prevReps,
      next_review_at: nowIso,
      last_reviewed_at: nowIso,
      status: 'learning',
      requeueInSession: true,
    };
  }

  const nextStepIndex = Math.min(FIXED_SRS_INTERVALS.length - 1, prevReps);
  const nextInterval = FIXED_SRS_INTERVALS[nextStepIndex];
  const nextReps = Math.min(FIXED_SRS_INTERVALS.length, prevReps + 1);
  const nextReviewAt = new Date(now.getTime() + nextInterval * MS_PER_DAY).toISOString();

  return {
    ease_factor: card.ease_factor || DEFAULT_EASE_FACTOR,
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
    return 'Ôn lại cuối buổi';
  }
  if (intervalDays < 30) {
    return `${intervalDays} ngày`;
  }
  const months = Math.round(intervalDays / 30);
  return `${months} tháng`;
}

export function getNextIntervalLabel(card: SrsCardState, passedCleanly: boolean): string {
  const next = calculateNextReview(card, passedCleanly);
  return formatIntervalLabel(next.interval_days, next.requeueInSession);
}
