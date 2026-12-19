import { useEffect, useState } from 'react';
import { ArrowRight, Eye } from 'lucide-react';
import { AudioButton, Button } from '@/components/ui';
import type { Word } from '@/core/types/models';
import { playWordAudio } from '@/modules/words/services/speechService';
import { maskTermInExample } from '../studyUtils';

export interface FlashcardStageProps {
  word: Word;
  onComplete: () => void;
}

export function FlashcardStage({ word, onComplete }: FlashcardStageProps) {
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    void playWordAudio({ term: word.term, audioUrl: word.audio_url, wordId: word.id }).catch(
      () => {}
    );
  }, [word.id, word.term, word.audio_url]);

  return (
    <div className="flex flex-1 flex-col justify-between gap-4 animate-fade-in">
      {/* Main Flashcard Area (English term & IPA stay hidden throughout Stage 1 & 2) */}
      <div className="flex flex-1 flex-col justify-center">
        {!flipped ? (
          <div
            onClick={() => setFlipped(true)}
            className="flex flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white px-6 py-10 text-center shadow-sm cursor-pointer min-h-64"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Nghĩa tiếng Việt
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {word.meaning}
            </h2>
            <div className="mt-5">
              <AudioButton
                term={word.term}
                audioUrl={word.audio_url}
                wordId={word.id}
                size="md"
                label="Nghe phát âm"
              />
            </div>
            <p className="mt-5 text-xs text-slate-400">
              Chạm thẻ hoặc bấm nút bên dưới để xem ngữ cảnh gợi ý
            </p>
          </div>
        ) : (
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm space-y-3.5 animate-slide-up">
            {word.image_url && (
              <img
                src={word.image_url}
                alt="Hình minh họa"
                className="mx-auto h-32 sm:h-40 w-full max-w-sm rounded-2xl object-cover bg-slate-100 border border-slate-100"
              />
            )}

            <div className="text-center space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Nghĩa & Ngữ cảnh
              </p>
              <div className="flex items-center justify-center gap-2 flex-wrap">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  {word.meaning}
                </h2>
                <AudioButton
                  term={word.term}
                  audioUrl={word.audio_url}
                  wordId={word.id}
                  size="sm"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-100 px-4 py-3 text-center">
              <p className="text-sm leading-relaxed text-slate-700">
                &ldquo;{maskTermInExample(word.example, word.term)}&rdquo;
              </p>
            </div>

            {word.note && (
              <p className="rounded-xl bg-amber-50/80 border border-amber-200/60 px-3 py-2 text-xs text-amber-900 text-center">
                Ghi chú: {word.note}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Bottom Action Button (always visible in viewport) */}
      <div className="pt-1">
        {!flipped ? (
          <Button
            fullWidth
            size="lg"
            variant="secondary"
            leftIcon={<Eye className="h-5 w-5" />}
            onClick={() => setFlipped(true)}
          >
            Xem ngữ cảnh gợi ý
          </Button>
        ) : (
          <Button
            fullWidth
            size="lg"
            onClick={onComplete}
            leftIcon={<ArrowRight className="h-5 w-5" />}
          >
            Tiếp tục: Nghe (2/3)
          </Button>
        )}
      </div>
    </div>
  );
}
