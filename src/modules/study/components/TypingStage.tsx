import type { FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eye, HelpCircle, Image as ImageIcon, RotateCcw, Send } from 'lucide-react';
import { AudioButton, Button } from '@/components/ui';
import { getNextIntervalLabel } from '@/core/srs';
import type { Word } from '@/core/types/models';
import { playWordAudio } from '@/modules/words/services/speechService';
import { compareTypedSpelling, type SpellingCheckResult } from '../studyUtils';

export interface TypingStageProps {
  word: Word;
  isPracticeMode: boolean;
  hadMistakeSoFar: boolean;
  onMistake: () => void;
  onComplete: (passedCleanly: boolean) => void;
}

export function TypingStage({
  word,
  isPracticeMode,
  hadMistakeSoFar,
  onMistake,
  onComplete,
}: TypingStageProps) {
  const [typed, setTyped] = useState('');
  const [checkResult, setCheckResult] = useState<SpellingCheckResult | null>(null);
  const [showImageHint, setShowImageHint] = useState(true);
  const [revealedAnswer, setRevealedAnswer] = useState(false);
  const [hadTypingMistake, setHadTypingMistake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    void playWordAudio({ term: word.term, audioUrl: word.audio_url, wordId: word.id }).catch(
      () => {}
    );
    inputRef.current?.focus();
  }, [word.id, word.term, word.audio_url]);

  const isSolved = Boolean(checkResult?.isCorrect);
  const passedCleanly = !hadMistakeSoFar && !hadTypingMistake;

  useEffect(() => {
    if (!isSolved || completedRef.current) return;
    completedRef.current = true;
    const timer = window.setTimeout(() => {
      onComplete(passedCleanly);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [isSolved, passedCleanly, onComplete]);

  const nextScheduleLabel = getNextIntervalLabel(
    {
      ease_factor: word.ease_factor,
      interval_days: word.interval_days,
      repetitions: word.repetitions,
    },
    passedCleanly
  );

  const handleCheck = (event: FormEvent) => {
    event.preventDefault();
    if (isSolved || !typed.trim()) return;

    const result = compareTypedSpelling(typed, word.term);
    setCheckResult(result);

    if (!result.isCorrect && !hadTypingMistake) {
      setHadTypingMistake(true);
      onMistake();
    }
  };

  const handleTryAgain = () => {
    setTyped('');
    setCheckResult(null);
    inputRef.current?.focus();
  };

  return (
    <div className="flex flex-1 flex-col justify-center animate-fade-in">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm space-y-4">
        {/* Prompt */}
        <div className="flex flex-col sm:flex-row items-center gap-3.5">
          {showImageHint && word.image_url && (
            <img
              src={word.image_url}
              alt="Gợi ý hình ảnh"
              className="h-24 w-full sm:w-32 shrink-0 rounded-2xl object-cover bg-slate-100 border border-slate-100"
            />
          )}
          <div className="flex-1 text-center sm:text-left space-y-1.5">
            <div className="flex items-center justify-center sm:justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Viết lại từ tiếng Anh
              </p>
              {word.image_url && (
                <button
                  type="button"
                  onClick={() => setShowImageHint((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <ImageIcon className="h-3 w-3" />
                  {showImageHint ? 'Ẩn ảnh' : 'Hiện ảnh'}
                </button>
              )}
            </div>
            <h2 className="text-xl font-bold text-slate-900">{word.meaning}</h2>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-0.5">
              <AudioButton
                term={word.term}
                audioUrl={word.audio_url}
                wordId={word.id}
                size="sm"
                label="Nghe"
              />
              <AudioButton
                term={word.term}
                audioUrl={word.audio_url}
                wordId={word.id}
                rate={0.7}
                size="sm"
                label="Nghe chậm"
              />
            </div>
          </div>
        </div>

        {/* Typing Form */}
        <form onSubmit={handleCheck} className="space-y-3">
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={typed}
              disabled={isSolved}
              onChange={(e) => {
                setTyped(e.target.value);
                if (checkResult && !checkResult.isCorrect) {
                  setCheckResult(null);
                }
              }}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="Gõ chính xác từ tiếng Anh..."
              className={[
                'flex-1 min-h-12 rounded-xl border px-4 text-base font-semibold tracking-wide transition-colors focus:outline-none focus:ring-2',
                isSolved
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                  : checkResult && !checkResult.isCorrect
                    ? 'border-rose-400 bg-rose-50/40 text-rose-900 focus:ring-rose-500/20'
                    : 'border-slate-200 bg-white text-slate-900 focus:border-indigo-500 focus:ring-indigo-500/20',
              ].join(' ')}
            />
            {!isSolved && (
              <Button type="submit" size="lg" leftIcon={<Send className="h-4 w-4" />}>
                Kiểm tra
              </Button>
            )}
          </div>

          {/* Character-by-character diff when wrong */}
          {checkResult && !checkResult.isCorrect && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-3.5 space-y-2.5 animate-slide-up">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-rose-700">
                  Chưa chính xác — kiểm tra ký tự màu đỏ và gõ lại nhé:
                </p>
                <button
                  type="button"
                  onClick={handleTryAgain}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Xóa gõ lại
                </button>
              </div>

              <div className="flex flex-wrap gap-1 font-mono text-base font-bold">
                {checkResult.chars.map((item, idx) => (
                  <span
                    key={idx}
                    className={
                      item.status === 'correct'
                        ? 'rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-800'
                        : 'rounded bg-rose-200 px-1.5 py-0.5 text-rose-800'
                    }
                  >
                    {item.char}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Reveal Answer Help */}
          {!isSolved && (
            <div className="flex items-center justify-between text-xs">
              {revealedAnswer ? (
                <div className="flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-200/70 px-3 py-1.5 text-amber-900">
                  <HelpCircle className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>
                    Đáp án: <strong>{word.term}</strong>
                    {word.ipa ? ` (${word.ipa})` : ''} — hãy gõ lại đúng để tiếp tục.
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setRevealedAnswer(true);
                    if (!hadTypingMistake) {
                      setHadTypingMistake(true);
                      onMistake();
                    }
                  }}
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-indigo-600 font-medium cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Quên mặt chữ? Xem đáp án
                </button>
              )}
            </div>
          )}
        </form>

        {/* Solved -> Instant Feedback & Auto-Advance after 1s */}
        {isSolved && (
          <div className="flex items-center justify-between rounded-2xl bg-emerald-50 border border-emerald-200/70 px-4 py-3.5 animate-slide-up">
            <div>
              <p className="text-base font-bold text-emerald-900">
                Chính xác! {word.term}{' '}
                {word.ipa && <span className="font-normal text-emerald-700">{word.ipa}</span>}
              </p>
              <p className="mt-0.5 text-xs font-medium text-emerald-700">
                {isPracticeMode
                  ? 'Chế độ ôn tự do (không lưu tiến độ) — đang chuyển tiếp...'
                  : passedCleanly
                    ? `Lên mốc ôn tiếp theo: ${nextScheduleLabel} — đang chuyển tiếp...`
                    : 'Có lỗi nhỏ ở từ này → sẽ ôn lại cuối buổi để nhớ chắc hơn...'}
              </p>
            </div>
            <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" />
          </div>
        )}
      </div>
    </div>
  );
}
