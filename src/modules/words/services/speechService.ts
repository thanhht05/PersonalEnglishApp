import { storage } from '@/core/storage';
import { lookupEnglishWord } from './dictionaryService';

export type SpeechAccent = 'en-US' | 'en-GB';

export interface PlayAudioOptions {
  term: string;
  audioUrl?: string | null;
  wordId?: string;
  accent?: SpeechAccent;
  rate?: number;
}

const audioUrlCache = new Map<string, string | null>();

const NOVELTY_VOICE_BLOCKLIST = [
  'albert',
  'bad news',
  'bahh',
  'bells',
  'boing',
  'bubbles',
  'cellos',
  'good news',
  'jester',
  'organ',
  'superstar',
  'trinoids',
  'whisper',
  'wobble',
  'zarvox',
  'eddy',
  'flo',
  'grandma',
  'grandpa',
  'reed',
  'rocko',
  'sandy',
  'shelley',
];

const PREFERRED_US_VOICES = [
  'microsoft aria',
  'microsoft jenny',
  'microsoft guy',
  'google us english',
  'ava (enhanced)',
  'ava (premium)',
  'samantha (enhanced)',
  'samantha',
  'nicky',
  'allison',
  'alex',
  'siri',
  'ava',
  'natural',
];

export interface VoiceLike {
  name: string;
  lang: string;
}

/**
 * Selects the most natural American English voice available on the user's device,
 * filtering out robotic/novelty voices (especially common on iOS).
 */
export function pickBestUsVoice<T extends VoiceLike>(
  voices: T[],
  accent: SpeechAccent = 'en-US'
): T | undefined {
  const normalizedAccent = accent.toLowerCase().replace('_', '-');
  const matchingLang = voices.filter((v) =>
    v.lang.toLowerCase().replace('_', '-').startsWith(normalizedAccent)
  );

  const cleanVoices = matchingLang.filter((v) => {
    const lowerName = v.name.toLowerCase();
    return !NOVELTY_VOICE_BLOCKLIST.some((blocked) => lowerName.includes(blocked));
  });

  const candidates = cleanVoices.length > 0 ? cleanVoices : matchingLang;
  if (candidates.length === 0) return undefined;

  for (const preferred of PREFERRED_US_VOICES) {
    const found = candidates.find((v) => v.name.toLowerCase().includes(preferred));
    if (found) return found;
  }

  return candidates[0];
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
    const bestVoice = pickBestUsVoice(voices, accent);
    if (bestVoice) {
      utterance.voice = bestVoice;
    }

    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();
    window.speechSynthesis.speak(utterance);
  });
}

function playAudioElement(url: string, rate: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const audio = new Audio(url);
    audio.playbackRate = rate;
    audio.onended = () => resolve();
    audio.onerror = () => reject(new Error('Không thể phát tệp âm thanh.'));
    void audio.play().catch(reject);
  });
}

async function resolveNativeAudioUrl(
  term: string,
  existingAudioUrl?: string | null,
  wordId?: string
): Promise<string | null> {
  if (existingAudioUrl && existingAudioUrl.startsWith('http')) {
    return existingAudioUrl;
  }

  const normalized = term.trim().toLowerCase();
  // Free Dictionary API mainly indexes single words (not multi-word phrases)
  if (!normalized || normalized.includes(' ')) {
    return null;
  }

  if (audioUrlCache.has(normalized)) {
    return audioUrlCache.get(normalized) ?? null;
  }

  try {
    const result = await lookupEnglishWord(normalized);
    const foundUrl = result.audioUrl ?? null;
    audioUrlCache.set(normalized, foundUrl);

    if (foundUrl && wordId) {
      // Silently persist discovered native US MP3 to DB for instant future playback
      void storage.updateWord(wordId, { audio_url: foundUrl }).catch(() => {});
    }

    return foundUrl;
  } catch {
    audioUrlCache.set(normalized, null);
    return null;
  }
}

export async function playWordAudio({
  term,
  audioUrl,
  wordId,
  accent = 'en-US',
  rate = 1,
}: PlayAudioOptions): Promise<void> {
  const trimmedTerm = term.trim();
  if (!trimmedTerm) return;

  const resolvedUrl = await resolveNativeAudioUrl(trimmedTerm, audioUrl, wordId);

  if (resolvedUrl) {
    try {
      await playAudioElement(resolvedUrl, rate);
      return;
    } catch {
      // Fall back to best local US voice if remote MP3 fails or is blocked offline
    }
  }

  await speakWithWebSpeech(trimmedTerm, accent, rate);
}
