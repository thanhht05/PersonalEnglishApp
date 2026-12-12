import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { Button, Input, Modal } from '@/components/ui';
import type { CreateFolderInput, Folder } from '@/core/types/models';
import { FOLDER_COLORS, FOLDER_ICONS, getFolderIcon } from '../folderPresets';

export interface FolderFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: CreateFolderInput) => Promise<void>;
  initialFolder?: Folder | null;
}

export function FolderFormModal({
  open,
  onClose,
  onSubmit,
  initialFolder,
}: FolderFormModalProps) {
  const isEditing = Boolean(initialFolder);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('folder');
  const [color, setColor] = useState(FOLDER_COLORS[0]);
  const [error, setError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(initialFolder?.name ?? '');
    setIcon(initialFolder?.icon ?? 'folder');
    setColor(initialFolder?.color ?? FOLDER_COLORS[0]);
    setError(undefined);
  }, [open, initialFolder]);

  const PreviewIcon = getFolderIcon(icon);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Vui lòng nhập tên thư mục.');
      return;
    }

    try {
      setSubmitting(true);
      setError(undefined);
      await onSubmit({ name: trimmed, icon, color });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể lưu thư mục.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Chỉnh sửa thư mục' : 'Tạo thư mục mới'}
      description="Phân chia từ vựng theo chủ đề giúp bạn ôn tập tập trung hơn."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Hủy
          </Button>
          <Button type="submit" form="folder-form" loading={submitting}>
            {isEditing ? 'Lưu thay đổi' : 'Tạo thư mục'}
          </Button>
        </>
      }
    >
      <form id="folder-form" onSubmit={handleSubmit} className="space-y-5">
        {/* Live Preview */}
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-xs transition-colors"
            style={{ backgroundColor: color }}
          >
            <PreviewIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">
              {name.trim() || 'Tên thư mục của bạn'}
            </p>
            <p className="text-xs text-slate-500">Xem trước hiển thị thẻ</p>
          </div>
        </div>

        <Input
          label="Tên thư mục"
          requiredMark
          placeholder="VD: Giao tiếp hằng ngày, IELTS, Công việc..."
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError(undefined);
          }}
          error={error}
          autoFocus
        />

        {/* Icon Picker */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-700">Biểu tượng</p>
          <div className="grid grid-cols-5 gap-2">
            {FOLDER_ICONS.map((opt) => {
              const IconComp = opt.icon;
              const selected = icon === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setIcon(opt.key)}
                  title={opt.label}
                  className={[
                    'flex flex-col items-center justify-center gap-1 rounded-xl border py-2.5 text-xs transition-all cursor-pointer',
                    selected
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700 font-semibold ring-2 ring-indigo-500/20'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
                  ].join(' ')}
                >
                  <IconComp className="h-5 w-5" />
                  <span className="truncate max-w-full px-1 text-[11px]">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Color Picker */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-700">Màu sắc</p>
          <div className="flex flex-wrap items-center gap-2.5">
            {FOLDER_COLORS.map((hex) => {
              const selected = color === hex;
              return (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setColor(hex)}
                  aria-label={`Chọn màu ${hex}`}
                  className={[
                    'h-9 w-9 rounded-full transition-transform cursor-pointer',
                    selected ? 'scale-110 ring-2 ring-offset-2 ring-slate-900' : 'hover:scale-105',
                  ].join(' ')}
                  style={{ backgroundColor: hex }}
                />
              );
            })}
          </div>
        </div>
      </form>
    </Modal>
  );
}
