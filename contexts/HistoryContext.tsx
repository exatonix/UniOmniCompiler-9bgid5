// Powered by OnSpace.AI
import React, { createContext, useState, useCallback, ReactNode } from 'react';
import { HistoryRecord, fetchHistory, saveCompileRecord, deleteHistoryRecord, clearAllHistory } from '@/services/historyService';

export interface HistoryContextType {
  records: HistoryRecord[];
  loading: boolean;
  refresh: () => Promise<void>;
  addRecord: (r: Omit<HistoryRecord, 'id' | 'device_id' | 'compiled_at'>) => Promise<void>;
  deleteRecord: (id: string) => Promise<void>;
  clearAll: () => Promise<void>;
}

export const HistoryContext = createContext<HistoryContextType | undefined>(undefined);

export function HistoryProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    const { data } = await fetchHistory(100);
    setRecords(data);
    setLoading(false);
  }, []);

  const addRecord = useCallback(async (r: Omit<HistoryRecord, 'id' | 'device_id' | 'compiled_at'>) => {
    await saveCompileRecord(r);
    // Prepend optimistically
    const optimistic: HistoryRecord = {
      ...r,
      id: Math.random().toString(36),
      device_id: '',
      compiled_at: new Date().toISOString(),
    };
    setRecords((prev) => [optimistic, ...prev]);
  }, []);

  const deleteRecord = useCallback(async (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
    await deleteHistoryRecord(id);
  }, []);

  const clearAll = useCallback(async () => {
    setRecords([]);
    await clearAllHistory();
  }, []);

  return (
    <HistoryContext.Provider value={{ records, loading, refresh, addRecord, deleteRecord, clearAll }}>
      {children}
    </HistoryContext.Provider>
  );
}
