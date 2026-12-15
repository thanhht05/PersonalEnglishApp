import { Link } from 'react-router-dom';
import { Pencil, Repeat, Trash2 } from 'lucide-react';
import { AudioButton } from '@/components/ui';
import type { Word, WordStatus } from '@/core/types/models';
import { HighlightedExample } from './HighlightedExample';

export interface WordCardProps {
  word: Word;
  onEdit: (word: Word) => void;
  onDelete: (word: Word) => void;
}

const statusBadgeStyles: Record<WordStatus, { label: string; className: string }> = {
  new: { label: 'Mới', className: 'bg-indigo-50 text-indigo-700 border-indigo-200/70' },
  learning: { label: 'Đang học', className: 'bg-amber-50 text-amber-700 border-amber-200/70' },
  mastered: { label: 'Đã thuộc', className: 'bg-emerald-50 text-emerald-700 border-emerald-200/70' },
};

export function WordCard({ word, onEdit, onDelete }: WordCardProps) {
  const badge = statusBadgeStyles[word.status];

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-shadow hover:shadow-md">
      <div className="flex gap-3.5 p-4">
        {word.image_url && (
          <img
            src={word.image_url}
            alt={word.term}
            loading="lazy"
            className="h-20 w-20 shrink-0 rounded-xl object-cover bg-slate-100 border border-slate-100"
          />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-slate-900">{word.term}</h3>
                <AudioButton term={word.term} audioUrl={word.audio_url} wordId={word.id} size="sm" />
              </div>
              {word.ipa && (
                <p className="mt-0.5 text-xs font-medium text-indigo-600">{word.ipa}</p>
              )}
            </div>
            <span
              className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badge.className}`}
            >
              {badge.label}
            </span>
          </div>
          <p className="mt-1.5 text-sm font-medium text-slate-800">{word.meaning}</p>
        </div>
      </div>

      <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-3 flex-1">
        <HighlightedExample example={word.example} term={word.term} className="text-xs" />
        {word.note && (
          <p className="mt-1.5 text-xs italic text-slate-500">Ghi chú: {word.note}</p>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-3 py-2">
        <Link
          to={`/study/${word.folder_id}?mode=practice&wordId=${word.id}`}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 transition-colors"
        >
          <Repeat className="h-3.5 w-3.5" />
          Ôn lại
        </Link>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(word)}
            aria-label={`Sửa từ ${word.term}`}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
            Sửa
          </button>
          <button
            type="button"
            onClick={() => onDelete(word)}
            aria-label={`Xóa từ ${word.term}`}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Xóa
          </button>
        </div>
      </div>
    </article>
  );
}
