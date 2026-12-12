import { describe, expect, it } from 'vitest';
import type { ReviewLog, Word } from '@/core/types/models';
import {
  buildLast7DaysActivity,
  calculateStreak,
  computeWordOverview,
  countReviewsToday,
} from './dashboardStats';

function makeLog(id: string, localDateTime: string, rating: ReviewLog['rating'] = 'good'): ReviewLog {
  return {
    id,
    word_id: 'w1',
    rating,
    reviewed_at: new Date(localDateTime).toISOString(),
  };
}

describe('dashboardStats (Module 7)', () => {
  const now = new Date(2026, 11, 12, 18, 0, 0); // 2026-12-12 18:00 local

  it('calculates current streak, longest streak, and studiedToday accurately', () => {
    const logs = [
      makeLog('1', '2026-12-05T10:00:00'),
      makeLog('2', '2026-12-06T10:00:00'),
      makeLog('3', '2026-12-07T10:00:00'),
      makeLog('4', '2026-12-08T10:00:00'),
      // gap on Dec 9
      makeLog('5', '2026-12-10T10:00:00'),
      makeLog('6', '2026-12-11T10:00:00'),
      makeLog('7', '2026-12-12T09:00:00'),
    ];

    const stats = calculateStreak(logs, now);
    expect(stats.studiedToday).toBe(true);
    expect(stats.currentStreak).toBe(3);
    expect(stats.longestStreak).toBe(4);
  });

  it('keeps streak alive from yesterday when not yet studied today', () => {
    const logs = [
      makeLog('1', '2026-12-10T10:00:00'),
      makeLog('2', '2026-12-11T10:00:00'),
    ];

    const stats = calculateStreak(logs, now);
    expect(stats.studiedToday).toBe(false);
    expect(stats.currentStreak).toBe(2);
    expect(stats.longestStreak).toBe(2);
  });

  it('counts completed reviews today (ignoring requeued again logs) and builds 7-day activity', () => {
    const logs = [
      makeLog('1', '2026-12-11T10:00:00', 'good'),
      makeLog('2', '2026-12-12T08:00:00', 'again'),
      makeLog('3', '2026-12-12T08:05:00', 'good'),
      makeLog('4', '2026-12-12T09:00:00', 'good'),
    ];

    expect(countReviewsToday(logs, now)).toBe(2);

    const activity = buildLast7DaysActivity(logs, now);
    expect(activity).toHaveLength(7);
    expect(activity[6].isToday).toBe(true);
    expect(activity[6].count).toBe(2);
    expect(activity[5].count).toBe(1);
  });

  it('computes word overview stats cleanly', () => {
    const words: Word[] = [
      {
        id: '1',
        folder_id: 'f1',
        term: 'a',
        meaning: 'a',
        ipa: '/a/',
        example: 'a',
        image_url: 'https://example.com/a.jpg',
        audio_url: null,
        note: null,
        ease_factor: 2.5,
        interval_days: 0,
        repetitions: 0,
        next_review_at: new Date(2026, 11, 12, 10, 0, 0).toISOString(),
        last_reviewed_at: null,
        status: 'new',
        created_at: now.toISOString(),
      },
      {
        id: '2',
        folder_id: 'f1',
        term: 'b',
        meaning: 'b',
        ipa: '/b/',
        example: 'b',
        image_url: 'https://example.com/b.jpg',
        audio_url: null,
        note: null,
        ease_factor: 2.5,
        interval_days: 30,
        repetitions: 6,
        next_review_at: new Date(2027, 0, 10, 10, 0, 0).toISOString(),
        last_reviewed_at: now.toISOString(),
        status: 'mastered',
        created_at: now.toISOString(),
      },
    ];

    const overview = computeWordOverview(words, now);
    expect(overview).toEqual({
      totalWords: 2,
      dueToday: 1,
      newWords: 1,
      learningWords: 0,
      masteredWords: 1,
    });
  });
});
