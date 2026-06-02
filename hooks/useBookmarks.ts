import { useContext } from 'react';
import { BookmarksContext, BookmarksContextType } from '@/contexts/BookmarksContext';

export function useBookmarks(): BookmarksContextType {
  const ctx = useContext(BookmarksContext);
  if (!ctx) throw new Error('useBookmarks must be used within BookmarksProvider');
  return ctx;
}
