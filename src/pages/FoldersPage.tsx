import { useState } from 'react';
import { FolderPlus, FolderOpen } from 'lucide-react';
import { Button, EmptyState, Input, Modal, useToast } from '@/components/ui';

export function FoldersPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [folderName, setFolderName] = useState('');
  const { showToast } = useToast();

  const handlePreviewCreate = () => {
    if (!folderName.trim()) {
      showToast('Vui lòng nhập tên thư mục.', 'error');
      return;
    }
    showToast(`Đã kiểm thử tạo thư mục "${folderName.trim()}" (sẽ lưu DB ở Module 2–3).`, 'info');
    setFolderName('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Thư mục từ vựng</h1>
          <p className="mt-1 text-sm text-slate-500">
            Phân loại từ theo chủ đề (Giao tiếp, Công việc, IELTS...).
          </p>
        </div>
        <Button leftIcon={<FolderPlus className="h-4 w-4" />} onClick={() => setModalOpen(true)}>
          Tạo thư mục
        </Button>
      </div>

      <EmptyState
        icon={<FolderOpen className="h-7 w-7" />}
        title="Chưa có thư mục nào"
        description="Tính năng quản lý thư mục & lưu dữ liệu sẽ được hoàn thiện ở Module 2 và Module 3."
        action={
          <Button leftIcon={<FolderPlus className="h-4 w-4" />} onClick={() => setModalOpen(true)}>
            Thử mở form tạo thư mục
          </Button>
        }
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Tạo thư mục mới"
        description="Bản xem trước UI Modal (dữ liệu sẽ được lưu thật từ Module 2–3)."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Hủy
            </Button>
            <Button onClick={handlePreviewCreate}>Xác nhận</Button>
          </>
        }
      >
        <Input
          label="Tên thư mục"
          requiredMark
          placeholder="VD: Giao tiếp hằng ngày"
          value={folderName}
          onChange={(e) => setFolderName(e.target.value)}
        />
      </Modal>
    </div>
  );
}
