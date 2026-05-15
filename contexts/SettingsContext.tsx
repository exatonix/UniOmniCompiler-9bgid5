// Powered by OnSpace.AI
import React, { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { TERMINAL_THEMES, TerminalTheme } from '@/constants/theme';
import { loadSettings, saveSettings, UserSettings, DEFAULT_SETTINGS } from '@/services/settingsService';

export interface SettingsContextType {
  settings: UserSettings;
  activeTheme: TerminalTheme;
  loading: boolean;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;
  resetSettings: () => Promise<void>;
}

export const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings().then((s) => {
      setSettings(s);
      setLoading(false);
    });
  }, []);

  const activeTheme: TerminalTheme =
    TERMINAL_THEMES.find((t) => t.id === settings.terminal_theme) ?? TERMINAL_THEMES[0];

  const updateSettings = useCallback(async (patch: Partial<UserSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    await saveSettings(next);
  }, [settings]);

  const resetSettings = useCallback(async () => {
    setSettings(DEFAULT_SETTINGS);
    await saveSettings(DEFAULT_SETTINGS);
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, activeTheme, loading, updateSettings, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}
