export type SpeechAccent = 'en-US' | 'en-GB';

export interface PlayAudioOptions {
  term: string;
  audioUrl?: string | null;
  accent?: SpeechAccent;
  rate?: number;
}

function speakWithWebSpeech(term: string, accent: SpeechAccent, rate: number): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      reject(new Error('Trình duyệt không hỗ trợ phát âm tự động.'));
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(term);
    utterance.lang = accent;
    utterance.rate = rate;

    const voices = window.speechSynthesis.getVoices();
    const matchedVoice = voices.find((v) => v.lang.toLowerCase().startsWith(accent.toLowerCase()));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();
    window.speechSynthesis.speak(utterance);
  });
}

function playAudioElement(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const audio = new Audio(url);
    audio.onended = () => resolve();
    audio.onerror = () => reject(new Error('Không thể phát tệp âm thanh.'));
    void audio.play().catch(reject);
  });
}

export async function playWordAudio({
  term,
  audioUrl,
  accent = 'en-US',
  rate = 1,
}: PlayAudioOptions): Promise<void> {
  const trimmedTerm = term.trim();
  if (!trimmedTerm) return;

  if (audioUrl && rate === 1) {
    try {
      await playAudioElement(audioUrl);
      return;
    } catch {
      // Fall back to Web Speech API if remote audio fails or is blocked
    }
  }

  await speakWithWebSpeech(trimmedTerm, accent, rate);
}
