export type WordStatus = 'new' | 'learning' | 'mastered';

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

export interface Folder {
  id: string;
  name: string;
  icon: string;
  color: string;
  created_at: string;
}

export interface FolderWithStats extends Folder {
  total_words: number;
  mastered_words: number;
  due_words: number;
}

export interface CreateFolderInput {
  name: string;
  icon?: string;
  color?: string;
}

export interface UpdateFolderInput {
  name?: string;
  icon?: string;
  color?: string;
}

export interface Word {
  id: string;
  folder_id: string;
  term: string;
  meaning: string;
  ipa: string | null;
  example: string;
  image_url: string | null;
  audio_url: string | null;
  note: string | null;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  next_review_at: string;
  last_reviewed_at: string | null;
  status: WordStatus;
  created_at: string;
}

export interface CreateWordInput {
  folder_id: string;
  term: string;
  meaning: string;
  ipa?: string | null;
  example: string;
  image_url?: string | null;
  audio_url?: string | null;
  note?: string | null;
}

export interface UpdateWordInput {
  folder_id?: string;
  term?: string;
  meaning?: string;
  ipa?: string | null;
  example?: string;
  image_url?: string | null;
  audio_url?: string | null;
  note?: string | null;
  ease_factor?: number;
  interval_days?: number;
  repetitions?: number;
  next_review_at?: string;
  last_reviewed_at?: string | null;
  status?: WordStatus;
}

export interface ReviewLog {
  id: string;
  word_id: string;
  rating: ReviewRating;
  reviewed_at: string;
}
