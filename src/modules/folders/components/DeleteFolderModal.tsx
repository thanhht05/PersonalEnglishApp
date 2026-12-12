import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import type { FolderWithStats } from '@/core/types/models';

export interface DeleteFolderModalProps {
  folder: FolderWithStats | null;
  onClose: () => void;
  onConfirm: (id: string) => Promise<void>;
}

export function DeleteFolderModal({ folder, onClose, onConfirm }: DeleteFolderModalProps) {
  const [deleting, setDeleting] = useState(false);

  const handleConfirm = async () => {
    if (!folder) return;
    try {
      setDeleting(true);
      await onConfirm(folder.id);
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal
      open={Boolean(folder)}
      onClose={onClose}
      title="Xóa thư mục?"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={deleting}>
            Hủy
          </Button>
          <Button variant="danger" onClick={handleConfirm} loading={deleting}>
            Xóa vĩnh viễn
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="space-y-1.5 text-sm text-slate-600">
          <p>
            Bạn có chắc muốn xóa thư mục{' '}
            <strong className="text-slate-900">&ldquo;{folder?.name}&rdquo;</strong>?
          </p>
          {folder && folder.total_words > 0 ? (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              Cảnh báo: Thư mục này đang chứa <strong>{folder.total_words} từ vựng</strong>. Toàn
              bộ từ và lịch sử ôn tập bên trong sẽ bị xóa vĩnh viễn.
            </p>
          ) : (
            <p className="text-xs text-slate-500">Hành động này không thể hoàn tác.</p>
          )}
        </div>
      </div>
    </Modal>
  );
}
