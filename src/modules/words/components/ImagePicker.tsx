import type { ChangeEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Image as ImageIcon, Link2, Search, Trash2, Upload, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui';
import { storage } from '@/core/storage';
import {
  activeImageSearchProvider,
  searchImages,
  type ImageSearchResult,
} from '../services/imageSearchService';

export interface ImagePickerProps {
  value: string;
  onChange: (url: string) => void;
  defaultQuery?: string;
  error?: string;
}

type PickerTab = 'search' | 'upload' | 'url';

export function ImagePicker({ value, onChange, defaultQuery = '', error }: ImagePickerProps) {
  const [tab, setTab] = useState<PickerTab>('search');
  const [query, setQuery] = useState(defaultQuery);
  const [userEditedQuery, setUserEditedQuery] = useState(false);
  const [results, setResults] = useState<ImageSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState(value);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!defaultQuery) {
      setQuery('');
      setUserEditedQuery(false);
      setResults([]);
      setSearchError(null);
      return;
    }
    if (!userEditedQuery) {
      setQuery(defaultQuery);
    }
  }, [defaultQuery, userEditedQuery]);

  useEffect(() => {
    setUrlInput(value);
  }, [value]);

  const handleSearch = async () => {
    const target = (query || defaultQuery).trim();
    if (!target) {
      setSearchError('Hãy nhập từ khóa để tìm ảnh.');
      return;
    }
    try {
      setSearching(true);
      setSearchError(null);
      const hits = await searchImages(target);
      setResults(hits);
      if (hits.length === 0) {
        setSearchError(`Không tìm thấy ảnh phù hợp cho "${target}". Thử từ khóa khác nhé.`);
      }
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Lỗi tìm ảnh.');
    } finally {
      setSearching(false);
    }
  };

  const handleFileUpload = async (file: File | Blob) => {
    try {
      setUploading(true);
      setSearchError(null);
      const uploadedUrl = await storage.uploadImage(file);
      onChange(uploadedUrl);
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Không thể xử lý ảnh tải lên.');
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    await handleFileUpload(file);
    event.target.value = '';
  };

  const handlePaste = async (event: React.ClipboardEvent) => {
    const items = event.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const blob = item.getAsFile();
        if (blob) {
          event.preventDefault();
          await handleFileUpload(blob);
          return;
        }
      }
    }
  };

  return (
    <div className="space-y-2.5" onPaste={handlePaste}>
      <div className="flex items-center justify-between gap-2">
        <label className="block text-sm font-medium text-slate-700">
          Hình ảnh minh họa (tùy chọn)
        </label>
        <span className="text-[11px] text-slate-400">
          {activeImageSearchProvider === 'google'
            ? 'Google Images'
            : activeImageSearchProvider === 'pixabay'
              ? 'Pixabay API'
              : 'Wikimedia miễn phí'}{' '}
          • Hỗ trợ Ctrl+V
        </span>
      </div>

      {/* Selected Image Preview */}
      {value && (
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
          <img
            src={value}
            alt="Ảnh minh họa đã chọn"
            className="h-44 w-full object-cover"
          />
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Xóa ảnh đã chọn"
            className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-xl bg-slate-900/75 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-900 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Đổi ảnh
          </button>
        </div>
      )}

      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
        {(
          [
            { id: 'search', label: 'Tìm ảnh', icon: Search },
            { id: 'upload', label: 'Tải lên', icon: Upload },
            { id: 'url', label: 'Dán link', icon: Link2 },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={[
              'flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer',
              tab === id
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900',
            ].join(' ')}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Tab 1: Search */}
      {tab === 'search' && (
        <div className="space-y-2.5">
          <div className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => {
                const next = e.target.value;
                setQuery(next);
                setUserEditedQuery(next.trim().length > 0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleSearch();
                }
              }}
              placeholder={defaultQuery || 'Nhập từ khóa tiếng Anh để tìm ảnh...'}
              className="flex-1 min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <Button size="sm" variant="secondary" loading={searching} onClick={handleSearch}>
              Tìm ảnh
            </Button>
          </div>

          {(query || defaultQuery).trim() && (
            <div className="flex justify-end">
              <a
                href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(
                  (query || defaultQuery).trim()
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 hover:underline"
              >
                <ExternalLink className="h-3 w-3" />
                Mở Google Images (copy rồi Ctrl+V vào đây)
              </a>
            </div>
          )}

          {results.length > 0 && (
            <div className="grid grid-cols-4 gap-2">
              {results.map((img) => {
                const selected = value === img.fullUrl || value === img.thumbnailUrl;
                return (
                  <button
                    key={img.id}
                    type="button"
                    title={img.alt}
                    onClick={() => onChange(img.fullUrl)}
                    className={[
                      'group relative aspect-square overflow-hidden rounded-xl border-2 bg-slate-100 cursor-pointer transition-all',
                      selected
                        ? 'border-indigo-600 ring-2 ring-indigo-500/30'
                        : 'border-transparent hover:border-indigo-300',
                    ].join(' ')}
                  >
                    <img
                      src={img.thumbnailUrl}
                      alt={img.alt}
                      loading="lazy"
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Upload / Paste */}
      {tab === 'upload' && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 text-center">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          {uploading ? (
            <div className="flex items-center justify-center gap-2 py-2 text-sm text-indigo-600 font-medium">
              <Loader2 className="h-4 w-4 animate-spin" />
              Đang nén và lưu ảnh...
            </div>
          ) : (
            <div className="space-y-2">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-500 shadow-xs">
                <ImageIcon className="h-5 w-5" />
              </div>
              <p className="text-xs text-slate-600">
                Chọn ảnh từ điện thoại/máy tính hoặc nhấn <kbd className="rounded bg-white px-1.5 py-0.5 font-semibold border border-slate-200">Ctrl+V</kbd> để dán ảnh
              </p>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => fileInputRef.current?.click()}
              >
                Chọn tệp ảnh
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Direct URL */}
      {tab === 'url' && (
        <div className="flex gap-2">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com/image.jpg"
            className="flex-1 min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <Button
            size="sm"
            variant="secondary"
            onClick={() => onChange(urlInput.trim())}
          >
            Áp dụng
          </Button>
        </div>
      )}

      {(error || searchError) && (
        <p className="text-xs font-medium text-rose-600">{error || searchError}</p>
      )}
    </div>
  );
}
