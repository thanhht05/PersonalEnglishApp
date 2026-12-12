import { describe, expect, it } from 'vitest';
import type { Word } from '@/core/types/models';
import {
  buildListeningChoices,
  compareTypedSpelling,
  maskTermInExample,
} from './studyUtils';

function makeWord(id: string, term: string, meaning: string): Word {
  return {
    id,
    folder_id: 'f1',
    term,
    meaning,
    ipa: '/test/',
    example: `Example using ${term}.`,
    image_url: 'https://example.com/img.jpg',
    audio_url: null,
    note: null,
    ease_factor: 2.5,
    interval_days: 0,
    repetitions: 0,
    next_review_at: '2026-12-12T00:00:00.000Z',
    last_reviewed_at: null,
    status: 'new',
    created_at: '2026-12-12T00:00:00.000Z',
  };
}

describe('studyUtils (Module 6)', () => {
  it('masks target term inside example sentence for cloze mode', () => {
    expect(maskTermInExample('She is very resilient every day.', 'resilient')).toBe(
      'She is very _____ every day.'
    );
  });

  it('builds unique multiple-choice options including the target word', () => {
    const words = [
      makeWord('1', 'resilient', 'kiên cường'),
      makeWord('2', 'serene', 'thanh bình'),
      makeWord('3', 'candid', 'thẳng thắn'),
      makeWord('4', 'eloquent', 'hùng biện'),
      makeWord('5', 'vivid', 'sống động'),
    ];

    const choices = buildListeningChoices(words[0], words, 4);
    expect(choices).toHaveLength(4);
    expect(choices.filter((c) => c.isCorrect)).toHaveLength(1);
    expect(choices.find((c) => c.isCorrect)?.wordId).toBe('1');
    expect(new Set(choices.map((c) => c.meaning)).size).toBe(4);
  });

  it('gracefully handles small libraries with only 1 word', () => {
    const onlyWord = makeWord('1', 'coffee', 'cà phê');
    const choices = buildListeningChoices(onlyWord, [onlyWord], 4);
    expect(choices).toHaveLength(1);
    expect(choices[0].isCorrect).toBe(true);
  });

  it('compares typed spelling case-insensitively and flags wrong characters', () => {
    const ok = compareTypedSpelling('  Resilient ', 'resilient');
    expect(ok.isCorrect).toBe(true);
    expect(ok.chars.every((c) => c.status === 'correct')).toBe(true);

    const wrong = compareTypedSpelling('resilant', 'resilient');
    expect(wrong.isCorrect).toBe(false);
    expect(wrong.chars.some((c) => c.status === 'wrong')).toBe(true);
  });
});
