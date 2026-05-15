// Powered by OnSpace.AI
// Project Service — save/load/export/import code projects

import { getSupabaseClient } from '@/template';
import { getDeviceId } from './settingsService';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export interface SavedProject {
  id: string;
  device_id: string;
  name: string;
  language: string;
  language_name: string;
  version: string;
  source_code: string;
  flags: string;
  arch_target: string;
  optimization: string;
  created_at: string;
  updated_at: string;
}

export async function saveProject(project: Omit<SavedProject, 'id' | 'device_id' | 'created_at' | 'updated_at'>): Promise<{ error: string | null }> {
  try {
    const supabase = getSupabaseClient();
    const device_id = await getDeviceId();
    const { error } = await supabase.from('saved_projects').insert({
      ...project,
      device_id,
      updated_at: new Date().toISOString(),
    });
    if (error) return { error: error.message };
    return { error: null };
  } catch (e: any) {
    return { error: e.message };
  }
}

export async function fetchProjects(): Promise<{ data: SavedProject[]; error: string | null }> {
  try {
    const supabase = getSupabaseClient();
    const device_id = await getDeviceId();
    const { data, error } = await supabase
      .from('saved_projects')
      .select('*')
      .eq('device_id', device_id)
      .order('updated_at', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as SavedProject[]) || [], error: null };
  } catch (e: any) {
    return { data: [], error: e.message };
  }
}

export async function deleteProject(id: string): Promise<{ error: string | null }> {
  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('saved_projects').delete().eq('id', id);
    if (error) return { error: error.message };
    return { error: null };
  } catch (e: any) {
    return { error: e.message };
  }
}

export async function exportProject(project: SavedProject): Promise<{ error: string | null }> {
  try {
    const ext = project.language === 'python3' ? '.py'
      : project.language === 'cpp' ? '.cpp'
      : project.language === 'ada' ? '.adb'
      : project.language === 'rust' ? '.rs'
      : project.language === 'go' ? '.go'
      : project.language === 'java' ? '.java'
      : project.language === 'bash' ? '.sh'
      : project.language === 'zsh' ? '.zsh'
      : '.c';
    const meta = JSON.stringify({
      uoc_project: true,
      name: project.name,
      language: project.language,
      version: project.version,
      flags: project.flags,
      arch_target: project.arch_target,
      optimization: project.optimization,
    }, null, 2);
    const content = `/* UOC Project Export: ${project.name} */\n/* ${meta.replace(/\n/g, '\n   ')} */\n\n${project.source_code}`;
    const path = FileSystem.cacheDirectory + project.name.replace(/\s+/g, '_') + ext;
    await FileSystem.writeAsStringAsync(path, content, { encoding: FileSystem.EncodingType.UTF8 });
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(path, { mimeType: 'text/plain', dialogTitle: `Export: ${project.name}` });
    }
    return { error: null };
  } catch (e: any) {
    return { error: e.message };
  }
}

export async function exportHistoryCSV(records: any[]): Promise<{ error: string | null }> {
  try {
    const headers = ['compiled_at', 'language_name', 'version', 'mode', 'arch_target', 'optimization', 'exit_code', 'duration_ms', 'success'];
    const rows = records.map(r =>
      headers.map(h => JSON.stringify(String((r as any)[h] ?? ''))).join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const path = FileSystem.cacheDirectory + 'uoc_history_export.csv';
    await FileSystem.writeAsStringAsync(path, csv, { encoding: FileSystem.EncodingType.UTF8 });
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(path, { mimeType: 'text/csv', dialogTitle: 'Export Compile History' });
    }
    return { error: null };
  } catch (e: any) {
    return { error: e.message };
  }
}
