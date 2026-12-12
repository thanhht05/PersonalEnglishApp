import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import type { Word } from '@/core/types/models';

export interface DeleteWordModalProps {
  word: Word | null;
  onClose: () => void;
  onConfirm: (id: string) => Promise<void>;
}

export function DeleteWordModal({ word, onClose, onConfirm }: DeleteWordModalProps) {
  const [deleting, setDeleting] = useState(false);

  const handleConfirm = async () => {
    if (!word) return;
    try {
      setDeleting(true);
      await onConfirm(word.id);
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal
      open={Boolean(word)}
      onClose={onClose}
      title="Xóa từ vựng?"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={deleting}>
            Hủy
          </Button>
          <Button variant="danger" onClick={handleConfirm} loading={deleting}>
            Xóa từ
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="space-y-1 text-sm text-slate-600">
          <p>
            Bạn có chắc muốn xóa từ{' '}
            <strong className="text-slate-900">&ldquo;{word?.term}&rdquo;</strong> ({word?.meaning}
            )?
          </p>
          <p className="text-xs text-slate-500">Tiến độ ôn tập SRS của từ này cũng sẽ bị xóa.</p>
        </div>
      </div>
    </Modal>
  );
}
