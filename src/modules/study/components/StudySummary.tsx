import { Link } from 'react-router-dom';
import { Trophy, RotateCcw, FolderOpen, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui';

export interface StudySummaryProps {
  totalCompleted: number;
  requeuedCount: number;
  isPracticeMode: boolean;
  folderId?: string;
  onRestart: () => void;
}

export function StudySummary({
  totalCompleted,
  requeuedCount,
  isPracticeMode,
  folderId,
  onRestart,
}: StudySummaryProps) {
  const totalAttempts = totalCompleted + requeuedCount;
  const accuracy =
    totalAttempts > 0 ? Math.max(0, Math.round((totalCompleted / totalAttempts) * 100)) : 100;

  return (
    <div className="mx-auto max-w-lg rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 text-center shadow-sm">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
        <Trophy className="h-8 w-8" />
      </div>

      {isPracticeMode && (
        <span className="mt-4 inline-flex items-center rounded-full bg-sky-50 border border-sky-200 px-3 py-1 text-xs font-semibold text-sky-700">
          Chế độ ôn tự do — Không thay đổi tiến độ SRS
        </span>
      )}

      <h2 className="mt-3 text-2xl font-bold text-slate-900">Hoàn thành buổi ôn!</h2>
      <p className="mt-1.5 text-sm text-slate-500">
        {isPracticeMode
          ? 'Bạn đã luyện xong toàn bộ 3 giai đoạn (Flashcard → Nghe → Viết lại). Lịch ôn chính thức vẫn giữ nguyên.'
          : 'Bạn đã hoàn tất trọn vẹn 3 giai đoạn cho tất cả từ đến hạn. Các từ đã được hẹn lịch ôn mới theo thang 1→2→4→7→15→30 ngày.'}
      </p>

      <div className="mt-6 grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl bg-indigo-50/70 p-3.5">
          <p className="text-2xl font-extrabold text-indigo-700">{totalCompleted}</p>
          <p className="mt-0.5 text-xs font-medium text-indigo-900/70">Từ đã xong</p>
        </div>
        <div className="rounded-2xl bg-emerald-50/70 p-3.5">
          <p className="text-2xl font-extrabold text-emerald-700">{accuracy}%</p>
          <p className="mt-0.5 text-xs font-medium text-emerald-900/70">Độ chính xác</p>
        </div>
        <div className="rounded-2xl bg-amber-50/70 p-3.5">
          <p className="text-2xl font-extrabold text-amber-700">{requeuedCount}</p>
          <p className="mt-0.5 text-xs font-medium text-amber-900/70">Lượt ôn lại</p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
        <Link to="/" className="sm:flex-1">
          <Button fullWidth leftIcon={<LayoutDashboard className="h-4 w-4" />}>
            Về Tổng quan
          </Button>
        </Link>
        <Link to={folderId ? `/folders/${folderId}` : '/folders'} className="sm:flex-1">
          <Button fullWidth variant="secondary" leftIcon={<FolderOpen className="h-4 w-4" />}>
            {folderId ? 'Về thư mục' : 'Thư mục'}
          </Button>
        </Link>
      </div>

      <button
        type="button"
        onClick={onRestart}
        className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 cursor-pointer"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        {isPracticeMode ? 'Ôn tự do lại lần nữa' : 'Kiểm tra lại từ đến hạn'}
      </button>
    </div>
  );
}
