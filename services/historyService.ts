// Powered by OnSpace.AI
// History Service — compile history CRUD via OnSpace Cloud

import { getSupabaseClient } from '@/template';
import { getDeviceId } from './settingsService';

export interface HistoryRecord {
  id: string;
  device_id: string;
  language: string;
  language_name: string;
  version: string;
  mode: string;
  source_code: string;
  command_line: string;
  stdout: string;
  exit_code: number;
  duration_ms: number;
  arch_target: string;
  optimization: string;
  success: boolean;
  compiled_at: string;
}

export async function saveCompileRecord(record: Omit<HistoryRecord, 'id' | 'device_id' | 'compiled_at'>): Promise<{ error: string | null }> {
  try {
    const supabase = getSupabaseClient();
    const device_id = await getDeviceId();
    const { error } = await supabase.from('compile_history').insert({ ...record, device_id });
    if (error) return { error: error.message };
    return { error: null };
  } catch (e: any) {
    return { error: e.message };
  }
}

export async function fetchHistory(limit = 50): Promise<{ data: HistoryRecord[]; error: string | null }> {
  try {
    const supabase = getSupabaseClient();
    const device_id = await getDeviceId();
    const { data, error } = await supabase
      .from('compile_history')
      .select('*')
      .eq('device_id', device_id)
      .order('compiled_at', { ascending: false })
      .limit(limit);
    if (error) return { data: [], error: error.message };
    return { data: (data as HistoryRecord[]) || [], error: null };
  } catch (e: any) {
    return { data: [], error: e.message };
  }
}

export async function deleteHistoryRecord(id: string): Promise<{ error: string | null }> {
  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('compile_history').delete().eq('id', id);
    if (error) return { error: error.message };
    return { error: null };
  } catch (e: any) {
    return { error: e.message };
  }
}

export async function clearAllHistory(): Promise<{ error: string | null }> {
  try {
    const supabase = getSupabaseClient();
    const device_id = await getDeviceId();
    const { error } = await supabase.from('compile_history').delete().eq('device_id', device_id);
    if (error) return { error: error.message };
    return { error: null };
  } catch (e: any) {
    return { error: e.message };
  }
}
