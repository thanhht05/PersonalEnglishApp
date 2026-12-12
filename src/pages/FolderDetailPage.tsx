import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Pencil, Play, Plus, Repeat, Search } from 'lucide-react';
import { Button, EmptyState, Skeleton, useToast } from '@/components/ui';
import { storage } from '@/core/storage';
import type { CreateFolderInput, CreateWordInput, Word } from '@/core/types/models';
import { getFolderIcon } from '@/modules/folders/folderPresets';
import { filterWords, type WordStatusFilter } from '@/modules/folders/folderUtils';
import { useFolderDetail } from '@/modules/folders/useFolderDetail';
import { FolderFormModal } from '@/modules/folders/components/FolderFormModal';
import { WordCard } from '@/modules/words/components/WordCard';
import { WordFormModal } from '@/modules/words/components/WordFormModal';
import { DeleteWordModal } from '@/modules/words/components/DeleteWordModal';

const statusTabs: Array<{ value: WordStatusFilter; label: string }> = [
  { value: 'all', label: 'Tất cả' },
  { value: 'new', label: 'Mới' },
  { value: 'learning', label: 'Đang học' },
  { value: 'mastered', label: 'Đã thuộc' },
];

export function FolderDetailPage() {
  const { folderId } = useParams();
  const { folder, words, loading, notFound, error, refresh, updateFolder } =
    useFolderDetail(folderId);
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<WordStatusFilter>('all');
  const [editFolderOpen, setEditFolderOpen] = useState(false);

  const [wordFormOpen, setWordFormOpen] = useState(false);
  const [editingWord, setEditingWord] = useState<Word | null>(null);
  const [deletingWord, setDeletingWord] = useState<Word | null>(null);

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

  const handleOpenCreateWord = () => {
    setEditingWord(null);
    setWordFormOpen(true);
  };

  const handleOpenEditWord = (word: Word) => {
    setEditingWord(word);
    setWordFormOpen(true);
  };

  const handleSaveWord = async (input: CreateWordInput, wordId?: string) => {
    if (wordId) {
      await storage.updateWord(wordId, input);
      showToast(`Đã cập nhật từ "${input.term}".`, 'success');
    } else {
      await storage.createWord(input);
      showToast(`Đã thêm từ "${input.term}" vào thư mục.`, 'success');
    }
    await refresh();
  };

  const handleDeleteWord = async (id: string) => {
    const targetTerm = deletingWord?.term ?? '';
    await storage.deleteWord(id);
    showToast(`Đã xóa từ "${targetTerm}".`, 'info');
    await refresh();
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
          onClick={() => setEditFolderOpen(true)}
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
            {words.length > 0 && (
              <Link to={`/study/${folder.id}?mode=practice`}>
                <Button variant="secondary" leftIcon={<Repeat className="h-4 w-4" />}>
                  Ôn tự do
                </Button>
              </Link>
            )}
            <Button
              variant={dueCount > 0 ? 'secondary' : 'primary'}
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={handleOpenCreateWord}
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
          description="Thêm từ vựng đầu tiên kèm Hình ảnh minh họa, Câu ví dụ và Phiên âm IPA tự động."
          action={
            <Button leftIcon={<Plus className="h-4 w-4" />} onClick={handleOpenCreateWord}>
              Thêm từ đầu tiên
            </Button>
          }
        />
      ) : filteredWords.length === 0 ? (
        <EmptyState
          icon={<Search className="h-7 w-7" />}
          title="Không có từ nào khớp bộ lọc"
          description="Thử đổi từ khóa tìm kiếm hoặc chọn trạng thái khác."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filteredWords.map((word) => (
            <WordCard
              key={word.id}
              word={word}
              onEdit={handleOpenEditWord}
              onDelete={setDeletingWord}
            />
          ))}
        </div>
      )}

      <FolderFormModal
        open={editFolderOpen}
        onClose={() => setEditFolderOpen(false)}
        onSubmit={handleSaveFolder}
        initialFolder={folder}
      />

      <WordFormModal
        open={wordFormOpen}
        onClose={() => setWordFormOpen(false)}
        folderId={folder.id}
        initialWord={editingWord}
        onSubmit={handleSaveWord}
      />

      <DeleteWordModal
        word={deletingWord}
        onClose={() => setDeletingWord(null)}
        onConfirm={handleDeleteWord}
      />
    </div>
  );
}
