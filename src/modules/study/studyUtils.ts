import type { Word } from '@/core/types/models';

export type StudyStage = 1 | 2 | 3;

export interface ListeningChoice {
  wordId: string;
  meaning: string;
  isCorrect: boolean;
}

export interface SpellingCharFeedback {
  char: string;
  status: 'correct' | 'wrong';
}

export interface SpellingCheckResult {
  isCorrect: boolean;
  chars: SpellingCharFeedback[];
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Replaces occurrences of the target English term in an example sentence with blanks
 * for the optional cloze-challenge Flashcard front mode.
 */
export function maskTermInExample(example: string, term: string): string {
  const cleaned = term.trim();
  if (!cleaned || !example) return example;
  const escaped = escapeRegExp(cleaned);
  const regex = new RegExp(`\\b${escaped}(?:s|es|ed|ing)?\\b`, 'gi');
  return example.replace(regex, '_____');
}

/**
 * Builds up to `maxChoices` multiple-choice options for Stage 2 (Listening),
 * ensuring unique meanings and always including the target word.
 */
export function buildListeningChoices(
  targetWord: Word,
  allWords: Word[],
  maxChoices = 4
): ListeningChoice[] {
  const normalizedTargetMeaning = targetWord.meaning.trim().toLowerCase();
  const seenMeanings = new Set<string>([normalizedTargetMeaning]);
  const distractors: ListeningChoice[] = [];

  const pool = [...allWords].filter((w) => w.id !== targetWord.id);
  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  for (const candidate of pool) {
    if (distractors.length >= maxChoices - 1) break;
    const key = candidate.meaning.trim().toLowerCase();
    if (!key || seenMeanings.has(key)) continue;
    seenMeanings.add(key);
    distractors.push({
      wordId: candidate.id,
      meaning: candidate.meaning,
      isCorrect: false,
    });
  }

  const choices: ListeningChoice[] = [
    {
      wordId: targetWord.id,
      meaning: targetWord.meaning,
      isCorrect: true,
    },
    ...distractors,
  ];

  // Shuffle final choices
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }

  return choices;
}

/**
 * Compares typed spelling against expected term (case-insensitive, trimmed)
 * and produces per-character feedback for Stage 3 (Typing / Dictation).
 */
export function compareTypedSpelling(typed: string, expected: string): SpellingCheckResult {
  const cleanTyped = typed.trim();
  const cleanExpected = expected.trim();
  const normTyped = cleanTyped.toLowerCase();
  const normExpected = cleanExpected.toLowerCase();

  if (normTyped === normExpected) {
    return {
      isCorrect: true,
      chars: cleanExpected.split('').map((char) => ({ char, status: 'correct' })),
    };
  }

  const maxLen = Math.max(cleanTyped.length, cleanExpected.length);
  const chars: SpellingCharFeedback[] = [];

  for (let i = 0; i < maxLen; i++) {
    const typedChar = cleanTyped[i];
    const expectedChar = cleanExpected[i];
    if (typedChar !== undefined && expectedChar !== undefined) {
      chars.push({
        char: typedChar,
        status: typedChar.toLowerCase() === expectedChar.toLowerCase() ? 'correct' : 'wrong',
      });
    } else if (typedChar !== undefined) {
      chars.push({ char: typedChar, status: 'wrong' });
    } else if (expectedChar !== undefined) {
      chars.push({ char: '·', status: 'wrong' });
    }
  }

  return { isCorrect: false, chars };
}
