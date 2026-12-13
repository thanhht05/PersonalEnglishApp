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
import { compressImage } from './imageCompressor';
import { getSupabaseClient } from './supabaseClient';

const IMAGE_BUCKET = 'word-images';

export class SupabaseAdapter implements StorageAdapter {
  readonly mode = 'supabase' as const;

  async listFoldersWithStats(): Promise<FolderWithStats[]> {
    const supabase = getSupabaseClient();
    const nowIso = new Date().toISOString();

    const [{ data: folders, error: foldersErr }, { data: words, error: wordsErr }] =
      await Promise.all([
        supabase.from('folders').select('*').order('created_at', { ascending: false }),
        supabase.from('words').select('folder_id, status, next_review_at'),
      ]);

    if (foldersErr) throw new Error(foldersErr.message);
    if (wordsErr) throw new Error(wordsErr.message);

    const statsMap = new Map<string, { total: number; mastered: number; due: number }>();
    for (const w of words ?? []) {
      const entry = statsMap.get(w.folder_id) ?? { total: 0, mastered: 0, due: 0 };
      entry.total += 1;
      if (w.status === 'mastered') entry.mastered += 1;
      if (w.next_review_at <= nowIso) entry.due += 1;
      statsMap.set(w.folder_id, entry);
    }

    return (folders ?? []).map((folder: Folder) => {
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
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.from('folders').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Folder | null) ?? null;
  }

  async createFolder(input: CreateFolderInput): Promise<Folder> {
    const name = input.name.trim();
    if (!name) throw new Error('Tên thư mục không được để trống.');

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('folders')
      .insert({
        name,
        icon: input.icon ?? 'folder',
        color: input.color ?? '#4F46E5',
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as Folder;
  }

  async updateFolder(id: string, input: UpdateFolderInput): Promise<Folder> {
    const payload: UpdateFolderInput = {};
    if (input.name !== undefined) {
      const trimmed = input.name.trim();
      if (!trimmed) throw new Error('Tên thư mục không được để trống.');
      payload.name = trimmed;
    }
    if (input.icon !== undefined) payload.icon = input.icon;
    if (input.color !== undefined) payload.color = input.color;

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('folders')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as Folder;
  }

  async deleteFolder(id: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('folders').delete().eq('id', id);
    if (error) throw new Error(error.message);
  }

  async listWordsByFolder(folderId: string): Promise<Word[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('words')
      .select('*')
      .eq('folder_id', folderId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data as Word[]) ?? [];
  }

  async listAllWords(): Promise<Word[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('words')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data as Word[]) ?? [];
  }

  async listDueWords(folderId?: string, nowIso = new Date().toISOString()): Promise<Word[]> {
    const supabase = getSupabaseClient();
    let query = supabase
      .from('words')
      .select('*')
      .lte('next_review_at', nowIso)
      .order('next_review_at', { ascending: true });

    if (folderId) {
      query = query.eq('folder_id', folderId);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data as Word[]) ?? [];
  }

  async getWordById(id: string): Promise<Word | null> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.from('words').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Word | null) ?? null;
  }

  async createWord(input: CreateWordInput): Promise<Word> {
    validateWordInput(input);
    const supabase = getSupabaseClient();

    const { data, error } = await supabase
      .from('words')
      .insert({
        folder_id: input.folder_id,
        term: input.term.trim(),
        meaning: input.meaning.trim(),
        ipa: input.ipa?.trim() || null,
        example: input.example.trim(),
        image_url: input.image_url?.trim() || null,
        audio_url: input.audio_url?.trim() || null,
        note: input.note?.trim() || null,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as Word;
  }

  async updateWord(id: string, input: UpdateWordInput): Promise<Word> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('words')
      .update(input)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as Word;
  }

  async deleteWord(id: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('words').delete().eq('id', id);
    if (error) throw new Error(error.message);
  }

  async createReviewLog(
    wordId: string,
    rating: ReviewRating,
    reviewedAt = new Date().toISOString()
  ): Promise<ReviewLog> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('review_logs')
      .insert({
        word_id: wordId,
        rating,
        reviewed_at: reviewedAt,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as ReviewLog;
  }

  async listReviewLogs(sinceIso?: string): Promise<ReviewLog[]> {
    const supabase = getSupabaseClient();
    let query = supabase
      .from('review_logs')
      .select('*')
      .order('reviewed_at', { ascending: false });

    if (sinceIso) {
      query = query.gte('reviewed_at', sinceIso);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data as ReviewLog[]) ?? [];
  }

  async uploadImage(file: File | Blob): Promise<string> {
    const supabase = getSupabaseClient();
    const { blob, extension, mimeType } = await compressImage(file);
    const filePath = `${Date.now()}-${crypto.randomUUID()}.${extension}`;

    const { error: uploadErr } = await supabase.storage
      .from(IMAGE_BUCKET)
      .upload(filePath, blob, {
        contentType: mimeType,
        upsert: false,
      });

    if (uploadErr) throw new Error(uploadErr.message);

    const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(filePath);
    return data.publicUrl;
  }
}
