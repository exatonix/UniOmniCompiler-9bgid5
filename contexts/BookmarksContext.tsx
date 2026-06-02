// UOC Bookmarks Context — save/load/export/import/delete/backup/restore
import React, { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSupabaseClient } from '@/template';
import { getDeviceId } from '@/services/settingsService';

export interface Bookmark {
  id: string;
  title: string;
  language: string;
  language_name: string;
  source_code: string;
  description: string;
  tags: string[];
  pinned: boolean;
  color: string;
  created_at: string;
  updated_at: string;
}

export type NewBookmark = Omit<Bookmark, 'id' | 'created_at' | 'updated_at'>;

export interface BookmarksContextType {
  bookmarks: Bookmark[];
  loading: boolean;
  addBookmark: (b: NewBookmark) => Promise<Bookmark | null>;
  updateBookmark: (id: string, patch: Partial<NewBookmark>) => Promise<void>;
  deleteBookmark: (id: string) => Promise<void>;
  pinBookmark: (id: string) => Promise<void>;
  exportBookmarks: () => string;
  importBookmarks: (json: string) => Promise<{ imported: number; error: string | null }>;
  backupToCloud: () => Promise<{ error: string | null }>;
  restoreFromCloud: () => Promise<{ error: string | null }>;
  refresh: () => Promise<void>;
}

const STORAGE_KEY = 'uoc_bookmarks_v1';

export const BookmarksContext = createContext<BookmarksContextType | undefined>(undefined);

export function BookmarksProvider({ children }: { children: ReactNode }) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);

  // Load from local storage on mount, then sync cloud
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setBookmarks(JSON.parse(raw));
      } catch { /* ignore */ }
      setLoading(false);
      // Try cloud sync
      await _syncFromCloud();
    })();
  }, []);

  const _persist = useCallback(async (items: Bookmark[]) => {
    setBookmarks(items);
    try { await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { /* ignore */ }
  }, []);

  const _syncFromCloud = useCallback(async () => {
    try {
      const supabase = getSupabaseClient();
      const deviceId = await getDeviceId();
      const { data, error } = await supabase
        .from('saved_projects')
        .select('*')
        .eq('device_id', deviceId)
        .like('name', 'BKM:%')
        .order('updated_at', { ascending: false });
      if (error || !data?.length) return;
      // Parse cloud bookmarks
      const cloud: Bookmark[] = data.map((row: any) => {
        try { return JSON.parse(row.source_code) as Bookmark; } catch { return null; }
      }).filter(Boolean) as Bookmark[];
      if (cloud.length > 0) {
        // Merge: cloud wins for same id
        const local = await AsyncStorage.getItem(STORAGE_KEY);
        const localItems: Bookmark[] = local ? JSON.parse(local) : [];
        const merged = [...localItems];
        for (const cb of cloud) {
          const idx = merged.findIndex(x => x.id === cb.id);
          if (idx >= 0) { if (new Date(cb.updated_at) > new Date(merged[idx].updated_at)) merged[idx] = cb; }
          else merged.push(cb);
        }
        merged.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
        await _persist(merged);
      }
    } catch { /* ignore */ }
  }, [_persist]);

  const addBookmark = useCallback(async (b: NewBookmark): Promise<Bookmark | null> => {
    const item: Bookmark = {
      ...b,
      id: `bkm_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const next = [item, ...bookmarks];
    next.sort((a, b2) => (b2.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
    await _persist(next);
    return item;
  }, [bookmarks, _persist]);

  const updateBookmark = useCallback(async (id: string, patch: Partial<NewBookmark>) => {
    const next = bookmarks.map(b => b.id === id ? { ...b, ...patch, updated_at: new Date().toISOString() } : b);
    await _persist(next);
  }, [bookmarks, _persist]);

  const deleteBookmark = useCallback(async (id: string) => {
    const next = bookmarks.filter(b => b.id !== id);
    await _persist(next);
    // Remove from cloud if present
    try {
      const supabase = getSupabaseClient();
      const deviceId = await getDeviceId();
      await supabase.from('saved_projects').delete().eq('device_id', deviceId).eq('name', `BKM:${id}`);
    } catch { /* ignore */ }
  }, [bookmarks, _persist]);

  const pinBookmark = useCallback(async (id: string) => {
    const next = bookmarks.map(b => b.id === id ? { ...b, pinned: !b.pinned, updated_at: new Date().toISOString() } : b);
    next.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
    await _persist(next);
  }, [bookmarks, _persist]);

  const exportBookmarks = useCallback((): string => {
    return JSON.stringify({ version: 1, exported_at: new Date().toISOString(), bookmarks }, null, 2);
  }, [bookmarks]);

  const importBookmarks = useCallback(async (json: string): Promise<{ imported: number; error: string | null }> => {
    try {
      const parsed = JSON.parse(json);
      const items: Bookmark[] = parsed.bookmarks ?? (Array.isArray(parsed) ? parsed : []);
      if (!items.length) return { imported: 0, error: 'No bookmarks found in import data' };
      // Merge with existing
      const merged = [...bookmarks];
      let imported = 0;
      for (const item of items) {
        const idx = merged.findIndex(x => x.id === item.id);
        if (idx >= 0) merged[idx] = { ...item, updated_at: new Date().toISOString() };
        else { merged.push({ ...item, id: item.id || `bkm_${Date.now()}_${Math.random().toString(36).slice(2)}` }); imported++; }
      }
      merged.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
      await _persist(merged);
      return { imported, error: null };
    } catch (e: any) {
      return { imported: 0, error: e.message };
    }
  }, [bookmarks, _persist]);

  const backupToCloud = useCallback(async (): Promise<{ error: string | null }> => {
    try {
      const supabase = getSupabaseClient();
      const deviceId = await getDeviceId();
      // Upsert each bookmark as a saved_project row (name = BKM:{id})
      for (const b of bookmarks) {
        const { error } = await supabase.from('saved_projects').upsert({
          device_id: deviceId,
          name: `BKM:${b.id}`,
          language: b.language,
          language_name: b.language_name,
          source_code: JSON.stringify(b),
          flags: '',
          updated_at: new Date().toISOString(),
        }, { onConflict: 'device_id,name' as any });
        if (error) return { error: error.message };
      }
      return { error: null };
    } catch (e: any) {
      return { error: e.message };
    }
  }, [bookmarks]);

  const restoreFromCloud = useCallback(async (): Promise<{ error: string | null }> => {
    try {
      await _syncFromCloud();
      return { error: null };
    } catch (e: any) {
      return { error: e.message };
    }
  }, [_syncFromCloud]);

  const refresh = useCallback(async () => {
    setLoading(true);
    await _syncFromCloud();
    setLoading(false);
  }, [_syncFromCloud]);

  return (
    <BookmarksContext.Provider value={{
      bookmarks, loading,
      addBookmark, updateBookmark, deleteBookmark, pinBookmark,
      exportBookmarks, importBookmarks,
      backupToCloud, restoreFromCloud, refresh,
    }}>
      {children}
    </BookmarksContext.Provider>
  );
}
