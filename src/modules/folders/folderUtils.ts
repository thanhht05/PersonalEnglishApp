import type { Word, WordStatus } from '@/core/types/models';

export type WordStatusFilter = 'all' | WordStatus;

export function filterWords(
  words: Word[],
  searchQuery: string,
  statusFilter: WordStatusFilter
): Word[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return words.filter((word) => {
    if (statusFilter !== 'all' && word.status !== statusFilter) {
      return false;
    }
    if (!normalizedQuery) return true;

    return (
      word.term.toLowerCase().includes(normalizedQuery) ||
      word.meaning.toLowerCase().includes(normalizedQuery) ||
      (word.ipa ?? '').toLowerCase().includes(normalizedQuery)
    );
  });
}

export function getMasteryPercent(mastered: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((mastered / total) * 100));
}
