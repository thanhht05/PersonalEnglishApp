import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Headphones, Snail, Volume2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui';
import type { Word } from '@/core/types/models';
import { playWordAudio } from '@/modules/words/services/speechService';
import { buildListeningChoices } from '../studyUtils';

export interface ListeningStageProps {
  word: Word;
  allWords: Word[];
  onMistake: () => void;
  onComplete: () => void;
}

export function ListeningStage({
  word,
  allWords,
  onMistake,
  onComplete,
}: ListeningStageProps) {
  const choices = useMemo(() => buildListeningChoices(word, allWords, 4), [word, allWords]);
  const [selectedWrongIds, setSelectedWrongIds] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [playing, setPlaying] = useState(false);

  const playAudio = async (rate = 1) => {
    if (playing) return;
    try {
      setPlaying(true);
      await playWordAudio({ term: word.term, audioUrl: word.audio_url, rate });
    } catch {
      // Ignore autoplay blocks
    } finally {
      setPlaying(false);
    }
  };

  useEffect(() => {
    void playAudio(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word.id]);

  const handleSelectChoice = (wordId: string, isCorrect: boolean) => {
    if (solved) return;
    if (isCorrect) {
      setSolved(true);
    } else if (!selectedWrongIds.includes(wordId)) {
      setSelectedWrongIds((prev) => [...prev, wordId]);
      onMistake();
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
          Giai đoạn 2/3 • Luyện Nghe
        </span>
        <span className="text-xs text-slate-500">Nghe phát âm và chọn đúng nghĩa</span>
      </div>

      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        {/* Audio Player Hero */}
        <div className="flex flex-col items-center text-center space-y-4">
          <button
            type="button"
            onClick={() => void playAudio(1)}
            aria-label="Nghe lại từ tiếng Anh"
            className={[
              'flex h-20 w-20 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 transition-transform active:scale-95 cursor-pointer',
              playing ? 'scale-105 ring-4 ring-indigo-200' : 'hover:bg-indigo-700',
            ].join(' ')}
          >
            <Volume2 className={`h-9 w-9 ${playing ? 'animate-pulse' : ''}`} />
          </button>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Headphones className="h-4 w-4" />}
              onClick={() => void playAudio(1)}
            >
              Nghe lại
            </Button>
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Snail className="h-4 w-4" />}
              onClick={() => void playAudio(0.7)}
            >
              Nghe chậm
            </Button>
          </div>
        </div>

        {/* Multiple Choice Options (or Self-Check when only 1 word exists in library) */}
        {choices.length >= 2 ? (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {choices.map((choice) => {
              const isWrongSelected = selectedWrongIds.includes(choice.wordId);
              const isCorrectRevealed = solved && choice.isCorrect;

              return (
                <button
                  key={choice.wordId}
                  type="button"
                  disabled={solved || isWrongSelected}
                  onClick={() => handleSelectChoice(choice.wordId, choice.isCorrect)}
                  className={[
                    'flex items-center justify-between gap-2 rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition-all cursor-pointer',
                    isCorrectRevealed
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20'
                      : isWrongSelected
                        ? 'border-rose-300 bg-rose-50 text-rose-700 opacity-75 cursor-not-allowed'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40',
                  ].join(' ')}
                >
                  <span>{choice.meaning}</span>
                  {isCorrectRevealed && <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />}
                  {isWrongSelected && <XCircle className="h-5 w-5 text-rose-500 shrink-0" />}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center space-y-3">
            {solved ? (
              <div>
                <p className="text-lg font-bold text-slate-900">{word.meaning}</p>
                <p className="text-xs text-slate-500 mt-1">
                  Thêm nhiều từ hơn vào kho để xuất hiện 4 đáp án trắc nghiệm.
                </p>
              </div>
            ) : (
              <>
                <p className="text-sm text-slate-600">
                  Nghe kỹ phát âm và tự nhớ nghĩa tiếng Việt của từ này.
                </p>
                <Button variant="secondary" onClick={() => setSolved(true)}>
                  Hiện nghĩa để đối chiếu
                </Button>
              </>
            )}
          </div>
        )}

        {/* Solved Footer */}
        {solved && (
          <div className="space-y-4 border-t border-slate-100 pt-4 animate-slide-up">
            <div className="flex items-center justify-between rounded-2xl bg-emerald-50/80 border border-emerald-200/70 px-4 py-3">
              <div>
                <p className="text-base font-bold text-emerald-900">{word.term}</p>
                {word.ipa && <p className="text-xs text-emerald-700">{word.ipa}</p>}
              </div>
              <CheckCircle2 className="h-6 w-6 text-emerald-600" />
            </div>

            <Button
              fullWidth
              size="lg"
              onClick={onComplete}
              leftIcon={<ArrowRight className="h-5 w-5" />}
            >
              Tiếp tục: Viết lại từ (3/3)
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
