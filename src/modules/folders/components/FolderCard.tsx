import { Link } from 'react-router-dom';
import { Pencil, Play, Repeat, Trash2, CheckCircle2, Clock } from 'lucide-react';
import type { FolderWithStats } from '@/core/types/models';
import { getFolderIcon } from '../folderPresets';
import { getMasteryPercent } from '../folderUtils';

export interface FolderCardProps {
  folder: FolderWithStats;
  onEdit: (folder: FolderWithStats) => void;
  onDelete: (folder: FolderWithStats) => void;
}

export function FolderCard({ folder, onEdit, onDelete }: FolderCardProps) {
  const Icon = getFolderIcon(folder.icon);
  const masteryPct = getMasteryPercent(folder.mastered_words, folder.total_words);

  return (
    <article className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition-all hover:border-indigo-200 hover:shadow-md">
      <Link to={`/folders/${folder.id}`} className="block focus:outline-none">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
              style={{ backgroundColor: folder.color }}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                {folder.name}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {folder.total_words} từ • {folder.mastered_words} đã thuộc
              </p>
            </div>
          </div>

          {folder.due_words > 0 ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 border border-amber-200/80 px-2.5 py-1 text-xs font-bold text-amber-700">
              <Clock className="h-3.5 w-3.5" />
              {folder.due_words} cần ôn
            </span>
          ) : folder.total_words > 0 ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Đã xong
            </span>
          ) : null}
        </div>

        {/* Mastery Progress Bar */}
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Tiến độ thuộc</span>
            <span className="font-semibold text-slate-700">{masteryPct}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${masteryPct}%`,
                backgroundColor: folder.color,
              }}
            />
          </div>
        </div>
      </Link>

      {/* Action Bar */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        {folder.due_words > 0 ? (
          <Link
            to={`/study/${folder.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors"
          >
            <Play className="h-3.5 w-3.5 fill-indigo-600" />
            Ôn ngay ({folder.due_words})
          </Link>
        ) : folder.total_words > 0 ? (
          <Link
            to={`/study/${folder.id}?mode=practice`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-100 transition-colors"
          >
            <Repeat className="h-3.5 w-3.5" />
            Ôn tự do
          </Link>
        ) : (
          <Link
            to={`/folders/${folder.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            Xem từ vựng
          </Link>
        )}

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(folder)}
            aria-label={`Sửa thư mục ${folder.name}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(folder)}
            aria-label={`Xóa thư mục ${folder.name}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
