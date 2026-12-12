import { Link } from 'react-router-dom';
import {
  Flame,
  BookOpenCheck,
  Clock,
  Plus,
  Play,
  Sparkles,
  Cloud,
  HardDrive,
  Repeat,
  Target,
  CheckCircle2,
} from 'lucide-react';
import { Button, Skeleton } from '@/components/ui';
import { storageMode } from '@/core/storage';
import { getFolderIcon } from '@/modules/folders/folderPresets';
import { useDashboard } from '@/modules/dashboard/useDashboard';
import { WeeklyActivityChart } from '@/modules/dashboard/components/WeeklyActivityChart';

const GOAL_PRESETS = [5, 10, 15, 20];

export function DashboardPage() {
  const {
    overview,
    streak,
    reviewsToday,
    dailyGoal,
    setDailyGoal,
    weeklyActivity,
    dueFolders,
    loading,
    error,
  } = useDashboard();

  const goalPct = Math.min(100, Math.round((reviewsToday / Math.max(1, dailyGoal)) * 100));
  const goalReached = reviewsToday >= dailyGoal;

  const statCards = [
    {
      label: 'Cần ôn hôm nay',
      value: overview.dueToday,
      icon: Clock,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Từ mới',
      value: overview.newWords,
      icon: Sparkles,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Đã thuộc',
      value: overview.masteredWords,
      icon: BookOpenCheck,
      color: 'bg-emerald-50 text-emerald-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Streak + Storage Badge */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Hôm nay học gì?</h1>
            <span
              className={[
                'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                storageMode === 'supabase'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-white text-slate-500',
              ].join(' ')}
            >
              {storageMode === 'supabase' ? (
                <>
                  <Cloud className="h-3 w-3" />
                  Supabase Cloud
                </>
              ) : (
                <>
                  <HardDrive className="h-3 w-3" />
                  Local IndexedDB
                </>
              )}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {streak.currentStreak > 0 && !streak.studiedToday
              ? 'Ôn ít nhất 1 từ hôm nay để giữ chuỗi ngày học của bạn!'
              : 'Lặp lại ngắt quãng 1 → 2 → 4 → 7 → 15 → 30 ngày giúp nhớ từ bền vững.'}
          </p>
        </div>

        <div
          className={[
            'inline-flex items-center gap-2 self-start rounded-2xl border px-4 py-2',
            streak.studiedToday
              ? 'border-amber-200/80 bg-amber-50 text-amber-800'
              : 'border-slate-200 bg-white text-slate-700',
          ].join(' ')}
        >
          <Flame
            className={`h-5 w-5 ${
              streak.currentStreak > 0
                ? 'text-amber-500 fill-amber-500'
                : 'text-slate-300'
            }`}
          />
          <span className="text-sm font-bold">{streak.currentStreak} ngày liên tiếp</span>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* 3 Core Stat Cards */}
      {loading ? (
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
      ) : (
        <section className="grid grid-cols-3 gap-3 sm:gap-4" aria-label="Thống kê hôm nay">
          {statCards.map(({ label, value, icon: Icon, color }) => (
            <div
              key={label}
              className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
            >
              <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>
              <p className="mt-0.5 text-xs font-medium text-slate-500">{label}</p>
            </div>
          ))}
        </section>
      )}

      {/* Daily Goal + Quick Actions */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs space-y-5">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {goalReached ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              ) : (
                <Target className="h-5 w-5 text-indigo-600" />
              )}
              <span className="text-sm font-bold text-slate-900">
                Mục tiêu hôm nay: {reviewsToday} / {dailyGoal} từ
              </span>
            </div>

            <div className="flex items-center gap-1">
              {GOAL_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setDailyGoal(preset)}
                  className={[
                    'rounded-lg px-2 py-1 text-xs font-semibold transition-colors cursor-pointer',
                    dailyGoal === preset
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
                  ].join(' ')}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                goalReached ? 'bg-emerald-500' : 'bg-indigo-600'
              }`}
              style={{ width: `${goalPct}%` }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          {overview.dueToday > 0 ? (
            <Link to="/study" className="sm:flex-1">
              <Button fullWidth size="lg" leftIcon={<Play className="h-5 w-5" />}>
                Bắt đầu ôn tập ({overview.dueToday} từ)
              </Button>
            </Link>
          ) : overview.totalWords > 0 ? (
            <Link to="/study?mode=practice" className="sm:flex-1">
              <Button fullWidth size="lg" leftIcon={<Repeat className="h-5 w-5" />}>
                Đã xong lịch hôm nay • Ôn tự do
              </Button>
            </Link>
          ) : (
            <Link to="/folders" className="sm:flex-1">
              <Button fullWidth size="lg" leftIcon={<Plus className="h-5 w-5" />}>
                Tạo thư mục & thêm từ đầu tiên
              </Button>
            </Link>
          )}

          <Link to="/folders" className="sm:flex-1">
            <Button
              fullWidth
              size="lg"
              variant="secondary"
              leftIcon={<Plus className="h-5 w-5" />}
            >
              Vào thư mục từ vựng ({overview.totalWords})
            </Button>
          </Link>
        </div>
      </section>

      {/* Weekly Activity Chart */}
      {!loading && (
        <WeeklyActivityChart data={weeklyActivity} longestStreak={streak.longestStreak} />
      )}

      {/* Due Folders Quick List */}
      {!loading && dueFolders.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Thư mục có từ cần ôn ngay</h2>
            <Link to="/folders" className="text-xs font-semibold text-indigo-600 hover:underline">
              Xem tất cả
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {dueFolders.slice(0, 4).map((folder) => {
              const Icon = getFolderIcon(folder.icon);
              return (
                <div
                  key={folder.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs"
                >
                  <Link
                    to={`/folders/${folder.id}`}
                    className="flex items-center gap-3 min-w-0 flex-1"
                  >
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                      style={{ backgroundColor: folder.color }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{folder.name}</p>
                      <p className="text-xs text-amber-700 font-semibold">
                        {folder.due_words} từ cần ôn
                      </p>
                    </div>
                  </Link>
                  <Link to={`/study/${folder.id}`}>
                    <Button size="sm" leftIcon={<Play className="h-3.5 w-3.5" />}>
                      Ôn
                    </Button>
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
