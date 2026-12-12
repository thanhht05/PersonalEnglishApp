import { useCallback, useEffect, useState } from 'react';
import { storage } from '@/core/storage';
import type { Folder, UpdateFolderInput, Word } from '@/core/types/models';

export function useFolderDetail(folderId: string | undefined) {
  const [folder, setFolder] = useState<Folder | null>(null);
  const [words, setWords] = useState<Word[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!folderId) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const [foundFolder, folderWords] = await Promise.all([
        storage.getFolderById(folderId),
        storage.listWordsByFolder(folderId),
      ]);

      if (!foundFolder) {
        setNotFound(true);
        setFolder(null);
        setWords([]);
      } else {
        setNotFound(false);
        setFolder(foundFolder);
        setWords(folderWords);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải thông tin thư mục.');
    } finally {
      setLoading(false);
    }
  }, [folderId]);

  useEffect(() => {
    setLoading(true);
    void refresh();
  }, [refresh]);

  const updateFolder = useCallback(
    async (input: UpdateFolderInput) => {
      if (!folderId) return;
      const updated = await storage.updateFolder(folderId, input);
      setFolder(updated);
    },
    [folderId]
  );

  return {
    folder,
    words,
    loading,
    notFound,
    error,
    refresh,
    updateFolder,
  };
}
