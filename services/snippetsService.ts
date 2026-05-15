// Powered by OnSpace.AI
// Snippets Service — code sharing via OnSpace Cloud
import { getSupabaseClient } from '@/template';
import { getDeviceId } from './settingsService';

export interface Snippet {
  id: string;
  device_id: string;
  title: string;
  language: string;
  language_name: string;
  source_code: string;
  description: string;
  is_public: boolean;
  share_token: string;
  views: number;
  created_at: string;
  updated_at: string;
}

export type NewSnippet = Omit<Snippet, 'id' | 'device_id' | 'share_token' | 'views' | 'created_at' | 'updated_at'>;

export async function fetchMySnippets(): Promise<{ data: Snippet[]; error: string | null }> {
  try {
    const supabase = getSupabaseClient();
    const device_id = await getDeviceId();
    const { data, error } = await supabase
      .from('snippets')
      .select('*')
      .eq('device_id', device_id)
      .order('updated_at', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as Snippet[]) || [], error: null };
  } catch (e: any) { return { data: [], error: e.message }; }
}

export async function fetchPublicSnippets(): Promise<{ data: Snippet[]; error: string | null }> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('snippets')
      .select('*')
      .eq('is_public', true)
      .order('views', { ascending: false })
      .limit(50);
    if (error) return { data: [], error: error.message };
    return { data: (data as Snippet[]) || [], error: null };
  } catch (e: any) { return { data: [], error: e.message }; }
}

export async function fetchSnippetByToken(token: string): Promise<{ data: Snippet | null; error: string | null }> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('snippets')
      .select('*')
      .eq('share_token', token)
      .single();
    if (error) return { data: null, error: error.message };
    // Increment views
    if (data) {
      await supabase.from('snippets').update({ views: (data.views || 0) + 1 }).eq('id', data.id);
    }
    return { data: data as Snippet, error: null };
  } catch (e: any) { return { data: null, error: e.message }; }
}

export async function saveSnippet(snippet: NewSnippet): Promise<{ data: Snippet | null; error: string | null }> {
  try {
    const supabase = getSupabaseClient();
    const device_id = await getDeviceId();
    const { data, error } = await supabase
      .from('snippets')
      .insert({ ...snippet, device_id })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: data as Snippet, error: null };
  } catch (e: any) { return { data: null, error: e.message }; }
}

export async function updateSnippet(id: string, updates: Partial<NewSnippet>): Promise<{ error: string | null }> {
  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('snippets')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) return { error: error.message };
    return { error: null };
  } catch (e: any) { return { error: e.message }; }
}

export async function deleteSnippet(id: string): Promise<{ error: string | null }> {
  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('snippets').delete().eq('id', id);
    if (error) return { error: error.message };
    return { error: null };
  } catch (e: any) { return { error: e.message }; }
}

export async function fetchInstalledLanguages(deviceId: string): Promise<{ data: Record<string, string>; error: string | null }> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('language_installs')
      .select('*')
      .eq('device_id', deviceId);
    if (error) return { data: {}, error: error.message };
    const map: Record<string, string> = {};
    for (const row of (data || [])) map[row.language_id] = row.installed_version;
    return { data: map, error: null };
  } catch (e: any) { return { data: {}, error: e.message }; }
}

export async function installLanguage(deviceId: string, languageId: string, version: string): Promise<{ error: string | null }> {
  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('language_installs')
      .upsert({ device_id: deviceId, language_id: languageId, installed_version: version, install_path: `/opt/uoc/${languageId}/${version}` });
    if (error) return { error: error.message };
    return { error: null };
  } catch (e: any) { return { error: e.message }; }
}

export async function uninstallLanguage(deviceId: string, languageId: string): Promise<{ error: string | null }> {
  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('language_installs')
      .delete()
      .eq('device_id', deviceId)
      .eq('language_id', languageId);
    if (error) return { error: error.message };
    return { error: null };
  } catch (e: any) { return { error: e.message }; }
}
