// Powered by OnSpace.AI
import { useContext } from 'react';
import { HistoryContext, HistoryContextType } from '@/contexts/HistoryContext';

export function useHistory(): HistoryContextType {
  const ctx = useContext(HistoryContext);
  if (!ctx) throw new Error('useHistory must be used within HistoryProvider');
  return ctx;
}
