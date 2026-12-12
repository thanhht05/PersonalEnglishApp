import { Layers, Headphones, Keyboard, Check } from 'lucide-react';
import type { StudyStage } from '../studyUtils';

export interface StudyProgressBarProps {
  completedCount: number;
  totalCount: number;
  currentStage: StudyStage;
}

const stageMeta: Array<{ stage: StudyStage; label: string; icon: typeof Layers }> = [
  { stage: 1, label: '1. Flashcard', icon: Layers },
  { stage: 2, label: '2. Nghe', icon: Headphones },
  { stage: 3, label: '3. Viết lại', icon: Keyboard },
];

export function StudyProgressBar({
  completedCount,
  totalCount,
  currentStage,
}: StudyProgressBarProps) {
  const progressPct = totalCount > 0 ? Math.min(100, Math.round((completedCount / totalCount) * 100)) : 0;

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
        <span>Tiến độ buổi ôn</span>
        <span className="text-indigo-600">
          {completedCount} / {totalCount} từ
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Non-clickable strict stage indicator */}
      <div className="grid grid-cols-3 gap-2 pt-1" aria-label="Giai đoạn hiện tại của từ">
        {stageMeta.map(({ stage, label, icon: Icon }) => {
          const isDone = stage < currentStage;
          const isCurrent = stage === currentStage;
          return (
            <div
              key={stage}
              className={[
                'flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors select-none',
                isCurrent
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : isDone
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                    : 'bg-slate-100 text-slate-400',
              ].join(' ')}
            >
              {isDone ? <Check className="h-3.5 w-3.5 shrink-0" /> : <Icon className="h-3.5 w-3.5 shrink-0" />}
              <span className="truncate">{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
