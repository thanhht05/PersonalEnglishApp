import { useCallback, useEffect, useMemo, useState } from 'react';
import { storage } from '@/core/storage';
import type { FolderWithStats, ReviewLog, Word } from '@/core/types/models';
import {
  buildLast7DaysActivity,
  calculateStreak,
  computeWordOverview,
  countReviewsToday,
} from './dashboardStats';

const DAILY_GOAL_KEY = 'teo_english_daily_goal';
const DEFAULT_DAILY_GOAL = 10;

function loadStoredDailyGoal(): number {
  try {
    const raw = window.localStorage.getItem(DAILY_GOAL_KEY);
    const parsed = raw ? Number(raw) : NaN;
    if (Number.isFinite(parsed) && parsed >= 5 && parsed <= 100) {
      return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_DAILY_GOAL;
}

export function useDashboard() {
  const [words, setWords] = useState<Word[]>([]);
  const [folders, setFolders] = useState<FolderWithStats[]>([]);
  const [logs, setLogs] = useState<ReviewLog[]>([]);
  const [dailyGoal, setDailyGoalState] = useState<number>(() => loadStoredDailyGoal());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const [allWords, folderStats, allLogs] = await Promise.all([
        storage.listAllWords(),
        storage.listFoldersWithStats(),
        storage.listReviewLogs(),
      ]);
      setWords(allWords);
      setFolders(folderStats);
      setLogs(allLogs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải dữ liệu tổng quan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const setDailyGoal = useCallback((goal: number) => {
    setDailyGoalState(goal);
    try {
      window.localStorage.setItem(DAILY_GOAL_KEY, String(goal));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const overview = useMemo(() => computeWordOverview(words), [words]);
  const streak = useMemo(() => calculateStreak(logs), [logs]);
  const reviewsToday = useMemo(() => countReviewsToday(logs), [logs]);
  const weeklyActivity = useMemo(() => buildLast7DaysActivity(logs), [logs]);
  const dueFolders = useMemo(
    () => folders.filter((f) => f.due_words > 0).sort((a, b) => b.due_words - a.due_words),
    [folders]
  );

  return {
    overview,
    streak,
    reviewsToday,
    dailyGoal,
    setDailyGoal,
    weeklyActivity,
    dueFolders,
    loading,
    error,
    refresh,
  };
}
