import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { AudioButton, Button, Input, Modal, Textarea, useToast } from '@/components/ui';
import type { CreateWordInput, Word } from '@/core/types/models';
import { lookupEnglishWord } from '../services/dictionaryService';
import { ImagePicker } from './ImagePicker';

export interface WordFormModalProps {
  open: boolean;
  onClose: () => void;
  folderId: string;
  initialWord?: Word | null;
  onSubmit: (input: CreateWordInput, wordId?: string) => Promise<void>;
}

interface FieldErrors {
  term?: string;
  meaning?: string;
  ipa?: string;
  example?: string;
  image_url?: string;
}

export function WordFormModal({
  open,
  onClose,
  folderId,
  initialWord,
  onSubmit,
}: WordFormModalProps) {
  const isEditing = Boolean(initialWord);
  const { showToast } = useToast();

  const [term, setTerm] = useState('');
  const [meaning, setMeaning] = useState('');
  const [ipa, setIpa] = useState('');
  const [example, setExample] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const [suggestedExamples, setSuggestedExamples] = useState<string[]>([]);
  const [enHint, setEnHint] = useState<string | null>(null);
  const [lookingUp, setLookingUp] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const resetForm = () => {
    setTerm('');
    setMeaning('');
    setIpa('');
    setExample('');
    setImageUrl('');
    setAudioUrl(null);
    setNote('');
    setSuggestedExamples([]);
    setEnHint(null);
    setErrors({});
  };

  useEffect(() => {
    if (!open) return;
    if (initialWord) {
      setTerm(initialWord.term);
      setMeaning(initialWord.meaning);
      setIpa(initialWord.ipa);
      setExample(initialWord.example);
      setImageUrl(initialWord.image_url);
      setAudioUrl(initialWord.audio_url);
      setNote(initialWord.note ?? '');
      setSuggestedExamples([]);
      setEnHint(null);
      setErrors({});
    } else {
      resetForm();
    }
  }, [open, initialWord]);

  const handleAutoLookup = async () => {
    if (!term.trim()) {
      setErrors((prev) => ({ ...prev, term: 'Hãy nhập từ tiếng Anh trước khi tra tự động.' }));
      return;
    }

    try {
      setLookingUp(true);
      const res = await lookupEnglishWord(term);
      if (res.ipa) {
        setIpa(res.ipa);
        setErrors((prev) => ({ ...prev, ipa: undefined }));
      }
      if (res.audioUrl) {
        setAudioUrl(res.audioUrl);
      }
      setSuggestedExamples(res.examples);
      if (!example.trim() && res.examples[0]) {
        setExample(res.examples[0]);
        setErrors((prev) => ({ ...prev, example: undefined }));
      }
      if (res.definitionEn) {
        setEnHint(res.partOfSpeech ? `(${res.partOfSpeech}) ${res.definitionEn}` : res.definitionEn);
      }
      showToast('Đã tra xong IPA, audio và gợi ý ví dụ!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không tra được từ điển.', 'error');
    } finally {
      setLookingUp(false);
    }
  };

  const validate = (): boolean => {
    const next: FieldErrors = {};
    if (!term.trim()) next.term = 'Vui lòng nhập từ tiếng Anh.';
    if (!meaning.trim()) next.meaning = 'Vui lòng nhập nghĩa tiếng Việt.';
    if (!ipa.trim()) next.ipa = 'Bắt buộc có phiên âm IPA (có thể bấm Tra tự động).';
    if (!example.trim()) next.example = 'Bắt buộc có câu ví dụ.';
    if (!imageUrl.trim()) next.image_url = 'Bắt buộc có hình ảnh minh họa.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const saveWord = async (keepOpenForNext: boolean) => {
    if (!validate()) return;
    try {
      setSubmitting(true);
      await onSubmit(
        {
          folder_id: folderId,
          term: term.trim(),
          meaning: meaning.trim(),
          ipa: ipa.trim(),
          example: example.trim(),
          image_url: imageUrl.trim(),
          audio_url: audioUrl,
          note: note.trim() || null,
        },
        initialWord?.id
      );

      if (keepOpenForNext && !isEditing) {
        resetForm();
      } else {
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void saveWord(false);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Chỉnh sửa từ vựng' : 'Thêm từ mới'}
      description="Mỗi từ cần đủ 5 thành phần: Từ, Nghĩa, IPA, Câu ví dụ và Hình ảnh."
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2 w-full">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Hủy
          </Button>
          {!isEditing && (
            <Button
              variant="secondary"
              loading={submitting}
              onClick={() => void saveWord(true)}
            >
              Lưu & thêm tiếp
            </Button>
          )}
          <Button type="submit" form="word-form" loading={submitting}>
            {isEditing ? 'Lưu thay đổi' : 'Lưu từ'}
          </Button>
        </div>
      }
    >
      <form id="word-form" onSubmit={handleSubmit} className="space-y-4">
        {/* English Term + Auto Lookup */}
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-slate-700">
            Từ tiếng Anh<span className="ml-1 text-rose-500">*</span>
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={term}
              onChange={(e) => {
                setTerm(e.target.value);
                if (errors.term) setErrors((p) => ({ ...p, term: undefined }));
              }}
              placeholder="VD: resilient"
              autoFocus
              className={[
                'flex-1 min-h-11 rounded-xl border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2',
                errors.term
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20',
              ].join(' ')}
            />
            <Button
              variant="secondary"
              loading={lookingUp}
              leftIcon={<Sparkles className="h-4 w-4 text-indigo-600" />}
              onClick={handleAutoLookup}
            >
              Tra tự động
            </Button>
          </div>
          {errors.term && <p className="text-xs font-medium text-rose-600">{errors.term}</p>}
          {enHint && (
            <p className="rounded-lg bg-indigo-50/70 px-2.5 py-1.5 text-xs text-indigo-900/80">
              Gợi ý EN: {enHint}
            </p>
          )}
        </div>

        {/* IPA + Audio Preview */}
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <Input
              label="Phiên âm IPA"
              requiredMark
              placeholder="VD: /rɪˈzɪl.jənt/"
              value={ipa}
              onChange={(e) => {
                setIpa(e.target.value);
                if (errors.ipa) setErrors((p) => ({ ...p, ipa: undefined }));
              }}
              error={errors.ipa}
            />
          </div>
          <div className={errors.ipa ? 'pb-5' : 'pb-0.5'}>
            <AudioButton term={term} audioUrl={audioUrl} size="md" label="Nghe" />
          </div>
        </div>

        {/* Vietnamese Meaning */}
        <Input
          label="Nghĩa tiếng Việt"
          requiredMark
          placeholder="VD: kiên cường, bền bỉ"
          value={meaning}
          onChange={(e) => {
            setMeaning(e.target.value);
            if (errors.meaning) setErrors((p) => ({ ...p, meaning: undefined }));
          }}
          error={errors.meaning}
        />

        {/* Example Sentence + Suggestions */}
        <div className="space-y-2">
          <Textarea
            label="Câu ví dụ"
            requiredMark
            rows={2}
            placeholder="VD: She proved to be very resilient during tough times."
            value={example}
            onChange={(e) => {
              setExample(e.target.value);
              if (errors.example) setErrors((p) => ({ ...p, example: undefined }));
            }}
            error={errors.example}
          />
          {suggestedExamples.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-slate-500">Chọn nhanh câu ví dụ mẫu:</p>
              <div className="flex flex-col gap-1.5">
                {suggestedExamples.map((ex, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setExample(ex);
                      setErrors((p) => ({ ...p, example: undefined }));
                    }}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors cursor-pointer"
                  >
                    &ldquo;{ex}&rdquo;
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Image Picker */}
        <ImagePicker
          value={imageUrl}
          onChange={(url) => {
            setImageUrl(url);
            if (errors.image_url) setErrors((p) => ({ ...p, image_url: undefined }));
          }}
          defaultQuery={term}
          error={errors.image_url}
        />

        {/* Optional Note */}
        <Input
          label="Ghi chú / Mẹo nhớ (tùy chọn)"
          placeholder="VD: Thường đi với giới từ to / in..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </form>
    </Modal>
  );
}
