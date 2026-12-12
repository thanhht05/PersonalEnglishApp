import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { IndexedDbAdapter } from '@/core/storage';
import {
  DEFAULT_EASE_FACTOR,
  FIXED_SRS_INTERVALS,
  calculateNextReview,
  getNextIntervalLabel,
} from './sm2';
import { getDueStudyQueue, submitWordReview } from './srsService';

describe('Fixed-Ladder SRS Engine (1 -> 2 -> 4 -> 7 -> 15 -> 30 days)', () => {
  const baseDate = new Date('2026-12-12T10:00:00.000Z');

  it('progresses cleanly through 1 -> 2 -> 4 -> 7 -> 15 -> 30 days and marks mastered at 30 days', () => {
    let state = { ease_factor: DEFAULT_EASE_FACTOR, interval_days: 0, repetitions: 0 };

    for (let i = 0; i < FIXED_SRS_INTERVALS.length; i++) {
      const expectedInterval = FIXED_SRS_INTERVALS[i];
      const next = calculateNextReview(state, true, baseDate);
      expect(next.interval_days).toBe(expectedInterval);
      expect(next.requeueInSession).toBe(false);
      expect(next.status).toBe(expectedInterval >= 30 ? 'mastered' : 'learning');
      state = next;
    }

    // Stays mastered at 30 days on subsequent clean passes
    const extra = calculateNextReview(state, true, baseDate);
    expect(extra.interval_days).toBe(30);
    expect(extra.status).toBe('mastered');
  });

  it('requeues word in current session without advancing milestone when mistake occurred', () => {
    const state = { ease_factor: DEFAULT_EASE_FACTOR, interval_days: 4, repetitions: 3 };
    const next = calculateNextReview(state, false, baseDate);

    expect(next.requeueInSession).toBe(true);
    expect(next.repetitions).toBe(3);
    expect(next.interval_days).toBe(4);
    expect(getNextIntervalLabel(state, false)).toBe('Ôn lại cuối buổi');
    expect(getNextIntervalLabel(state, true)).toBe('7 ngày');
  });

  it('persists milestone progression and logs review in IndexedDB', async () => {
    const adapter = new IndexedDbAdapter(`teo_srs_fixed_${crypto.randomUUID()}`);
    const folder = await adapter.createFolder({ name: 'Test SRS' });

    const wordNew = await adapter.createWord({
      folder_id: folder.id,
      term: 'eloquent',
      meaning: 'hùng biện',
      ipa: '/ˈel.ə.kwənt/',
      example: 'She gave an eloquent speech.',
      image_url: 'https://example.com/eloquent.jpg',
    });

    const checkNow = new Date(Date.now() + 60_000);
    const queue = await getDueStudyQueue(folder.id, checkNow, adapter);
    expect(queue.map((w) => w.id)).toEqual([wordNew.id]);

    // First attempt had a mistake -> requeued, milestone stays 0
    const failedAttempt = await submitWordReview(wordNew, false, checkNow, adapter);
    expect(failedAttempt.result.requeueInSession).toBe(true);
    expect(failedAttempt.updatedWord.repetitions).toBe(0);

    // Second attempt passed cleanly -> moves to milestone 1 (1 day)
    const cleanAttempt = await submitWordReview(wordNew, true, checkNow, adapter);
    expect(cleanAttempt.result.requeueInSession).toBe(false);
    expect(cleanAttempt.updatedWord.interval_days).toBe(1);
    expect(cleanAttempt.updatedWord.repetitions).toBe(1);
    expect(cleanAttempt.updatedWord.status).toBe('learning');

    const logs = await adapter.listReviewLogs();
    expect(logs).toHaveLength(2);
  });
});
