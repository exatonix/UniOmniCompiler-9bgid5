// Powered by OnSpace.AI
import { useContext } from 'react';
import { SettingsContext, SettingsContextType } from '@/contexts/SettingsContext';

export function useSettings(): SettingsContextType {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
