import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderPlus, FolderOpen, Play, Search } from 'lucide-react';
import { Button, EmptyState, Skeleton, useToast } from '@/components/ui';
import type { CreateFolderInput, FolderWithStats } from '@/core/types/models';
import { useFolders } from '@/modules/folders/useFolders';
import { FolderCard } from '@/modules/folders/components/FolderCard';
import { FolderFormModal } from '@/modules/folders/components/FolderFormModal';
import { DeleteFolderModal } from '@/modules/folders/components/DeleteFolderModal';

export function FoldersPage() {
  const { folders, loading, error, createFolder, updateFolder, deleteFolder } = useFolders();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<FolderWithStats | null>(null);
  const [deletingFolder, setDeletingFolder] = useState<FolderWithStats | null>(null);

  const totalDue = useMemo(
    () => folders.reduce((sum, folder) => sum + folder.due_words, 0),
    [folders]
  );

  const filteredFolders = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return folders;
    return folders.filter((f) => f.name.toLowerCase().includes(q));
  }, [folders, search]);

  const handleOpenCreate = () => {
    setEditingFolder(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (folder: FolderWithStats) => {
    setEditingFolder(folder);
    setFormOpen(true);
  };

  const handleSave = async (values: CreateFolderInput) => {
    if (editingFolder) {
      await updateFolder(editingFolder.id, values);
      showToast(`Đã cập nhật thư mục "${values.name}".`, 'success');
    } else {
      await createFolder(values);
      showToast(`Đã tạo thư mục "${values.name}".`, 'success');
    }
  };

  const handleDelete = async (id: string) => {
    const targetName = deletingFolder?.name ?? '';
    await deleteFolder(id);
    showToast(`Đã xóa thư mục "${targetName}".`, 'info');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Thư mục từ vựng</h1>
          <p className="mt-1 text-sm text-slate-500">
            Tổ chức từ vựng theo chủ đề và theo dõi lượng từ cần ôn hôm nay.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {totalDue > 0 && (
            <Link to="/study">
              <Button variant="secondary" leftIcon={<Play className="h-4 w-4" />}>
                Ôn tất cả ({totalDue})
              </Button>
            </Link>
          )}
          <Button leftIcon={<FolderPlus className="h-4 w-4" />} onClick={handleOpenCreate}>
            Tạo thư mục
          </Button>
        </div>
      </div>

      {/* Error Notice */}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Search Bar (shown when there are folders) */}
      {!loading && folders.length > 0 && (
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm thư mục..."
            className="w-full min-h-11 rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
      )}

      {/* Content Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-44 w-full rounded-2xl" />
          ))}
        </div>
      ) : folders.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-7 w-7" />}
          title="Chưa có thư mục nào"
          description="Hãy tạo thư mục đầu tiên (VD: Giao tiếp, Công việc, IELTS) để bắt đầu thêm từ vựng có hình ảnh, ví dụ và IPA."
          action={
            <Button leftIcon={<FolderPlus className="h-4 w-4" />} onClick={handleOpenCreate}>
              Tạo thư mục đầu tiên
            </Button>
          }
        />
      ) : filteredFolders.length === 0 ? (
        <EmptyState
          icon={<Search className="h-7 w-7" />}
          title="Không tìm thấy thư mục phù hợp"
          description={`Không có thư mục nào khớp với "${search}".`}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredFolders.map((folder) => (
            <FolderCard
              key={folder.id}
              folder={folder}
              onEdit={handleOpenEdit}
              onDelete={setDeletingFolder}
            />
          ))}
        </div>
      )}

      <FolderFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSave}
        initialFolder={editingFolder}
      />

      <DeleteFolderModal
        folder={deletingFolder}
        onClose={() => setDeletingFolder(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
