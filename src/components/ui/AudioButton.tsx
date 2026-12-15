import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { playWordAudio, type SpeechAccent } from '@/modules/words/services/speechService';

export interface AudioButtonProps {
  term: string;
  audioUrl?: string | null;
  wordId?: string;
  accent?: SpeechAccent;
  rate?: number;
  size?: 'sm' | 'md';
  label?: string;
}

export function AudioButton({
  term,
  audioUrl,
  wordId,
  accent = 'en-US',
  rate = 1,
  size = 'sm',
  label,
}: AudioButtonProps) {
  const [playing, setPlaying] = useState(false);

  const handlePlay = async (event: React.MouseEvent) => {
    event.stopPropagation();
    if (playing || !term.trim()) return;
    try {
      setPlaying(true);
      await playWordAudio({ term, audioUrl, wordId, accent, rate });
    } finally {
      setPlaying(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handlePlay}
      disabled={!term.trim()}
      aria-label={`Nghe phát âm ${term}`}
      className={[
        'inline-flex items-center justify-center gap-1.5 rounded-xl border transition-colors cursor-pointer select-none',
        playing
          ? 'border-indigo-300 bg-indigo-100 text-indigo-700'
          : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        size === 'sm' ? 'h-8 px-2 text-xs font-medium' : 'h-10 px-3 text-sm font-semibold',
      ].join(' ')}
    >
      <Volume2 className={`${size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} ${playing ? 'animate-pulse' : ''}`} />
      {label && <span>{label}</span>}
    </button>
  );
}
