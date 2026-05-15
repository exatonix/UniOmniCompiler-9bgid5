// Powered by OnSpace.AI
// Code Snippets Panel — save, share, import, browse public snippets
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, Pressable, TextInput, StyleSheet,
  ActivityIndicator, Switch, Modal
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { FontSizes, Spacing, Radius, FontFamily } from '@/constants/theme';
import {
  Snippet, fetchMySnippets, fetchPublicSnippets, saveSnippet,
  deleteSnippet, updateSnippet, fetchSnippetByToken,
} from '@/services/snippetsService';

interface Props {
  theme: any;
  sourceCode: string;
  language: string;
  languageName: string;
  onLoadSnippet?: (code: string, lang: string) => void;
}

type SnippetView = 'mine' | 'public' | 'import';

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function SnippetsPanel({ theme, sourceCode, language, languageName, onLoadSnippet }: Props) {
  const [view, setView] = useState<SnippetView>('mine');
  const [mySnippets, setMySnippets] = useState<Snippet[]>([]);
  const [publicSnippets, setPublicSnippets] = useState<Snippet[]>([]);
  const [loading, setLoading] = useState(false);
  const [saveModal, setSaveModal] = useState(false);
  const [saveTitle, setSaveTitle] = useState('');
  const [saveDesc, setSaveDesc] = useState('');
  const [savePublic, setSavePublic] = useState(false);
  const [saving, setSaving] = useState(false);
  const [importToken, setImportToken] = useState('');
  const [importLoading, setImportLoading] = useState(false);
  const [importResult, setImportResult] = useState<Snippet | null>(null);
  const [importError, setImportError] = useState('');
  const [selected, setSelected] = useState<Snippet | null>(null);

  const loadMine = useCallback(async () => {
    setLoading(true);
    const { data } = await fetchMySnippets();
    setMySnippets(data);
    setLoading(false);
  }, []);

  const loadPublic = useCallback(async () => {
    setLoading(true);
    const { data } = await fetchPublicSnippets();
    setPublicSnippets(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (view === 'mine') loadMine();
    else if (view === 'public') loadPublic();
  }, [view]);

  const handleSave = async () => {
    if (!saveTitle.trim()) return;
    setSaving(true);
    const { data, error } = await saveSnippet({
      title: saveTitle.trim(),
      language,
      language_name: languageName,
      source_code: sourceCode,
      description: saveDesc.trim(),
      is_public: savePublic,
    });
    setSaving(false);
    if (!error && data) {
      setMySnippets(prev => [data, ...prev]);
      setSaveModal(false);
      setSaveTitle('');
      setSaveDesc('');
      setSavePublic(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteSnippet(id);
    setMySnippets(prev => prev.filter(s => s.id !== id));
  };

  const handleImport = async () => {
    if (!importToken.trim()) return;
    setImportLoading(true);
    setImportError('');
    setImportResult(null);
    const { data, error } = await fetchSnippetByToken(importToken.trim());
    setImportLoading(false);
    if (error || !data) setImportError('Snippet not found. Check the token.');
    else setImportResult(data);
  };

  const handleTogglePublic = async (snippet: Snippet) => {
    const newPublic = !snippet.is_public;
    await updateSnippet(snippet.id, { is_public: newPublic });
    setMySnippets(prev => prev.map(s => s.id === snippet.id ? { ...s, is_public: newPublic } : s));
  };

  const TABS = [
    { id: 'mine' as SnippetView, label: 'My Snippets', icon: 'folder' },
    { id: 'public' as SnippetView, label: 'Public', icon: 'public' },
    { id: 'import' as SnippetView, label: 'Import', icon: 'file-download' },
  ];

  const renderSnippetCard = (s: Snippet, showDelete: boolean) => (
    <Pressable key={s.id} onPress={() => setSelected(s)}
      style={[styles.snippetCard, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <View style={styles.snippetTop}>
        <View style={styles.snippetMeta}>
          <Text style={[styles.snippetTitle, { color: theme.text }]}>{s.title}</Text>
          <View style={styles.snippetTags}>
            <View style={[styles.langTag, { backgroundColor: theme.primary + '22' }]}>
              <Text style={[styles.langTagText, { color: theme.primary }]}>{s.language_name}</Text>
            </View>
            {s.is_public && (
              <View style={[styles.publicTag, { backgroundColor: theme.secondary + '22' }]}>
                <MaterialIcons name="public" size={10} color={theme.secondary} />
                <Text style={[styles.publicTagText, { color: theme.secondary }]}>Public</Text>
              </View>
            )}
          </View>
        </View>
        <View style={styles.snippetActions}>
          {s.views > 0 && (
            <View style={styles.viewsRow}>
              <MaterialIcons name="visibility" size={10} color={theme.textMuted} />
              <Text style={[styles.viewsText, { color: theme.textMuted }]}>{s.views}</Text>
            </View>
          )}
          {showDelete && (
            <Pressable onPress={() => handleDelete(s.id)} hitSlop={8}>
              <MaterialIcons name="delete" size={16} color={theme.error || '#ff5555'} />
            </Pressable>
          )}
        </View>
      </View>
      {s.description.length > 0 && (
        <Text style={[styles.snippetDesc, { color: theme.textMuted }]} numberOfLines={1}>{s.description}</Text>
      )}
      <View style={styles.snippetBottom}>
        <Text style={[styles.snippetToken, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
          #{s.share_token}
        </Text>
        <Text style={[styles.snippetTime, { color: theme.textMuted }]}>{timeAgo(s.updated_at)}</Text>
        {showDelete && (
          <Switch value={s.is_public} onValueChange={() => handleTogglePublic(s)}
            trackColor={{ false: theme.bgElevated, true: theme.secondary + '66' }}
            thumbColor={s.is_public ? theme.secondary : theme.textMuted}
            style={{ transform: [{ scaleX: 0.7 }, { scaleY: 0.7 }] }} />
        )}
      </View>
    </Pressable>
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <View style={[styles.header, { backgroundColor: theme.bgElevated, borderBottomColor: theme.border }]}>
        <MaterialIcons name="bookmark" size={16} color={theme.secondary} />
        <Text style={[styles.title, { color: theme.text }]}>Code Snippets</Text>
        <Pressable onPress={() => setSaveModal(true)}
          style={[styles.saveBtn, { backgroundColor: theme.secondary + '22', borderColor: theme.secondary }]}>
          <MaterialIcons name="add" size={14} color={theme.secondary} />
          <Text style={[styles.saveBtnText, { color: theme.secondary }]}>Save Current</Text>
        </Pressable>
      </View>

      {/* Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={[styles.tabBar, { borderBottomColor: theme.border }]}>
        {TABS.map(t => (
          <Pressable key={t.id} onPress={() => setView(t.id)}
            style={[styles.tabBtn, view === t.id && { borderBottomColor: theme.secondary }]}>
            <MaterialIcons name={t.icon as any} size={13} color={view === t.id ? theme.secondary : theme.textMuted} />
            <Text style={[styles.tabText, { color: view === t.id ? theme.secondary : theme.textMuted }]}>{t.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Content */}
      <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false} nestedScrollEnabled>
        {loading && <ActivityIndicator color={theme.secondary} style={{ marginTop: 24 }} />}

        {!loading && view === 'mine' && (
          mySnippets.length === 0
            ? <View style={styles.empty}>
                <MaterialIcons name="bookmark-border" size={32} color={theme.textMuted} />
                <Text style={[styles.emptyText, { color: theme.textMuted }]}>No saved snippets. Save the current code using the button above.</Text>
              </View>
            : mySnippets.map(s => renderSnippetCard(s, true))
        )}

        {!loading && view === 'public' && (
          publicSnippets.length === 0
            ? <View style={styles.empty}>
                <MaterialIcons name="public" size={32} color={theme.textMuted} />
                <Text style={[styles.emptyText, { color: theme.textMuted }]}>No public snippets yet. Save a snippet and toggle it public to share it.</Text>
              </View>
            : publicSnippets.map(s => renderSnippetCard(s, false))
        )}

        {view === 'import' && (
          <View style={styles.importBox}>
            <Text style={[styles.importLabel, { color: theme.textMuted }]}>Enter share token (e.g. a3f9d12b)</Text>
            <View style={styles.importRow}>
              <TextInput
                value={importToken}
                onChangeText={setImportToken}
                placeholder="Share token..."
                placeholderTextColor={theme.textMuted}
                style={[styles.importInput, { color: theme.text, backgroundColor: theme.bgElevated, borderColor: theme.border, fontFamily: FontFamily.mono }]}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <Pressable onPress={handleImport} disabled={importLoading}
                style={[styles.importBtn, { backgroundColor: theme.secondary }]}>
                {importLoading
                  ? <ActivityIndicator size="small" color={theme.bg} />
                  : <MaterialIcons name="search" size={18} color={theme.bg} />}
              </Pressable>
            </View>
            {importError.length > 0 && (
              <Text style={[styles.importError, { color: theme.error || '#ff5555' }]}>{importError}</Text>
            )}
            {importResult && (
              <View style={[styles.importResult, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
                <Text style={[styles.importResultTitle, { color: theme.text }]}>{importResult.title}</Text>
                <Text style={[styles.importResultMeta, { color: theme.textMuted }]}>
                  {importResult.language_name} · {importResult.views} views
                </Text>
                <Text style={[styles.importResultCode, { color: theme.string, fontFamily: FontFamily.mono }]} numberOfLines={4}>
                  {importResult.source_code}
                </Text>
                {onLoadSnippet && (
                  <Pressable onPress={() => onLoadSnippet(importResult.source_code, importResult.language)}
                    style={[styles.loadBtn, { backgroundColor: theme.secondary }]}>
                    <MaterialIcons name="code" size={16} color={theme.bg} />
                    <Text style={[styles.loadBtnText, { color: theme.bg }]}>Load into Editor</Text>
                  </Pressable>
                )}
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Snippet detail modal */}
      <Modal visible={!!selected} animationType="slide" transparent onRequestClose={() => setSelected(null)}>
        {selected && (
          <View style={[styles.modalOverlay]}>
            <View style={[styles.modalBox, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: theme.text }]}>{selected.title}</Text>
                <Pressable onPress={() => setSelected(null)}>
                  <MaterialIcons name="close" size={20} color={theme.textMuted} />
                </Pressable>
              </View>
              <Text style={[styles.modalMeta, { color: theme.textMuted }]}>
                {selected.language_name} · #{selected.share_token} · {timeAgo(selected.updated_at)}
              </Text>
              <ScrollView style={styles.modalCode}>
                <Text style={[styles.modalCodeText, { color: theme.string, fontFamily: FontFamily.mono }]}>
                  {selected.source_code}
                </Text>
              </ScrollView>
              {onLoadSnippet && (
                <Pressable onPress={() => { onLoadSnippet(selected.source_code, selected.language); setSelected(null); }}
                  style={[styles.loadBtn, { backgroundColor: theme.secondary, margin: Spacing.md }]}>
                  <MaterialIcons name="code" size={16} color={theme.bg} />
                  <Text style={[styles.loadBtnText, { color: theme.bg }]}>Load into Editor</Text>
                </Pressable>
              )}
            </View>
          </View>
        )}
      </Modal>

      {/* Save modal */}
      <Modal visible={saveModal} animationType="fade" transparent onRequestClose={() => setSaveModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Save Snippet</Text>
              <Pressable onPress={() => setSaveModal(false)}>
                <MaterialIcons name="close" size={20} color={theme.textMuted} />
              </Pressable>
            </View>
            <TextInput value={saveTitle} onChangeText={setSaveTitle}
              placeholder="Title..."
              placeholderTextColor={theme.textMuted}
              style={[styles.modalInput, { color: theme.text, backgroundColor: theme.bgElevated, borderColor: theme.border }]}
              autoCapitalize="none" />
            <TextInput value={saveDesc} onChangeText={setSaveDesc}
              placeholder="Description (optional)..."
              placeholderTextColor={theme.textMuted}
              style={[styles.modalInput, { color: theme.text, backgroundColor: theme.bgElevated, borderColor: theme.border }]}
              autoCapitalize="none" />
            <View style={styles.switchRow}>
              <Text style={[styles.switchLabel, { color: theme.text }]}>Make public (shareable)</Text>
              <Switch value={savePublic} onValueChange={setSavePublic}
                trackColor={{ false: theme.bgElevated, true: theme.secondary + '66' }}
                thumbColor={savePublic ? theme.secondary : theme.textMuted} />
            </View>
            <Pressable onPress={handleSave} disabled={saving || !saveTitle.trim()}
              style={[styles.loadBtn, { backgroundColor: theme.secondary, opacity: saveTitle.trim() ? 1 : 0.5 }]}>
              {saving ? <ActivityIndicator size="small" color={theme.bg} /> : <MaterialIcons name="save" size={16} color={theme.bg} />}
              <Text style={[styles.loadBtnText, { color: theme.bg }]}>{saving ? 'Saving...' : 'Save Snippet'}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { borderRadius: Radius.md, borderWidth: 1, overflow: 'hidden' },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1,
  },
  title: { flex: 1, fontSize: FontSizes.sm, fontWeight: '700' },
  saveBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: Radius.pill, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 3,
  },
  saveBtnText: { fontSize: 10, fontWeight: '700' },
  tabBar: { borderBottomWidth: 1, maxHeight: 40 },
  tabBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.md, paddingVertical: 8,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabText: { fontSize: FontSizes.xs, fontWeight: '600' },
  list: { maxHeight: 360 },
  listContent: { padding: Spacing.sm, gap: Spacing.sm, paddingBottom: Spacing.md },
  empty: { alignItems: 'center', padding: Spacing.xl, gap: 8 },
  emptyText: { fontSize: FontSizes.xs, textAlign: 'center', lineHeight: 18 },
  snippetCard: {
    borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm, gap: 4,
  },
  snippetTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  snippetMeta: { flex: 1 },
  snippetTitle: { fontSize: FontSizes.sm, fontWeight: '700' },
  snippetTags: { flexDirection: 'row', gap: 4, marginTop: 2 },
  langTag: { borderRadius: Radius.pill, paddingHorizontal: 6, paddingVertical: 2 },
  langTagText: { fontSize: 9, fontWeight: '700' },
  publicTag: { flexDirection: 'row', alignItems: 'center', gap: 2, borderRadius: Radius.pill, paddingHorizontal: 6, paddingVertical: 2 },
  publicTagText: { fontSize: 9, fontWeight: '700' },
  snippetActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  viewsRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  viewsText: { fontSize: 10 },
  snippetDesc: { fontSize: 10 },
  snippetBottom: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  snippetToken: { flex: 1, fontSize: 10 },
  snippetTime: { fontSize: 10 },
  importBox: { padding: Spacing.sm, gap: Spacing.sm },
  importLabel: { fontSize: FontSizes.xs },
  importRow: { flexDirection: 'row', gap: 8 },
  importInput: {
    flex: 1, borderRadius: Radius.sm, borderWidth: 1,
    paddingHorizontal: Spacing.sm, paddingVertical: 8, fontSize: FontSizes.sm,
  },
  importBtn: {
    width: 40, height: 40, borderRadius: Radius.sm,
    alignItems: 'center', justifyContent: 'center',
  },
  importError: { fontSize: FontSizes.xs },
  importResult: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.sm, gap: 6 },
  importResultTitle: { fontSize: FontSizes.sm, fontWeight: '700' },
  importResultMeta: { fontSize: 10 },
  importResultCode: { fontSize: 10, lineHeight: 15 },
  loadBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, borderRadius: Radius.md, paddingVertical: Spacing.sm, marginTop: 4,
  },
  loadBtnText: { fontSize: FontSizes.sm, fontWeight: '700' },
  modalOverlay: {
    flex: 1, backgroundColor: '#00000088',
    justifyContent: 'flex-end',
  },
  modalBox: {
    borderTopLeftRadius: 16, borderTopRightRadius: 16,
    borderWidth: 1, borderBottomWidth: 0, maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  modalTitle: { fontSize: FontSizes.base, fontWeight: '700', flex: 1 },
  modalMeta: { fontSize: FontSizes.xs, paddingHorizontal: Spacing.md, paddingVertical: 4 },
  modalCode: { maxHeight: 240, marginHorizontal: Spacing.md },
  modalCodeText: { fontSize: 11, lineHeight: 16 },
  modalInput: {
    borderRadius: Radius.sm, borderWidth: 1, fontSize: FontSizes.sm,
    paddingHorizontal: Spacing.sm, paddingVertical: 8,
    marginHorizontal: Spacing.md, marginBottom: 8,
  },
  switchRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingVertical: 8,
  },
  switchLabel: { fontSize: FontSizes.sm },
});
