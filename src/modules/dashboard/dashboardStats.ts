import type { ReviewLog, Word } from '@/core/types/models';

export interface StreakStats {
  currentStreak: number;
  longestStreak: number;
  studiedToday: boolean;
}

export interface DayActivityPoint {
  dateKey: string;
  label: string;
  count: number;
  isToday: boolean;
}

export interface WordOverviewStats {
  totalWords: number;
  dueToday: number;
  newWords: number;
  learningWords: number;
  masteredWords: number;
}

const WEEKDAY_LABELS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

/**
 * Formats a Date into YYYY-MM-DD in the user's local timezone.
 */
export function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addLocalDays(base: Date, deltaDays: number): Date {
  const copy = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  copy.setDate(copy.getDate() + deltaDays);
  return copy;
}

function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/**
 * Computes current streak, longest streak, and whether the user has reviewed today.
 */
export function calculateStreak(logs: ReviewLog[], now: Date = new Date()): StreakStats {
  const activeDays = new Set<string>();
  for (const log of logs) {
    const dt = new Date(log.reviewed_at);
    if (!Number.isNaN(dt.getTime())) {
      activeDays.add(toLocalDateKey(dt));
    }
  }

  const todayKey = toLocalDateKey(now);
  const yesterdayKey = toLocalDateKey(addLocalDays(now, -1));
  const studiedToday = activeDays.has(todayKey);

  // Current streak: count backward from today if studied today, else from yesterday if alive
  let currentStreak = 0;
  let cursor: Date | null = studiedToday
    ? addLocalDays(now, 0)
    : activeDays.has(yesterdayKey)
      ? addLocalDays(now, -1)
      : null;

  while (cursor && activeDays.has(toLocalDateKey(cursor))) {
    currentStreak += 1;
    cursor = addLocalDays(cursor, -1);
  }

  // Longest streak across all recorded days
  const sortedKeys = Array.from(activeDays).sort();
  let longestStreak = 0;
  let run = 0;
  let prevDate: Date | null = null;

  for (const key of sortedKeys) {
    const currentDate = parseDateKey(key);
    if (prevDate && toLocalDateKey(addLocalDays(prevDate, 1)) === key) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prevDate = currentDate;
  }

  return { currentStreak, longestStreak, studiedToday };
}

/**
 * Counts how many completed reviews ('good') occurred today in local time.
 */
export function countReviewsToday(logs: ReviewLog[], now: Date = new Date()): number {
  const todayKey = toLocalDateKey(now);
  return logs.filter((log) => {
    if (log.rating === 'again') return false;
    const dt = new Date(log.reviewed_at);
    return !Number.isNaN(dt.getTime()) && toLocalDateKey(dt) === todayKey;
  }).length;
}

/**
 * Builds review counts for the last 7 local calendar days (oldest -> today).
 */
export function buildLast7DaysActivity(
  logs: ReviewLog[],
  now: Date = new Date()
): DayActivityPoint[] {
  const counts = new Map<string, number>();

  for (const log of logs) {
    if (log.rating === 'again') continue;
    const dt = new Date(log.reviewed_at);
    if (Number.isNaN(dt.getTime())) continue;
    const key = toLocalDateKey(dt);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const points: DayActivityPoint[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const day = addLocalDays(now, offset);
    const key = toLocalDateKey(day);
    points.push({
      dateKey: key,
      label: offset === 0 ? 'Hôm nay' : WEEKDAY_LABELS[day.getDay()],
      count: counts.get(key) ?? 0,
      isToday: offset === 0,
    });
  }

  return points;
}

export function computeWordOverview(words: Word[], now: Date = new Date()): WordOverviewStats {
  const nowIso = now.toISOString();
  let dueToday = 0;
  let newWords = 0;
  let learningWords = 0;
  let masteredWords = 0;

  for (const word of words) {
    if (word.next_review_at <= nowIso) dueToday += 1;
    if (word.status === 'new') newWords += 1;
    else if (word.status === 'learning') learningWords += 1;
    else if (word.status === 'mastered') masteredWords += 1;
  }

  return {
    totalWords: words.length,
    dueToday,
    newWords,
    learningWords,
    masteredWords,
  };
}
