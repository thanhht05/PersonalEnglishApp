import { useCallback, useEffect, useState } from 'react';
import { storage } from '@/core/storage';
import type {
  CreateFolderInput,
  FolderWithStats,
  UpdateFolderInput,
} from '@/core/types/models';

export function useFolders() {
  const [folders, setFolders] = useState<FolderWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const data = await storage.listFoldersWithStats();
      setFolders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải danh sách thư mục.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const createFolder = useCallback(
    async (input: CreateFolderInput) => {
      const created = await storage.createFolder(input);
      await refresh();
      return created;
    },
    [refresh]
  );

  const updateFolder = useCallback(
    async (id: string, input: UpdateFolderInput) => {
      const updated = await storage.updateFolder(id, input);
      await refresh();
      return updated;
    },
    [refresh]
  );

  const deleteFolder = useCallback(
    async (id: string) => {
      await storage.deleteFolder(id);
      await refresh();
    },
    [refresh]
  );

  return {
    folders,
    loading,
    error,
    refresh,
    createFolder,
    updateFolder,
    deleteFolder,
  };
}
