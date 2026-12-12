import { Link } from 'react-router-dom';
import { Flame, BookOpenCheck, Clock, Plus, Play, Sparkles } from 'lucide-react';
import { Button, useToast } from '@/components/ui';

const statCards = [
  {
    label: 'Cần ôn hôm nay',
    value: '0',
    icon: Clock,
    color: 'bg-amber-50 text-amber-600',
  },
  {
    label: 'Từ mới',
    value: '0',
    icon: Sparkles,
    color: 'bg-indigo-50 text-indigo-600',
  },
  {
    label: 'Đã thuộc',
    value: '0',
    icon: BookOpenCheck,
    color: 'bg-emerald-50 text-emerald-600',
  },
];

export function DashboardPage() {
  const { showToast } = useToast();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Hôm nay học gì?</h1>
          <p className="mt-1 text-sm text-slate-500">
            Duy trì thói quen ôn tập ngắt quãng mỗi ngày để nhớ từ bền vững.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-2xl border border-amber-200/80 bg-amber-50 px-4 py-2 text-amber-800">
          <Flame className="h-5 w-5 text-amber-500 fill-amber-500" />
          <span className="text-sm font-bold">0 ngày liên tiếp</span>
        </div>
      </div>

      {/* Stat Cards */}
      <section className="grid grid-cols-3 gap-3 sm:gap-4" aria-label="Thống kê hôm nay">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
          >
            <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>
            <p className="mt-0.5 text-xs font-medium text-slate-500">{label}</p>
          </div>
        ))}
      </section>

      {/* Primary Quick Actions */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900">Bắt đầu nhanh</h2>
        <p className="mt-1 text-sm text-slate-500">
          Tạo thư mục đầu tiên, thêm từ có hình ảnh + ví dụ + IPA, rồi ôn qua 3 giai đoạn.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Link to="/study" className="sm:flex-1">
            <Button fullWidth size="lg" leftIcon={<Play className="h-5 w-5" />}>
              Bắt đầu ôn tập
            </Button>
          </Link>
          <Link to="/folders" className="sm:flex-1">
            <Button
              fullWidth
              size="lg"
              variant="secondary"
              leftIcon={<Plus className="h-5 w-5" />}
            >
              Vào thư mục từ vựng
            </Button>
          </Link>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            Module 1 đã sẵn sàng — dữ liệu thật sẽ được kết nối ở Module 2 & 7.
          </span>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => showToast('Hệ thống UI & PWA TeoEnglish hoạt động ổn định!', 'success')}
          >
            Thử thông báo
          </Button>
        </div>
      </section>
    </div>
  );
}
