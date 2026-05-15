// Powered by OnSpace.AI
// Settings Service — device settings persistence via OnSpace Cloud

import { getSupabaseClient } from '@/template';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DEVICE_ID_KEY = 'uoc_device_id';

export async function getDeviceId(): Promise<string> {
  try {
    let id = await AsyncStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id = 'uoc_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      await AsyncStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
  } catch {
    return 'uoc_fallback_device';
  }
}

export interface UserSettings {
  terminal_theme: string;
  font_size: number;
  font_family: string;
  default_mode: string;
  verbose_default: boolean;
  lsp_default: boolean;
}

export const DEFAULT_SETTINGS: UserSettings = {
  terminal_theme: 'uoc',
  font_size: 12,
  font_family: 'Courier New',
  default_mode: 'auto',
  verbose_default: false,
  lsp_default: false,
};

export async function loadSettings(): Promise<UserSettings> {
  try {
    const supabase = getSupabaseClient();
    const device_id = await getDeviceId();
    const { data, error } = await supabase
      .from('user_settings')
      .select('*')
      .eq('device_id', device_id)
      .single();
    if (error || !data) return DEFAULT_SETTINGS;
    return {
      terminal_theme: data.terminal_theme ?? 'uoc',
      font_size: data.font_size ?? 12,
      font_family: data.font_family ?? 'Courier New',
      default_mode: data.default_mode ?? 'auto',
      verbose_default: data.verbose_default ?? false,
      lsp_default: data.lsp_default ?? false,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: UserSettings): Promise<{ error: string | null }> {
  try {
    const supabase = getSupabaseClient();
    const device_id = await getDeviceId();
    const { error } = await supabase
      .from('user_settings')
      .upsert({ device_id, ...settings, updated_at: new Date().toISOString() }, { onConflict: 'device_id' });
    if (error) return { error: error.message };
    return { error: null };
  } catch (e: any) {
    return { error: e.message };
  }
}
