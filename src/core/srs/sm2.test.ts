import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { IndexedDbAdapter } from '@/core/storage';
import {
  DEFAULT_EASE_FACTOR,
  MIN_EASE_FACTOR,
  calculateNextReview,
  previewReviewIntervals,
} from './sm2';
import { getDueStudyQueue, submitWordReview } from './srsService';

describe('SM-2 SRS Engine (Module 5)', () => {
  const baseDate = new Date('2026-12-12T10:00:00.000Z');

  it('progresses intervals on repeated Good ratings and promotes to mastered at >= 21 days', () => {
    let state = { ease_factor: DEFAULT_EASE_FACTOR, interval_days: 0, repetitions: 0 };

    const r1 = calculateNextReview(state, 'good', baseDate);
    expect(r1.interval_days).toBe(1);
    expect(r1.repetitions).toBe(1);
    expect(r1.status).toBe('learning');
    expect(r1.requeueInSession).toBe(false);

    state = r1;
    const r2 = calculateNextReview(state, 'good', baseDate);
    expect(r2.interval_days).toBe(3);
    expect(r2.repetitions).toBe(2);
    expect(r2.status).toBe('learning');

    state = r2;
    const r3 = calculateNextReview(state, 'good', baseDate);
    expect(r3.interval_days).toBe(8);
    expect(r3.status).toBe('learning');

    state = r3;
    const r4 = calculateNextReview(state, 'good', baseDate);
    expect(r4.interval_days).toBe(20);
    expect(r4.status).toBe('learning');

    state = r4;
    const r5 = calculateNextReview(state, 'good', baseDate);
    expect(r5.interval_days).toBe(50);
    expect(r5.status).toBe('mastered');
  });

  it('resets progress, requeues in session, and clamps ease_factor on Again', () => {
    const res = calculateNextReview(
      { ease_factor: 1.35, interval_days: 30, repetitions: 5 },
      'again',
      baseDate
    );

    expect(res.repetitions).toBe(0);
    expect(res.interval_days).toBe(0);
    expect(res.ease_factor).toBe(MIN_EASE_FACTOR);
    expect(res.status).toBe('learning');
    expect(res.requeueInSession).toBe(true);
    expect(res.next_review_at).toBe(baseDate.toISOString());
  });

  it('handles Hard and Easy ratings and formats preview labels in Vietnamese', () => {
    const newCard = { ease_factor: DEFAULT_EASE_FACTOR, interval_days: 0, repetitions: 0 };
    const previews = previewReviewIntervals(newCard, baseDate);

    expect(previews).toEqual({
      again: 'Ôn lại ngay',
      hard: '1 ngày',
      good: '1 ngày',
      easy: '4 ngày',
    });

    const easyNext = calculateNextReview(newCard, 'easy', baseDate);
    expect(easyNext.ease_factor).toBe(2.65);
    expect(easyNext.interval_days).toBe(4);
  });

  it('persists updated SRS fields, records review log, and orders due queue properly', async () => {
    const adapter = new IndexedDbAdapter(`teo_srs_test_${crypto.randomUUID()}`);
    const folder = await adapter.createFolder({ name: 'Test SRS' });

    const wordNew = await adapter.createWord({
      folder_id: folder.id,
      term: 'eloquent',
      meaning: 'hùng biện',
      ipa: '/ˈel.ə.kwənt/',
      example: 'She gave an eloquent speech.',
      image_url: 'https://example.com/eloquent.jpg',
    });

    const wordLearning = await adapter.createWord({
      folder_id: folder.id,
      term: 'candid',
      meaning: 'thẳng thắn',
      ipa: '/ˈkæn.dɪd/',
      example: 'He was candid about his mistakes.',
      image_url: 'https://example.com/candid.jpg',
    });

    await adapter.updateWord(wordLearning.id, {
      status: 'learning',
      next_review_at: '2026-12-11T00:00:00.000Z',
    });

    const checkNow = new Date(Date.now() + 60_000);
    const queue = await getDueStudyQueue(folder.id, checkNow, adapter);
    expect(queue.map((w) => w.id)).toEqual([wordLearning.id, wordNew.id]);

    const { updatedWord, result } = await submitWordReview(wordNew, 'easy', checkNow, adapter);
    expect(result.interval_days).toBe(4);
    expect(updatedWord.interval_days).toBe(4);
    expect(updatedWord.status).toBe('learning');

    const logs = await adapter.listReviewLogs();
    expect(logs).toHaveLength(1);
    expect(logs[0].word_id).toBe(wordNew.id);
    expect(logs[0].rating).toBe('easy');
  });
});
