import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Snail, Volume2, XCircle } from 'lucide-react';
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
  const completedRef = useRef(false);

  const playAudio = async (rate = 1) => {
    if (playing) return;
    try {
      setPlaying(true);
      await playWordAudio({ term: word.term, audioUrl: word.audio_url, wordId: word.id, rate });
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

  // Auto-advance cleanly to Stage 3 (~800ms) once solved — no scroll or extra button needed
  useEffect(() => {
    if (!solved || completedRef.current) return;
    completedRef.current = true;
    const timer = window.setTimeout(() => {
      onComplete();
    }, 800);
    return () => window.clearTimeout(timer);
  }, [solved, onComplete]);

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
    <div className="flex flex-1 flex-col justify-center animate-fade-in">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-sm space-y-5">
        {/* Compact Audio Hero */}
        <div className="flex flex-col items-center text-center gap-3">
          <button
            type="button"
            onClick={() => void playAudio(1)}
            aria-label="Nghe lại từ tiếng Anh"
            className={[
              'flex h-16 w-16 items-center justify-center rounded-full bg-indigo-600 text-white shadow-md shadow-indigo-600/25 transition-transform active:scale-95 cursor-pointer',
              playing ? 'scale-105 ring-4 ring-indigo-200' : 'hover:bg-indigo-700',
            ].join(' ')}
          >
            <Volume2 className={`h-8 w-8 ${playing ? 'animate-pulse' : ''}`} />
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Chạm loa để nghe lại</span>
            <button
              type="button"
              onClick={() => void playAudio(0.7)}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Snail className="h-3.5 w-3.5" />
              Nghe chậm
            </button>
          </div>
        </div>

        {/* Multiple Choice Options */}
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
                    'flex items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition-all cursor-pointer',
                    isCorrectRevealed
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20'
                      : isWrongSelected
                        ? 'border-rose-300 bg-rose-50 text-rose-700 opacity-75 cursor-not-allowed'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40',
                  ].join(' ')}
                >
                  <span>{choice.meaning}</span>
                  {isCorrectRevealed && (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                  )}
                  {isWrongSelected && <XCircle className="h-5 w-5 text-rose-500 shrink-0" />}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center space-y-3">
            {solved ? (
              <p className="text-base font-bold text-emerald-800">{word.meaning}</p>
            ) : (
              <>
                <p className="text-sm text-slate-600">
                  Nghe kỹ phát âm và tự nhớ nghĩa tiếng Việt của từ này.
                </p>
                <Button variant="secondary" onClick={() => setSolved(true)}>
                  Xác nhận đã nghe
                </Button>
              </>
            )}
          </div>
        )}

        {/* Brief Solved Pill (no English term leaked before Stage 3, auto-advances in 0.8s) */}
        {solved && (
          <div className="flex items-center justify-between rounded-2xl bg-emerald-50 border border-emerald-200/70 px-4 py-2.5 animate-slide-up">
            <div className="flex items-center gap-2 text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span className="text-sm font-bold">Chính xác!</span>
            </div>
            <span className="text-xs font-semibold text-emerald-700 shrink-0">
              Sang viết lại...
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
