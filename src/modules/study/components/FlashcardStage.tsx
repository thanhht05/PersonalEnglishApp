import { useState } from 'react';
import { ArrowRight, Eye, Sparkles } from 'lucide-react';
import { AudioButton, Button } from '@/components/ui';
import type { Word } from '@/core/types/models';
import { HighlightedExample } from '@/modules/words/components/HighlightedExample';
import { maskTermInExample } from '../studyUtils';

export interface FlashcardStageProps {
  word: Word;
  onComplete: () => void;
}

export function FlashcardStage({ word, onComplete }: FlashcardStageProps) {
  const [flipped, setFlipped] = useState(false);
  const [clozeMode, setClozeMode] = useState(false);

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Mode Toggle (Front only) */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
          Giai đoạn 1/3 • Flashcard
        </span>
        <button
          type="button"
          onClick={() => setClozeMode((prev) => !prev)}
          className={[
            'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
            clozeMode
              ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
          ].join(' ')}
        >
          <Sparkles className="h-3.5 w-3.5" />
          {clozeMode ? 'Chế độ thử thách: Bật' : 'Thử thách đục lỗ'}
        </button>
      </div>

      {/* Flashcard Surface */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
        {/* Front Side */}
        <div
          onClick={() => !flipped && setFlipped(true)}
          className={`p-6 sm:p-8 text-center ${!flipped ? 'cursor-pointer' : ''}`}
        >
          {clozeMode && !flipped ? (
            <div className="space-y-4">
              {word.image_url && (
                <img
                  src={word.image_url}
                  alt="Gợi ý hình ảnh"
                  className="mx-auto h-48 w-full max-w-sm rounded-2xl object-cover bg-slate-100"
                />
              )}
              <p className="text-base font-medium leading-relaxed text-slate-800">
                &ldquo;{maskTermInExample(word.example, word.term)}&rdquo;
              </p>
              <p className="text-xs text-slate-400">Đoán từ tiếng Anh rồi lật thẻ để kiểm tra</p>
            </div>
          ) : (
            <div className="space-y-3 py-4">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                {word.term}
              </h2>
              {word.ipa && <p className="text-base font-medium text-indigo-600">{word.ipa}</p>}
              <div className="pt-1 flex justify-center">
                <AudioButton term={word.term} audioUrl={word.audio_url} size="md" label="Nghe phát âm" />
              </div>
            </div>
          )}
        </div>

        {/* Back Side (Revealed) */}
        {flipped ? (
          <div className="border-t border-slate-100 bg-slate-50/70 p-6 sm:p-7 space-y-4 animate-slide-up">
            <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
              {word.image_url && (
                <img
                  src={word.image_url}
                  alt={word.term}
                  className="h-36 w-full sm:w-44 shrink-0 rounded-2xl object-cover bg-slate-100 border border-slate-200/70"
                />
              )}
              <div className="space-y-2.5 text-center sm:text-left flex-1">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Nghĩa tiếng Việt
                  </p>
                  <p className="mt-0.5 text-xl font-bold text-slate-900">{word.meaning}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Câu ví dụ
                  </p>
                  <HighlightedExample example={word.example} term={word.term} className="mt-0.5" />
                </div>

                {word.note && (
                  <p className="rounded-xl bg-amber-50/80 border border-amber-200/60 px-3 py-2 text-xs text-amber-900">
                    Ghi chú: {word.note}
                  </p>
                )}
              </div>
            </div>

            <Button
              fullWidth
              size="lg"
              onClick={onComplete}
              leftIcon={<ArrowRight className="h-5 w-5" />}
            >
              Tiếp tục: Nghe (2/3)
            </Button>
          </div>
        ) : (
          <div className="border-t border-slate-100 bg-slate-50/60 p-4">
            <Button
              fullWidth
              size="lg"
              variant="secondary"
              leftIcon={<Eye className="h-5 w-5" />}
              onClick={() => setFlipped(true)}
            >
              Lật xem đáp án
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
