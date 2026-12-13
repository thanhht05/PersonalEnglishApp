import type {
  CreateFolderInput,
  CreateWordInput,
  Folder,
  FolderWithStats,
  ReviewLog,
  ReviewRating,
  UpdateFolderInput,
  UpdateWordInput,
  Word,
} from '@/core/types/models';

export type StorageMode = 'supabase' | 'indexeddb';

export interface StorageAdapter {
  readonly mode: StorageMode;

  // Folders
  listFoldersWithStats(): Promise<FolderWithStats[]>;
  getFolderById(id: string): Promise<Folder | null>;
  createFolder(input: CreateFolderInput): Promise<Folder>;
  updateFolder(id: string, input: UpdateFolderInput): Promise<Folder>;
  deleteFolder(id: string): Promise<void>;

  // Words
  listWordsByFolder(folderId: string): Promise<Word[]>;
  listAllWords(): Promise<Word[]>;
  listDueWords(folderId?: string, nowIso?: string): Promise<Word[]>;
  getWordById(id: string): Promise<Word | null>;
  createWord(input: CreateWordInput): Promise<Word>;
  updateWord(id: string, input: UpdateWordInput): Promise<Word>;
  deleteWord(id: string): Promise<void>;

  // Review logs
  createReviewLog(wordId: string, rating: ReviewRating, reviewedAt?: string): Promise<ReviewLog>;
  listReviewLogs(sinceIso?: string): Promise<ReviewLog[]>;

  // Images
  uploadImage(file: File | Blob): Promise<string>;
}

/**
 * Shared validation enforcing TeoEnglish's mandatory word fields:
 * folder_id, term, meaning, and example (ipa and image_url are optional).
 */
export function validateWordInput(input: CreateWordInput): void {
  const requiredFields: Array<[keyof CreateWordInput, string]> = [
    ['folder_id', 'Thư mục'],
    ['term', 'Từ tiếng Anh'],
    ['meaning', 'Nghĩa tiếng Việt'],
    ['example', 'Câu ví dụ'],
  ];

  for (const [key, label] of requiredFields) {
    const val = input[key];
    if (typeof val !== 'string' || val.trim().length === 0) {
      throw new Error(`Thiếu thông tin bắt buộc: ${label}`);
    }
  }
}
