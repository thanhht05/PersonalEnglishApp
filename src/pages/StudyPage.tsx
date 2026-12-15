import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, FolderOpen, GraduationCap, Repeat } from 'lucide-react';
import { Button, EmptyState, Skeleton, useToast } from '@/components/ui';
import { getDueStudyQueue, submitWordReview } from '@/core/srs';
import { storage } from '@/core/storage';
import type { Folder, Word } from '@/core/types/models';
import { StudyProgressBar } from '@/modules/study/components/StudyProgressBar';
import { FlashcardStage } from '@/modules/study/components/FlashcardStage';
import { ListeningStage } from '@/modules/study/components/ListeningStage';
import { TypingStage } from '@/modules/study/components/TypingStage';
import { StudySummary } from '@/modules/study/components/StudySummary';
import type { StudyStage } from '@/modules/study/studyUtils';

export function StudyPage() {
  const { folderId } = useParams();
  const [searchParams] = useSearchParams();
  const isPracticeMode = searchParams.get('mode') === 'practice';
  const practiceWordId = searchParams.get('wordId');
  const { showToast } = useToast();

  const [folder, setFolder] = useState<Folder | null>(null);
  const [queue, setQueue] = useState<Word[]>([]);
  const [allWords, setAllWords] = useState<Word[]>([]);
  const [folderWordCount, setFolderWordCount] = useState(0);
  const [initialTotal, setInitialTotal] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [requeuedCount, setRequeuedCount] = useState(0);
  const [currentStage, setCurrentStage] = useState<StudyStage>(1);
  const [currentWordHadMistake, setCurrentWordHadMistake] = useState(false);
  const [attemptKey, setAttemptKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [sessionFinished, setSessionFinished] = useState(false);

  const loadSession = useCallback(async () => {
    try {
      setLoading(true);
      setSessionFinished(false);
      setCurrentStage(1);
      setCurrentWordHadMistake(false);
      setCompletedCount(0);
      setRequeuedCount(0);
      setAttemptKey((k) => k + 1);

      const [everyWord, foundFolder] = await Promise.all([
        storage.listAllWords(),
        folderId ? storage.getFolderById(folderId) : Promise.resolve(null),
      ]);

      setFolder(foundFolder);
      setAllWords(everyWord);

      const folderWords = folderId ? everyWord.filter((w) => w.folder_id === folderId) : everyWord;
      setFolderWordCount(folderWords.length);

      let targetQueue: Word[] = [];
      if (isPracticeMode) {
        if (practiceWordId) {
          const single = everyWord.find((w) => w.id === practiceWordId);
          targetQueue = single ? [single] : [];
        } else {
          targetQueue = folderWords;
        }
      } else {
        targetQueue = await getDueStudyQueue(folderId);
      }

      setQueue(targetQueue);
      setInitialTotal(targetQueue.length);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Không thể tải danh sách từ cần ôn.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, [folderId, isPracticeMode, practiceWordId, showToast]);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  const currentWord = queue[0] ?? null;
  const backTo = folder ? `/folders/${folder.id}` : '/folders';

  const handleWordCompleted = useCallback(
    async (passedCleanly: boolean) => {
      if (!currentWord) return;

      const remaining = queue.slice(1);

      if (isPracticeMode) {
        // Practice mode: never update SRS progress or review_logs
        setQueue(remaining);
        setCompletedCount((prev) => prev + 1);
        if (remaining.length === 0) {
          setSessionFinished(true);
        }
        setCurrentStage(1);
        setCurrentWordHadMistake(false);
        setAttemptKey((k) => k + 1);
        return;
      }

      try {
        const { updatedWord, result } = await submitWordReview(currentWord, passedCleanly);

        if (result.requeueInSession) {
          setQueue([...remaining, updatedWord]);
          setRequeuedCount((prev) => prev + 1);
        } else {
          setQueue(remaining);
          setCompletedCount((prev) => prev + 1);
          if (remaining.length === 0) {
            setSessionFinished(true);
          }
        }

        // Always reset strictly back to Stage 1 (Flashcard) for the next word
        setCurrentStage(1);
        setCurrentWordHadMistake(false);
        setAttemptKey((k) => k + 1);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Không thể lưu kết quả ôn tập.', 'error');
      }
    },
    [currentWord, isPracticeMode, queue, showToast]
  );

  if (loading) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-72 w-full rounded-3xl" />
      </div>
    );
  }

  if (sessionFinished) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <Link to={backTo}>
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            {folder ? folder.name : 'Thư mục'}
          </Button>
        </Link>
        <StudySummary
          totalCompleted={completedCount}
          requeuedCount={requeuedCount}
          isPracticeMode={isPracticeMode}
          folderId={folder?.id}
          onRestart={() => void loadSession()}
        />
      </div>
    );
  }

  if (!currentWord) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <Link to={backTo}>
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            {folder ? folder.name : 'Thư mục'}
          </Button>
        </Link>
        <EmptyState
          icon={<GraduationCap className="h-7 w-7" />}
          title={
            isPracticeMode ? 'Không tìm thấy từ để ôn tự do' : 'Không có từ nào đến hạn ôn!'
          }
          description={
            folderWordCount > 0 && !isPracticeMode
              ? 'Bạn đã hoàn thành hết các từ đến hạn hôm nay. Nếu vẫn muốn học thêm, bạn có thể bấm Ôn tự do (không ảnh hưởng lịch ôn).'
              : 'Hãy vào thư mục để thêm từ mới.'
          }
          action={
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {folderWordCount > 0 && !isPracticeMode && (
                <Link to={folder ? `/study/${folder.id}?mode=practice` : '/study?mode=practice'}>
                  <Button leftIcon={<Repeat className="h-4 w-4" />}>
                    {folder ? `Ôn tự do "${folder.name}"` : 'Ôn tự do toàn bộ'}
                  </Button>
                </Link>
              )}
              <Link to={backTo}>
                <Button
                  variant={folderWordCount > 0 && !isPracticeMode ? 'secondary' : 'primary'}
                  leftIcon={<FolderOpen className="h-4 w-4" />}
                >
                  {folder ? `Về thư mục "${folder.name}"` : 'Mở thư mục từ vựng'}
                </Button>
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-2.25rem)] md:min-h-[calc(100dvh-5rem)] max-w-xl flex-col gap-3">
      {/* Ultra-compact single-row top progress bar */}
      <StudyProgressBar
        backTo={backTo}
        completedCount={completedCount}
        totalCount={initialTotal}
        currentStage={currentStage}
        isPracticeMode={isPracticeMode}
      />

      {isPracticeMode && (
        <div className="flex items-center justify-center gap-1.5 rounded-xl bg-sky-50 border border-sky-200/80 px-3 py-1.5 text-[11px] font-semibold text-sky-700">
          <Repeat className="h-3.5 w-3.5 shrink-0" />
          <span>Ôn tự do — Không lưu tiến độ SRS</span>
        </div>
      )}

      {/* Stage Content fills the remaining viewport height cleanly */}
      {currentStage === 1 && (
        <FlashcardStage
          key={`${currentWord.id}-s1-${attemptKey}`}
          word={currentWord}
          onComplete={() => setCurrentStage(2)}
        />
      )}

      {currentStage === 2 && (
        <ListeningStage
          key={`${currentWord.id}-s2-${attemptKey}`}
          word={currentWord}
          allWords={allWords}
          onMistake={() => setCurrentWordHadMistake(true)}
          onComplete={() => setCurrentStage(3)}
        />
      )}

      {currentStage === 3 && (
        <TypingStage
          key={`${currentWord.id}-s3-${attemptKey}`}
          word={currentWord}
          isPracticeMode={isPracticeMode}
          hadMistakeSoFar={currentWordHadMistake}
          onMistake={() => setCurrentWordHadMistake(true)}
          onComplete={(clean) => void handleWordCompleted(clean)}
        />
      )}
    </div>
  );
}
