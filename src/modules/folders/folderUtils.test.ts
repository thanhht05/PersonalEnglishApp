import { describe, expect, it } from 'vitest';
import type { Word } from '@/core/types/models';
import { filterWords, getMasteryPercent } from './folderUtils';

const sampleWords: Word[] = [
  {
    id: '1',
    folder_id: 'f1',
    term: 'resilient',
    meaning: 'kiên cường',
    ipa: '/rɪˈzɪl.jənt/',
    example: 'She is resilient.',
    image_url: 'https://example.com/1.jpg',
    audio_url: null,
    note: null,
    ease_factor: 2.5,
    interval_days: 0,
    repetitions: 0,
    next_review_at: '2026-12-12T00:00:00.000Z',
    last_reviewed_at: null,
    status: 'new',
    created_at: '2026-12-12T00:00:00.000Z',
  },
  {
    id: '2',
    folder_id: 'f1',
    term: 'serene',
    meaning: 'thanh bình',
    ipa: '/səˈriːn/',
    example: 'A serene morning.',
    image_url: 'https://example.com/2.jpg',
    audio_url: null,
    note: null,
    ease_factor: 2.6,
    interval_days: 14,
    repetitions: 4,
    next_review_at: '2026-12-26T00:00:00.000Z',
    last_reviewed_at: '2026-12-12T00:00:00.000Z',
    status: 'mastered',
    created_at: '2026-12-10T00:00:00.000Z',
  },
];

describe('folderUtils (Module 3)', () => {
  it('filters words by English term, Vietnamese meaning, and status', () => {
    expect(filterWords(sampleWords, '', 'all')).toHaveLength(2);
    expect(filterWords(sampleWords, 'RESIL', 'all').map((w) => w.id)).toEqual(['1']);
    expect(filterWords(sampleWords, 'thanh bình', 'all').map((w) => w.id)).toEqual(['2']);
    expect(filterWords(sampleWords, '', 'mastered').map((w) => w.id)).toEqual(['2']);
    expect(filterWords(sampleWords, 'serene', 'new')).toHaveLength(0);
  });

  it('computes mastery percentage safely', () => {
    expect(getMasteryPercent(0, 0)).toBe(0);
    expect(getMasteryPercent(1, 3)).toBe(33);
    expect(getMasteryPercent(5, 5)).toBe(100);
  });
});
