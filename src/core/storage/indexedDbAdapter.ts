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
import { validateWordInput, type StorageAdapter } from './adapter';
import { blobToDataUrl, compressImage } from './imageCompressor';

const DEFAULT_DB_NAME = 'teo_english_db';
const DB_VERSION = 1;

const STORE_FOLDERS = 'folders';
const STORE_WORDS = 'words';
const STORE_REVIEW_LOGS = 'review_logs';

function promisifyRequest<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
  });
}

function waitForTransaction(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed'));
    tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted'));
  });
}

export class IndexedDbAdapter implements StorageAdapter {
  readonly mode = 'indexeddb' as const;
  private readonly dbName: string;
  private dbPromise: Promise<IDBDatabase> | null = null;

  constructor(dbName = DEFAULT_DB_NAME) {
    this.dbName = dbName;
  }

  private openDb(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_FOLDERS)) {
          db.createObjectStore(STORE_FOLDERS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_WORDS)) {
          const wordStore = db.createObjectStore(STORE_WORDS, { keyPath: 'id' });
          wordStore.createIndex('folder_id', 'folder_id', { unique: false });
          wordStore.createIndex('next_review_at', 'next_review_at', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_REVIEW_LOGS)) {
          const logStore = db.createObjectStore(STORE_REVIEW_LOGS, { keyPath: 'id' });
          logStore.createIndex('word_id', 'word_id', { unique: false });
          logStore.createIndex('reviewed_at', 'reviewed_at', { unique: false });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('Không thể mở IndexedDB.'));
    });

    return this.dbPromise;
  }

  async listFoldersWithStats(): Promise<FolderWithStats[]> {
    const db = await this.openDb();
    const tx = db.transaction([STORE_FOLDERS, STORE_WORDS], 'readonly');
    const folders = (await promisifyRequest(
      tx.objectStore(STORE_FOLDERS).getAll()
    )) as Folder[];
    const words = (await promisifyRequest(
      tx.objectStore(STORE_WORDS).getAll()
    )) as Word[];

    const nowIso = new Date().toISOString();
    const statsMap = new Map<string, { total: number; mastered: number; due: number }>();

    for (const word of words) {
      const entry = statsMap.get(word.folder_id) ?? { total: 0, mastered: 0, due: 0 };
      entry.total += 1;
      if (word.status === 'mastered') entry.mastered += 1;
      if (word.next_review_at <= nowIso) entry.due += 1;
      statsMap.set(word.folder_id, entry);
    }

    return folders
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((folder) => {
        const stats = statsMap.get(folder.id) ?? { total: 0, mastered: 0, due: 0 };
        return {
          ...folder,
          total_words: stats.total,
          mastered_words: stats.mastered,
          due_words: stats.due,
        };
      });
  }

  async getFolderById(id: string): Promise<Folder | null> {
    const db = await this.openDb();
    const tx = db.transaction(STORE_FOLDERS, 'readonly');
    const result = await promisifyRequest(tx.objectStore(STORE_FOLDERS).get(id));
    return (result as Folder | undefined) ?? null;
  }

  async createFolder(input: CreateFolderInput): Promise<Folder> {
    const name = input.name.trim();
    if (!name) throw new Error('Tên thư mục không được để trống.');

    const folder: Folder = {
      id: crypto.randomUUID(),
      name,
      icon: input.icon ?? 'folder',
      color: input.color ?? '#4F46E5',
      created_at: new Date().toISOString(),
    };

    const db = await this.openDb();
    const tx = db.transaction(STORE_FOLDERS, 'readwrite');
    tx.objectStore(STORE_FOLDERS).put(folder);
    await waitForTransaction(tx);
    return folder;
  }

  async updateFolder(id: string, input: UpdateFolderInput): Promise<Folder> {
    const existing = await this.getFolderById(id);
    if (!existing) throw new Error('Không tìm thấy thư mục.');

    const updated: Folder = {
      ...existing,
      name: input.name !== undefined ? input.name.trim() : existing.name,
      icon: input.icon ?? existing.icon,
      color: input.color ?? existing.color,
    };

    if (!updated.name) throw new Error('Tên thư mục không được để trống.');

    const db = await this.openDb();
    const tx = db.transaction(STORE_FOLDERS, 'readwrite');
    tx.objectStore(STORE_FOLDERS).put(updated);
    await waitForTransaction(tx);
    return updated;
  }

  async deleteFolder(id: string): Promise<void> {
    const db = await this.openDb();
    const tx = db.transaction([STORE_FOLDERS, STORE_WORDS, STORE_REVIEW_LOGS], 'readwrite');

    const folderStore = tx.objectStore(STORE_FOLDERS);
    const wordStore = tx.objectStore(STORE_WORDS);
    const logStore = tx.objectStore(STORE_REVIEW_LOGS);

    const wordsInFolder = (await promisifyRequest(
      wordStore.index('folder_id').getAll(id)
    )) as Word[];

    for (const word of wordsInFolder) {
      const logsForWord = (await promisifyRequest(
        logStore.index('word_id').getAll(word.id)
      )) as ReviewLog[];
      for (const log of logsForWord) {
        logStore.delete(log.id);
      }
      wordStore.delete(word.id);
    }

    folderStore.delete(id);
    await waitForTransaction(tx);
  }

  async listWordsByFolder(folderId: string): Promise<Word[]> {
    const db = await this.openDb();
    const tx = db.transaction(STORE_WORDS, 'readonly');
    const words = (await promisifyRequest(
      tx.objectStore(STORE_WORDS).index('folder_id').getAll(folderId)
    )) as Word[];
    return words.sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  async listAllWords(): Promise<Word[]> {
    const db = await this.openDb();
    const tx = db.transaction(STORE_WORDS, 'readonly');
    const words = (await promisifyRequest(tx.objectStore(STORE_WORDS).getAll())) as Word[];
    return words.sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  async listDueWords(folderId?: string, nowIso = new Date().toISOString()): Promise<Word[]> {
    const words = folderId ? await this.listWordsByFolder(folderId) : await this.listAllWords();
    return words
      .filter((w) => w.next_review_at <= nowIso)
      .sort((a, b) => a.next_review_at.localeCompare(b.next_review_at));
  }

  async getWordById(id: string): Promise<Word | null> {
    const db = await this.openDb();
    const tx = db.transaction(STORE_WORDS, 'readonly');
    const result = await promisifyRequest(tx.objectStore(STORE_WORDS).get(id));
    return (result as Word | undefined) ?? null;
  }

  async createWord(input: CreateWordInput): Promise<Word> {
    validateWordInput(input);
    const nowIso = new Date().toISOString();

    const word: Word = {
      id: crypto.randomUUID(),
      folder_id: input.folder_id,
      term: input.term.trim(),
      meaning: input.meaning.trim(),
      ipa: input.ipa?.trim() || null,
      example: input.example.trim(),
      image_url: input.image_url?.trim() || null,
      audio_url: input.audio_url?.trim() || null,
      note: input.note?.trim() || null,
      ease_factor: 2.5,
      interval_days: 0,
      repetitions: 0,
      next_review_at: nowIso,
      last_reviewed_at: null,
      status: 'new',
      created_at: nowIso,
    };

    const db = await this.openDb();
    const tx = db.transaction(STORE_WORDS, 'readwrite');
    tx.objectStore(STORE_WORDS).put(word);
    await waitForTransaction(tx);
    return word;
  }

  async updateWord(id: string, input: UpdateWordInput): Promise<Word> {
    const existing = await this.getWordById(id);
    if (!existing) throw new Error('Không tìm thấy từ vựng.');

    const updated: Word = {
      ...existing,
      ...input,
      term: input.term !== undefined ? input.term.trim() : existing.term,
      meaning: input.meaning !== undefined ? input.meaning.trim() : existing.meaning,
      ipa: input.ipa !== undefined ? input.ipa?.trim() || null : existing.ipa,
      example: input.example !== undefined ? input.example.trim() : existing.example,
      image_url: input.image_url !== undefined ? input.image_url?.trim() || null : existing.image_url,
    };

    const db = await this.openDb();
    const tx = db.transaction(STORE_WORDS, 'readwrite');
    tx.objectStore(STORE_WORDS).put(updated);
    await waitForTransaction(tx);
    return updated;
  }

  async deleteWord(id: string): Promise<void> {
    const db = await this.openDb();
    const tx = db.transaction([STORE_WORDS, STORE_REVIEW_LOGS], 'readwrite');
    const logStore = tx.objectStore(STORE_REVIEW_LOGS);

    const logs = (await promisifyRequest(logStore.index('word_id').getAll(id))) as ReviewLog[];
    for (const log of logs) {
      logStore.delete(log.id);
    }

    tx.objectStore(STORE_WORDS).delete(id);
    await waitForTransaction(tx);
  }

  async createReviewLog(
    wordId: string,
    rating: ReviewRating,
    reviewedAt = new Date().toISOString()
  ): Promise<ReviewLog> {
    const log: ReviewLog = {
      id: crypto.randomUUID(),
      word_id: wordId,
      rating,
      reviewed_at: reviewedAt,
    };

    const db = await this.openDb();
    const tx = db.transaction(STORE_REVIEW_LOGS, 'readwrite');
    tx.objectStore(STORE_REVIEW_LOGS).put(log);
    await waitForTransaction(tx);
    return log;
  }

  async listReviewLogs(sinceIso?: string): Promise<ReviewLog[]> {
    const db = await this.openDb();
    const tx = db.transaction(STORE_REVIEW_LOGS, 'readonly');
    const logs = (await promisifyRequest(tx.objectStore(STORE_REVIEW_LOGS).getAll())) as ReviewLog[];

    return logs
      .filter((log) => (!sinceIso ? true : log.reviewed_at >= sinceIso))
      .sort((a, b) => b.reviewed_at.localeCompare(a.reviewed_at));
  }

  async uploadImage(file: File | Blob): Promise<string> {
    const { blob } = await compressImage(file);
    return blobToDataUrl(blob);
  }
}
