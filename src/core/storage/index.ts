import type { StorageAdapter, StorageMode } from './adapter';
import { IndexedDbAdapter } from './indexedDbAdapter';
import { SupabaseAdapter } from './supabaseAdapter';
import { isSupabaseConfigured } from './supabaseClient';

export const storage: StorageAdapter = isSupabaseConfigured
  ? new SupabaseAdapter()
  : new IndexedDbAdapter();

export const storageMode: StorageMode = storage.mode;

export type { StorageAdapter, StorageMode } from './adapter';
export { validateWordInput } from './adapter';
export { compressImage } from './imageCompressor';
export { IndexedDbAdapter } from './indexedDbAdapter';
export { SupabaseAdapter } from './supabaseAdapter';
