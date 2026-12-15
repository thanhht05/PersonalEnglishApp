import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import type { StudyStage } from '../studyUtils';

export interface StudyProgressBarProps {
  backTo: string;
  completedCount: number;
  totalCount: number;
  currentStage: StudyStage;
  isPracticeMode?: boolean;
}

const stageLabels: Record<StudyStage, string> = {
  1: '1/3 Thẻ',
  2: '2/3 Nghe',
  3: '3/3 Viết',
};

export function StudyProgressBar({
  backTo,
  completedCount,
  totalCount,
  currentStage,
  isPracticeMode = false,
}: StudyProgressBarProps) {
  const progressPct =
    totalCount > 0 ? Math.min(100, Math.round((completedCount / totalCount) * 100)) : 0;

  return (
    <div className="flex items-center gap-3 py-1">
      <Link
        to={backTo}
        aria-label="Thoát buổi ôn"
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 transition-colors"
      >
        <X className="h-5 w-5" />
      </Link>

      <div className="flex-1 space-y-1">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isPracticeMode ? 'bg-sky-500' : 'bg-indigo-600'
            }`}
            style={{ width: `${Math.max(progressPct, totalCount > 0 ? 6 : 0)}%` }}
          />
        </div>
      </div>

      <span className="shrink-0 text-xs font-bold text-slate-600 tabular-nums">
        {completedCount}/{totalCount}
      </span>

      <span
        className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold select-none ${
          isPracticeMode
            ? 'bg-sky-100 text-sky-700'
            : 'bg-indigo-100 text-indigo-700'
        }`}
      >
        {stageLabels[currentStage]}
      </span>
    </div>
  );
}
