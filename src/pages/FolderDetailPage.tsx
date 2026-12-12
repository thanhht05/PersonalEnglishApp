import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Pencil, Play, Plus, Search } from 'lucide-react';
import { Button, EmptyState, Skeleton, useToast } from '@/components/ui';
import type { CreateFolderInput, WordStatus } from '@/core/types/models';
import { getFolderIcon } from '@/modules/folders/folderPresets';
import { filterWords, type WordStatusFilter } from '@/modules/folders/folderUtils';
import { useFolderDetail } from '@/modules/folders/useFolderDetail';
import { FolderFormModal } from '@/modules/folders/components/FolderFormModal';

const statusTabs: Array<{ value: WordStatusFilter; label: string }> = [
  { value: 'all', label: 'Tất cả' },
  { value: 'new', label: 'Mới' },
  { value: 'learning', label: 'Đang học' },
  { value: 'mastered', label: 'Đã thuộc' },
];

const statusBadgeStyles: Record<WordStatus, { label: string; className: string }> = {
  new: { label: 'Mới', className: 'bg-indigo-50 text-indigo-700 border-indigo-200/70' },
  learning: { label: 'Đang học', className: 'bg-amber-50 text-amber-700 border-amber-200/70' },
  mastered: { label: 'Đã thuộc', className: 'bg-emerald-50 text-emerald-700 border-emerald-200/70' },
};

export function FolderDetailPage() {
  const { folderId } = useParams();
  const { folder, words, loading, notFound, error, updateFolder } = useFolderDetail(folderId);
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<WordStatusFilter>('all');
  const [editOpen, setEditOpen] = useState(false);

  const dueCount = useMemo(() => {
    const nowIso = new Date().toISOString();
    return words.filter((w) => w.next_review_at <= nowIso).length;
  }, [words]);

  const filteredWords = useMemo(
    () => filterWords(words, search, statusFilter),
    [words, search, statusFilter]
  );

  const handleSaveFolder = async (values: CreateFolderInput) => {
    await updateFolder(values);
    showToast(`Đã cập nhật thư mục "${values.name}".`, 'success');
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
    );
  }

  if (notFound || !folder) {
    return (
      <div className="space-y-4">
        <Link to="/folders">
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Quay lại Thư mục
          </Button>
        </Link>
        <EmptyState
          icon={<BookOpen className="h-7 w-7" />}
          title="Không tìm thấy thư mục"
          description="Thư mục này có thể đã bị xóa hoặc đường dẫn không hợp lệ."
          action={
            <Link to="/folders">
              <Button>Về danh sách thư mục</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const FolderIcon = getFolderIcon(folder.icon);

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <Link to="/folders">
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Thư mục
          </Button>
        </Link>
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<Pencil className="h-4 w-4" />}
          onClick={() => setEditOpen(true)}
        >
          Sửa thư mục
        </Button>
      </div>

      {/* Folder Hero Card */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs"
              style={{ backgroundColor: folder.color }}
            >
              <FolderIcon className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-xl font-bold text-slate-900">{folder.name}</h1>
              <p className="mt-0.5 text-sm text-slate-500">
                {words.length} từ vựng • {dueCount} từ cần ôn hôm nay
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {dueCount > 0 && (
              <Link to={`/study/${folder.id}`}>
                <Button leftIcon={<Play className="h-4 w-4" />}>Ôn thư mục ({dueCount})</Button>
              </Link>
            )}
            <Button
              variant={dueCount > 0 ? 'secondary' : 'primary'}
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() =>
                showToast('Form thêm từ vựng (Hình ảnh + Ví dụ + IPA) sẽ được gắn ở Module 4.', 'info')
              }
            >
              Thêm từ mới
            </Button>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Search & Status Filter */}
      {words.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm từ tiếng Anh, nghĩa tiếng Việt hoặc IPA..."
              className="w-full min-h-11 rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {statusTabs.map((tab) => {
              const active = statusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
                  className={[
                    'shrink-0 rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer',
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50',
                  ].join(' ')}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Word List */}
      {words.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-7 w-7" />}
          title="Thư mục chưa có từ nào"
          description="Ở Module 4, bạn sẽ có thể thêm từ mới tại đây với đầy đủ Hình ảnh minh họa, Câu ví dụ và Phiên âm IPA tự động."
        />
      ) : filteredWords.length === 0 ? (
        <EmptyState
          icon={<Search className="h-7 w-7" />}
          title="Không có từ nào khớp bộ lọc"
          description="Thử đổi từ khóa tìm kiếm hoặc chọn trạng thái khác."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filteredWords.map((word) => {
            const badge = statusBadgeStyles[word.status];
            return (
              <div
                key={word.id}
                className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs"
              >
                <img
                  src={word.image_url}
                  alt={word.term}
                  loading="lazy"
                  className="h-16 w-16 shrink-0 rounded-xl object-cover bg-slate-100"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-base font-bold text-slate-900">{word.term}</h3>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <p className="text-xs text-indigo-600 font-medium">{word.ipa}</p>
                  <p className="mt-1 truncate text-sm text-slate-600">{word.meaning}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <FolderFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSubmit={handleSaveFolder}
        initialFolder={folder}
      />
    </div>
  );
}
