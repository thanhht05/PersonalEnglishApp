import { useParams } from 'react-router-dom';
import { GraduationCap, Layers, Headphones, Keyboard } from 'lucide-react';
import { EmptyState } from '@/components/ui';

const stages = [
  {
    step: 'Giai đoạn 1',
    title: 'Flashcard',
    desc: 'Xem từ, phiên âm IPA, hình ảnh & câu ví dụ.',
    icon: Layers,
  },
  {
    step: 'Giai đoạn 2',
    title: 'Nghe',
    desc: 'Nghe phát âm US/UK và nhận diện từ/nghĩa.',
    icon: Headphones,
  },
  {
    step: 'Giai đoạn 3',
    title: 'Viết lại từ',
    desc: 'Nghe & gõ lại chính xác chính tả, đánh giá SRS SM-2.',
    icon: Keyboard,
  },
];

export function StudyPage() {
  const { folderId } = useParams();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {folderId ? `Ôn tập thư mục #${folderId}` : 'Ôn tập ngắt quãng'}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Mỗi từ đến hạn sẽ đi qua đủ 3 giai đoạn để nhớ sâu cả mặt chữ, âm thanh và chính tả.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {stages.map(({ step, title, desc, icon: Icon }) => (
          <div
            key={step}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                  {step}
                </p>
                <p className="text-sm font-bold text-slate-900">{title}</p>
              </div>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-500">{desc}</p>
          </div>
        ))}
      </div>

      <EmptyState
        icon={<GraduationCap className="h-7 w-7" />}
        title="Sẵn sàng cho phiên học 3 giai đoạn"
        description="Lõi thuật toán SM-2 (Module 5) và giao diện phiên ôn tập 3 giai đoạn (Module 6) sẽ được gắn vào màn hình này."
      />
    </div>
  );
}
