import { BarChart3, Award } from 'lucide-react';
import type { DayActivityPoint } from '../dashboardStats';

export interface WeeklyActivityChartProps {
  data: DayActivityPoint[];
  longestStreak: number;
}

export function WeeklyActivityChart({ data, longestStreak }: WeeklyActivityChartProps) {
  const maxCount = Math.max(4, ...data.map((d) => d.count));
  const total7Days = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Hoạt động 7 ngày gần nhất</h2>
            <p className="text-xs text-slate-500">Tổng cộng {total7Days} lượt ôn hoàn thành</p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200/70 px-3 py-1 text-xs font-semibold text-amber-800">
          <Award className="h-3.5 w-3.5 text-amber-600" />
          Kỷ lục: {longestStreak} ngày
        </span>
      </div>

      <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
        {data.map((point) => {
          const heightPct = point.count > 0 ? Math.max(14, Math.round((point.count / maxCount) * 100)) : 6;
          return (
            <div key={point.dateKey} className="flex flex-col items-center gap-1.5 h-full justify-end">
              <span
                className={`text-[11px] font-bold ${
                  point.count > 0 ? 'text-slate-700' : 'text-slate-300'
                }`}
              >
                {point.count}
              </span>
              <div className="w-full max-w-9 flex-1 flex items-end">
                <div
                  className={[
                    'w-full rounded-t-lg transition-all duration-300',
                    point.isToday
                      ? 'bg-indigo-600'
                      : point.count > 0
                        ? 'bg-indigo-300'
                        : 'bg-slate-100',
                  ].join(' ')}
                  style={{ height: `${heightPct}%` }}
                />
              </div>
              <span
                className={`text-[11px] font-semibold truncate max-w-full ${
                  point.isToday ? 'text-indigo-700' : 'text-slate-400'
                }`}
              >
                {point.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
