import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { Button, EmptyState } from '@/components/ui';

export function FolderDetailPage() {
  const { folderId } = useParams();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/folders">
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Quay lại
          </Button>
        </Link>
        <h1 className="text-xl font-bold text-slate-900">Chi tiết thư mục #{folderId}</h1>
      </div>

      <EmptyState
        icon={<BookOpen className="h-7 w-7" />}
        title="Danh sách từ vựng trong thư mục"
        description="Form thêm từ bắt buộc đủ Hình ảnh, Câu ví dụ, Phiên âm IPA sẽ được xây dựng ở Module 4."
      />
    </div>
  );
}
