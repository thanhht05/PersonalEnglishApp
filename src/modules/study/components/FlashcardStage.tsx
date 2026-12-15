import { useEffect, useState } from 'react';
import { ArrowRight, Eye } from 'lucide-react';
import { AudioButton, Button } from '@/components/ui';
import type { Word } from '@/core/types/models';
import { HighlightedExample } from '@/modules/words/components/HighlightedExample';
import { playWordAudio } from '@/modules/words/services/speechService';

export interface FlashcardStageProps {
  word: Word;
  onComplete: () => void;
}

export function FlashcardStage({ word, onComplete }: FlashcardStageProps) {
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    void playWordAudio({ term: word.term, audioUrl: word.audio_url }).catch(() => {});
  }, [word.id, word.term, word.audio_url]);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
          Giai đoạn 1/3 • Flashcard
        </span>
        <span className="text-xs text-slate-500">Nhìn nghĩa & nghe phát âm để nhớ từ</span>
      </div>

      {/* Flashcard Surface */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
        {/* Front Side: Vietnamese meaning + Audio only (English term & IPA hidden) */}
        <div
          onClick={() => !flipped && setFlipped(true)}
          className={`p-6 sm:p-8 text-center ${!flipped ? 'cursor-pointer' : ''}`}
        >
          <div className="space-y-3 py-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Nghĩa tiếng Việt
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {word.meaning}
            </h2>
            <div className="pt-2 flex justify-center">
              <AudioButton
                term={word.term}
                audioUrl={word.audio_url}
                size="md"
                label="Nghe phát âm"
              />
            </div>
          </div>
        </div>

        {/* Back Side (Revealed): English term + IPA + Image + Example + Note */}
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
                    Từ tiếng Anh
                  </p>
                  <p className="mt-0.5 text-2xl font-extrabold text-slate-900">{word.term}</p>
                  {word.ipa && (
                    <p className="mt-0.5 text-sm font-medium text-indigo-600">{word.ipa}</p>
                  )}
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
