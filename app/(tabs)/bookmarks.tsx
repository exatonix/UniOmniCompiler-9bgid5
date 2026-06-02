// UOC Bookmarks Screen — Full bookmark/snippet manager
// Save · Pin · Tag · Export · Import · Backup · Restore · Delete · Share
import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, ScrollView, Pressable, TextInput,
  StyleSheet, ActivityIndicator, Switch, Modal, FlatList,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { FontSizes, Spacing, Radius, FontFamily } from '@/constants/theme';
import { useSettings } from '@/hooks/useSettings';
import { useBookmarks } from '@/hooks/useBookmarks';
import { useAlert } from '@/template';
import { exportSourceCode, exportProjectBundle, pickFileAndRead } from '@/services/exportService';
import {
  fetchMySnippets, fetchPublicSnippets, saveSnippet,
  updateSnippet, deleteSnippet, Snippet, NewSnippet,
} from '@/services/snippetsService';
import { LANGUAGES_ALL } from '@/constants/config';

type Tab = 'bookmarks' | 'snippets' | 'public';
type SortKey = 'updated' | 'created' | 'name' | 'lang';

const BOOKMARK_COLORS = [
  '#00ff88', '#61afef', '#ffb86c', '#ff5555',
  '#bd93f9', '#50fa7b', '#f1fa8c', '#ff79c6',
];

export default function BookmarksScreen() {
  const insets = useSafeAreaInsets();
  const { activeTheme, settings } = useSettings();
  const bm = useBookmarks();
  const { showAlert } = useAlert();
  const fontFamily = settings.font_family || FontFamily.mono;
  const fontSize = settings.font_size || 12;

  const [tab, setTab] = useState<Tab>('bookmarks');
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('updated');
  const [langFilter, setLangFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editItem, setEditItem] = useState<any | null>(null);
  const [previewItem, setPreviewItem] = useState<any | null>(null);

  // Snippet state
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [publicSnippets, setPublicSnippets] = useState<Snippet[]>([]);
  const [snippetsLoading, setSnippetsLoading] = useState(false);

  // Add/edit form state
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formLang, setFormLang] = useState('c');
  const [formTags, setFormTags] = useState('');
  const [formColor, setFormColor] = useState(BOOKMARK_COLORS[0]);
  const [formPublic, setFormPublic] = useState(false);
  const [formSaving, setFormSaving] = useState(false);

  useEffect(() => { if (tab === 'snippets') loadSnippets(); }, [tab]);
  useEffect(() => { if (tab === 'public') loadPublic(); }, [tab]);

  const loadSnippets = useCallback(async () => {
    setSnippetsLoading(true);
    const { data } = await fetchMySnippets();
    setSnippets(data);
    setSnippetsLoading(false);
  }, []);

  const loadPublic = useCallback(async () => {
    setSnippetsLoading(true);
    const { data } = await fetchPublicSnippets();
    setPublicSnippets(data);
    setSnippetsLoading(false);
  }, []);

  const openAddModal = useCallback((item?: any, isSnippet = false) => {
    if (item) {
      setEditItem({ ...item, isSnippet });
      setFormTitle(item.title ?? '');
      setFormDesc(item.description ?? '');
      setFormCode(item.source_code ?? '');
      setFormLang(item.language ?? 'c');
      setFormTags(item.tags?.join(', ') ?? item.tags ?? '');
      setFormColor(item.color ?? BOOKMARK_COLORS[0]);
      setFormPublic(item.is_public ?? false);
    } else {
      setEditItem(null);
      setFormTitle('');
      setFormDesc('');
      setFormCode('');
      setFormLang('c');
      setFormTags('');
      setFormColor(BOOKMARK_COLORS[0]);
      setFormPublic(false);
    }
    setShowAddModal(true);
  }, []);

  const handleSave = useCallback(async () => {
    if (!formTitle.trim()) { showAlert('Title required', 'Enter a title for this item'); return; }
    setFormSaving(true);
    try {
      if (tab === 'snippets' || editItem?.isSnippet) {
        const lang = LANGUAGES_ALL.find(l => l.id === formLang);
        const data: NewSnippet = {
          title: formTitle.trim(),
          description: formDesc,
          language: formLang,
          language_name: lang?.name ?? formLang,
          source_code: formCode,
          is_public: formPublic,
        };
        if (editItem?.id && editItem.isSnippet) {
          await updateSnippet(editItem.id, data);
          setSnippets(prev => prev.map(s => s.id === editItem.id ? { ...s, ...data } : s));
        } else {
          const { data: saved, error } = await saveSnippet(data);
          if (error) { showAlert('Save failed', error); return; }
          if (saved) setSnippets(prev => [saved, ...prev]);
        }
      } else {
        const lang = LANGUAGES_ALL.find(l => l.id === formLang);
        const tags = formTags.split(',').map(t => t.trim()).filter(Boolean);
        if (editItem?.id) {
          await bm.updateBookmark(editItem.id, {
            title: formTitle, description: formDesc, source_code: formCode,
            language: formLang, language_name: lang?.name ?? formLang,
            tags, color: formColor,
          });
        } else {
          await bm.addBookmark({
            title: formTitle, description: formDesc, source_code: formCode,
            language: formLang, language_name: lang?.name ?? formLang,
            tags, color: formColor, pinned: false,
          });
        }
      }
      setShowAddModal(false);
    } finally {
      setFormSaving(false);
    }
  }, [tab, editItem, formTitle, formDesc, formCode, formLang, formTags, formColor, formPublic, bm, showAlert]);

  const handleDelete = useCallback(async (id: string, isSnippet = false) => {
    showAlert('Delete?', 'This cannot be undone', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          if (isSnippet) {
            await deleteSnippet(id);
            setSnippets(prev => prev.filter(s => s.id !== id));
          } else {
            await bm.deleteBookmark(id);
          }
        }
      }
    ]);
  }, [bm, showAlert]);

  const handleExportAll = useCallback(async () => {
    const json = bm.exportBookmarks();
    const { error } = await exportSourceCode({ sourceCode: json, language: 'json', filename: 'uoc_bookmarks_backup.json' });
    if (error) showAlert('Export failed', error);
    else showAlert('Exported', 'Bookmarks exported successfully');
  }, [bm, showAlert]);

  const handleImport = useCallback(async () => {
    const { content, filename, error } = await pickFileAndRead();
    if (error) { showAlert('Import failed', error); return; }
    const { imported, error: importErr } = await bm.importBookmarks(content);
    if (importErr) showAlert('Import error', importErr);
    else showAlert('Imported', `${imported} new bookmarks imported from ${filename}`);
  }, [bm, showAlert]);

  const handleBackup = useCallback(async () => {
    const { error } = await bm.backupToCloud();
    if (error) showAlert('Backup failed', error);
    else showAlert('Backed up', 'All bookmarks synced to OnSpace Cloud');
  }, [bm, showAlert]);

  const handleRestore = useCallback(async () => {
    const { error } = await bm.restoreFromCloud();
    if (error) showAlert('Restore failed', error);
    else showAlert('Restored', 'Bookmarks restored from cloud');
  }, [bm, showAlert]);

  // Filtered + sorted bookmarks
  const allLangs = ['All', ...new Set(bm.bookmarks.map(b => b.language))];
  const filtered = bm.bookmarks
    .filter(b => {
      if (langFilter !== 'All' && b.language !== langFilter) return false;
      if (search) {
        const s = search.toLowerCase();
        return b.title.toLowerCase().includes(s) || b.description.toLowerCase().includes(s) || b.source_code.toLowerCase().includes(s);
      }
      return true;
    })
    .sort((a, b2) => {
      if (a.pinned !== b2.pinned) return b2.pinned ? 1 : -1;
      if (sortKey === 'name') return a.title.localeCompare(b2.title);
      if (sortKey === 'lang') return a.language.localeCompare(b2.language);
      if (sortKey === 'created') return new Date(b2.created_at).getTime() - new Date(a.created_at).getTime();
      return new Date(b2.updated_at).getTime() - new Date(a.updated_at).getTime();
    });

  const TABS: { id: Tab; label: string; icon: string; count: number }[] = [
    { id: 'bookmarks', label: 'Bookmarks', icon: 'bookmark', count: bm.bookmarks.length },
    { id: 'snippets', label: 'My Snippets', icon: 'code', count: snippets.length },
    { id: 'public', label: 'Public', icon: 'public', count: publicSnippets.length },
  ];

  const t = activeTheme;

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: t.bg }]}>

      {/* Header */}
      <View style={[styles.header, { backgroundColor: t.bgSecondary, borderBottomColor: t.border }]}>
        <MaterialIcons name="bookmark" size={18} color={t.primary} />
        <Text style={[styles.title, { color: t.text }]}>Bookmarks & Snippets</Text>
        <View style={styles.headerActions}>
          <Pressable onPress={handleImport} style={[styles.hBtn, { backgroundColor: t.bgElevated }]}>
            <MaterialIcons name="file-upload" size={14} color={t.secondary} />
          </Pressable>
          <Pressable onPress={handleExportAll} style={[styles.hBtn, { backgroundColor: t.bgElevated }]}>
            <MaterialIcons name="file-download" size={14} color={t.secondary} />
          </Pressable>
          <Pressable onPress={handleBackup} style={[styles.hBtn, { backgroundColor: t.bgElevated }]}>
            <MaterialIcons name="cloud-upload" size={14} color={t.primary} />
          </Pressable>
          <Pressable onPress={handleRestore} style={[styles.hBtn, { backgroundColor: t.bgElevated }]}>
            <MaterialIcons name="cloud-download" size={14} color={t.primary} />
          </Pressable>
          <Pressable onPress={() => openAddModal()}
            style={[styles.addBtn, { backgroundColor: t.primary }]}>
            <MaterialIcons name="add" size={16} color={t.bg} />
            <Text style={[styles.addBtnText, { color: t.bg }]}>New</Text>
          </Pressable>
        </View>
      </View>

      {/* Tab bar */}
      <View style={[styles.tabBar, { backgroundColor: t.bgSecondary, borderBottomColor: t.border }]}>
        {TABS.map(tb => (
          <Pressable key={tb.id} onPress={() => setTab(tb.id)}
            style={[styles.tabBtn, tab === tb.id && { borderBottomColor: t.primary }]}>
            <MaterialIcons name={tb.icon as any} size={13} color={tab === tb.id ? t.primary : t.textMuted} />
            <Text style={[styles.tabText, { color: tab === tb.id ? t.primary : t.textMuted }]}>{tb.label}</Text>
            {tb.count > 0 && (
              <View style={[styles.countBadge, { backgroundColor: tab === tb.id ? t.primary : t.bgElevated }]}>
                <Text style={[styles.countText, { color: tab === tb.id ? t.bg : t.textMuted }]}>{tb.count}</Text>
              </View>
            )}
          </Pressable>
        ))}
      </View>

      {/* ══ BOOKMARKS TAB ═════════════════════════════════════════════════ */}
      {tab === 'bookmarks' && (
        <View style={{ flex: 1 }}>
          {/* Search + filter toolbar */}
          <View style={[styles.searchBar, { backgroundColor: t.bgSecondary, borderBottomColor: t.border }]}>
            <View style={[styles.searchInput, { backgroundColor: t.bgInput, borderColor: t.border }]}>
              <MaterialIcons name="search" size={14} color={t.textMuted} />
              <TextInput
                style={[styles.searchText, { color: t.text, fontFamily }]}
                value={search} onChangeText={setSearch}
                placeholder="Search bookmarks..." placeholderTextColor={t.textMuted}
                autoCapitalize="none" autoCorrect={false}
              />
              {search ? <Pressable onPress={() => setSearch('')}><MaterialIcons name="close" size={13} color={t.textMuted} /></Pressable> : null}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 0, maxHeight: 32 }}>
              {(['updated', 'created', 'name', 'lang'] as SortKey[]).map(k => (
                <Pressable key={k} onPress={() => setSortKey(k)}
                  style={[styles.sortChip, { backgroundColor: sortKey === k ? t.secondary + '22' : t.bgElevated, borderColor: sortKey === k ? t.secondary : t.border }]}>
                  <Text style={[styles.sortChipText, { color: sortKey === k ? t.secondary : t.textMuted }]}>{k}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* Lang filter */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            style={[styles.langBar, { borderBottomColor: t.border, backgroundColor: t.bgSecondary }]}>
            {allLangs.map(l => (
              <Pressable key={l} onPress={() => setLangFilter(l)}
                style={[styles.langChip, { backgroundColor: langFilter === l ? t.primary + '22' : t.bgElevated, borderColor: langFilter === l ? t.primary : t.border }]}>
                <Text style={[styles.langChipText, { color: langFilter === l ? t.primary : t.textMuted }]}>{l}</Text>
              </Pressable>
            ))}
          </ScrollView>

          {bm.loading ? (
            <View style={styles.center}><ActivityIndicator color={t.primary} /></View>
          ) : filtered.length === 0 ? (
            <View style={styles.empty}>
              <MaterialIcons name="bookmark-border" size={44} color={t.textMuted} />
              <Text style={[styles.emptyTitle, { color: t.text }]}>No bookmarks yet</Text>
              <Text style={[styles.emptyDesc, { color: t.textMuted }]}>
                Save code snippets, solutions, and patterns here.{'\n'}Press + New to add your first bookmark.
              </Text>
              <Pressable onPress={() => openAddModal()} style={[styles.emptyBtn, { backgroundColor: t.primary }]}>
                <MaterialIcons name="add" size={16} color={t.bg} />
                <Text style={[styles.emptyBtnText, { color: t.bg }]}>Add Bookmark</Text>
              </Pressable>
            </View>
          ) : (
            <FlatList
              data={filtered}
              keyExtractor={item => item.id}
              contentContainerStyle={{ padding: Spacing.sm, paddingBottom: 80 }}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <BookmarkCard
                  item={item} theme={t} fontFamily={fontFamily} fontSize={fontSize}
                  onEdit={() => openAddModal(item, false)}
                  onDelete={() => handleDelete(item.id, false)}
                  onPin={() => bm.pinBookmark(item.id)}
                  onPreview={() => setPreviewItem(item)}
                  onExport={async () => {
                    await exportSourceCode({ sourceCode: item.source_code, language: item.language, filename: `${item.title.replace(/\s+/g, '_')}.${item.language}` });
                  }}
                />
              )}
            />
          )}
        </View>
      )}

      {/* ══ SNIPPETS TAB ══════════════════════════════════════════════════ */}
      {tab === 'snippets' && (
        <View style={{ flex: 1 }}>
          <View style={[styles.searchBar, { backgroundColor: t.bgSecondary, borderBottomColor: t.border }]}>
            <Pressable onPress={() => openAddModal(null, true)}
              style={[styles.addBtn, { backgroundColor: t.primary, flex: 1, justifyContent: 'center' }]}>
              <MaterialIcons name="add" size={15} color={t.bg} />
              <Text style={[styles.addBtnText, { color: t.bg }]}>New Snippet</Text>
            </Pressable>
            <Pressable onPress={loadSnippets} style={[styles.hBtn, { backgroundColor: t.bgElevated }]}>
              <MaterialIcons name="refresh" size={14} color={t.textMuted} />
            </Pressable>
          </View>
          {snippetsLoading ? (
            <View style={styles.center}><ActivityIndicator color={t.primary} /></View>
          ) : snippets.length === 0 ? (
            <View style={styles.empty}>
              <MaterialIcons name="code" size={44} color={t.textMuted} />
              <Text style={[styles.emptyTitle, { color: t.text }]}>No snippets saved</Text>
              <Text style={[styles.emptyDesc, { color: t.textMuted }]}>Save code snippets and share them with a link.</Text>
            </View>
          ) : (
            <FlatList
              data={snippets}
              keyExtractor={s => s.id}
              contentContainerStyle={{ padding: Spacing.sm, paddingBottom: 80 }}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <SnippetCard
                  item={item} theme={t} fontFamily={fontFamily}
                  onEdit={() => openAddModal(item, true)}
                  onDelete={() => handleDelete(item.id, true)}
                  onPreview={() => setPreviewItem(item)}
                  onExport={async () => {
                    await exportSourceCode({ sourceCode: item.source_code, language: item.language, filename: `${item.title.replace(/\s+/g, '_')}.${item.language}` });
                  }}
                />
              )}
            />
          )}
        </View>
      )}

      {/* ══ PUBLIC TAB ════════════════════════════════════════════════════ */}
      {tab === 'public' && (
        <View style={{ flex: 1 }}>
          <View style={[styles.searchBar, { backgroundColor: t.bgSecondary, borderBottomColor: t.border }]}>
            <Pressable onPress={loadPublic} style={[styles.addBtn, { backgroundColor: t.bgElevated, flex: 1, justifyContent: 'center' }]}>
              <MaterialIcons name="refresh" size={15} color={t.textMuted} />
              <Text style={[styles.addBtnText, { color: t.textMuted }]}>Refresh Public</Text>
            </Pressable>
          </View>
          {snippetsLoading ? (
            <View style={styles.center}><ActivityIndicator color={t.primary} /></View>
          ) : publicSnippets.length === 0 ? (
            <View style={styles.empty}>
              <MaterialIcons name="public" size={44} color={t.textMuted} />
              <Text style={[styles.emptyTitle, { color: t.text }]}>No public snippets</Text>
            </View>
          ) : (
            <FlatList
              data={publicSnippets}
              keyExtractor={s => s.id}
              contentContainerStyle={{ padding: Spacing.sm, paddingBottom: 80 }}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <SnippetCard
                  item={item} theme={t} fontFamily={fontFamily}
                  onEdit={null} onDelete={null}
                  onPreview={() => setPreviewItem(item)}
                  onExport={async () => {
                    await exportSourceCode({ sourceCode: item.source_code, language: item.language, filename: `${item.title}.${item.language}` });
                  }}
                />
              )}
            />
          )}
        </View>
      )}

      {/* ══ Add / Edit Modal ══════════════════════════════════════════════ */}
      <Modal visible={showAddModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: t.bgSecondary, borderColor: t.border }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: t.text }]}>
                {editItem ? 'Edit' : 'New'} {tab === 'snippets' ? 'Snippet' : 'Bookmark'}
              </Text>
              <Pressable onPress={() => setShowAddModal(false)}>
                <MaterialIcons name="close" size={20} color={t.textMuted} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <TextInput style={[styles.modalInput, { backgroundColor: t.bgInput, color: t.text, borderColor: t.border }]}
                value={formTitle} onChangeText={setFormTitle} placeholder="Title *" placeholderTextColor={t.textMuted} />
              <TextInput style={[styles.modalInput, { backgroundColor: t.bgInput, color: t.text, borderColor: t.border }]}
                value={formDesc} onChangeText={setFormDesc} placeholder="Description" placeholderTextColor={t.textMuted} />

              {/* Language picker */}
              <Text style={[styles.modalLabel, { color: t.textMuted }]}>Language</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 36 }}>
                {['c', 'cpp', 'python3', 'rust', 'go', 'java', 'kotlin', 'bash', 'typescript', 'haskell', 'ada'].map(l => {
                  const lang = LANGUAGES_ALL.find(x => x.id === l);
                  return (
                    <Pressable key={l} onPress={() => setFormLang(l)}
                      style={[styles.sortChip, { backgroundColor: formLang === l ? t.primary + '22' : t.bgElevated, borderColor: formLang === l ? t.primary : t.border }]}>
                      <Text style={[styles.sortChipText, { color: formLang === l ? t.primary : t.textMuted }]}>{lang?.name ?? l}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {/* Code input */}
              <Text style={[styles.modalLabel, { color: t.textMuted }]}>Source Code</Text>
              <TextInput
                style={[styles.modalCodeInput, { backgroundColor: t.bgInput, color: t.string, borderColor: t.border, fontFamily, fontSize: fontSize - 1 }]}
                value={formCode} onChangeText={setFormCode}
                placeholder="// Paste your code here" placeholderTextColor={t.textMuted}
                multiline autoCapitalize="none" autoCorrect={false} textAlignVertical="top"
              />

              {tab !== 'snippets' && (
                <>
                  <Text style={[styles.modalLabel, { color: t.textMuted }]}>Tags (comma separated)</Text>
                  <TextInput style={[styles.modalInput, { backgroundColor: t.bgInput, color: t.text, borderColor: t.border }]}
                    value={formTags} onChangeText={setFormTags} placeholder="algorithm, dp, tree" placeholderTextColor={t.textMuted} />

                  <Text style={[styles.modalLabel, { color: t.textMuted }]}>Color</Text>
                  <View style={styles.colorRow}>
                    {BOOKMARK_COLORS.map(c => (
                      <Pressable key={c} onPress={() => setFormColor(c)}
                        style={[styles.colorDot, { backgroundColor: c }, formColor === c && styles.colorDotActive]} />
                    ))}
                  </View>
                </>
              )}

              {tab === 'snippets' && (
                <View style={styles.publicRow}>
                  <Text style={[styles.modalLabel, { color: t.textMuted, marginBottom: 0 }]}>Make Public</Text>
                  <Switch value={formPublic} onValueChange={setFormPublic}
                    trackColor={{ false: t.bgElevated, true: t.primary + '66' }}
                    thumbColor={formPublic ? t.primary : t.textMuted} />
                </View>
              )}

              <Pressable onPress={handleSave} disabled={formSaving}
                style={[styles.saveBtn, { backgroundColor: t.primary, opacity: formSaving ? 0.6 : 1 }]}>
                {formSaving ? <ActivityIndicator size="small" color={t.bg} /> : <MaterialIcons name="save" size={16} color={t.bg} />}
                <Text style={[styles.saveBtnText, { color: t.bg }]}>{formSaving ? 'Saving...' : 'Save'}</Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ══ Preview Modal ══════════════════════════════════════════════════ */}
      {previewItem && (
        <Modal visible={true} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.previewBox, { backgroundColor: t.bgSecondary, borderColor: t.border }]}>
              <View style={styles.modalHeader}>
                <View style={[styles.colorDot, { backgroundColor: previewItem.color ?? t.primary }]} />
                <Text style={[styles.modalTitle, { color: t.text, flex: 1 }]}>{previewItem.title}</Text>
                <Pressable onPress={async () => {
                  await exportSourceCode({ sourceCode: previewItem.source_code, language: previewItem.language });
                  setPreviewItem(null);
                }}>
                  <MaterialIcons name="share" size={18} color={t.secondary} />
                </Pressable>
                <Pressable onPress={() => setPreviewItem(null)} style={{ marginLeft: 8 }}>
                  <MaterialIcons name="close" size={18} color={t.textMuted} />
                </Pressable>
              </View>
              <Text style={[{ fontSize: 10, color: t.textMuted, marginBottom: 8 }]}>
                {previewItem.language_name ?? previewItem.language}
                {previewItem.views != null ? ` · ${previewItem.views} views` : ''}
                {previewItem.tags?.length ? ` · ${(previewItem.tags instanceof Array ? previewItem.tags : [previewItem.tags]).join(', ')}` : ''}
              </Text>
              {previewItem.description ? (
                <Text style={[{ fontSize: FontSizes.xs, color: t.textMuted, marginBottom: 8 }]}>{previewItem.description}</Text>
              ) : null}
              <ScrollView style={[styles.previewCode, { backgroundColor: t.bgInput, borderColor: t.border }]}>
                <Text style={[{ fontFamily, fontSize: fontSize - 1, color: t.string, lineHeight: 18 }]}>{previewItem.source_code}</Text>
              </ScrollView>
              {previewItem.share_token && (
                <View style={[styles.tokenRow, { backgroundColor: t.bgElevated, borderColor: t.border }]}>
                  <MaterialIcons name="link" size={12} color={t.secondary} />
                  <Text style={[{ fontSize: 10, color: t.secondary, fontFamily, flex: 1 }]}>share/{previewItem.share_token}</Text>
                  <MaterialIcons name="content-copy" size={12} color={t.textMuted} />
                </View>
              )}
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

// ── Bookmark Card ─────────────────────────────────────────────────────────────
function BookmarkCard({ item, theme: t, fontFamily, fontSize, onEdit, onDelete, onPin, onPreview, onExport }: any) {
  return (
    <Pressable onPress={onPreview} style={[styles.card, { backgroundColor: t.bgCard ?? t.bgElevated, borderColor: item.pinned ? item.color : t.border, borderLeftWidth: 3, borderLeftColor: item.color ?? t.primary }]}>
      <View style={styles.cardHeader}>
        <View style={styles.cardLeft}>
          {item.pinned && <MaterialIcons name="push-pin" size={11} color={item.color ?? t.primary} />}
          <Text style={[styles.cardTitle, { color: t.text }]} numberOfLines={1}>{item.title}</Text>
        </View>
        <View style={styles.cardActions}>
          <Pressable onPress={onPin} style={styles.cardBtn}>
            <MaterialIcons name={item.pinned ? 'push-pin' : 'push-pin'} size={13} color={item.pinned ? item.color : t.textMuted} />
          </Pressable>
          <Pressable onPress={onExport} style={styles.cardBtn}>
            <MaterialIcons name="file-download" size={13} color={t.secondary} />
          </Pressable>
          <Pressable onPress={onEdit} style={styles.cardBtn}>
            <MaterialIcons name="edit" size={13} color={t.textMuted} />
          </Pressable>
          <Pressable onPress={onDelete} style={styles.cardBtn}>
            <MaterialIcons name="delete" size={13} color={t.error ?? '#ff5555'} />
          </Pressable>
        </View>
      </View>
      {item.description ? <Text style={[styles.cardDesc, { color: t.textMuted }]} numberOfLines={2}>{item.description}</Text> : null}
      <View style={[styles.cardCode, { backgroundColor: t.bgInput, borderColor: t.border }]}>
        <Text style={[{ fontFamily, fontSize: fontSize - 2, color: t.string, lineHeight: 15 }]} numberOfLines={4}>{item.source_code}</Text>
      </View>
      <View style={styles.cardFooter}>
        <View style={[styles.langPill, { backgroundColor: t.bgElevated, borderColor: t.border }]}>
          <Text style={[styles.langPillText, { color: t.secondary }]}>{item.language_name ?? item.language}</Text>
        </View>
        {item.tags?.length > 0 && item.tags.slice(0, 3).map((tag: string) => (
          <View key={tag} style={[styles.tagPill, { backgroundColor: (item.color ?? t.primary) + '22', borderColor: (item.color ?? t.primary) + '66' }]}>
            <Text style={[styles.tagText, { color: item.color ?? t.primary }]}>{tag}</Text>
          </View>
        ))}
        <Text style={[styles.cardDate, { color: t.textMuted }]}>{new Date(item.updated_at).toLocaleDateString()}</Text>
      </View>
    </Pressable>
  );
}

// ── Snippet Card ──────────────────────────────────────────────────────────────
function SnippetCard({ item, theme: t, fontFamily, onEdit, onDelete, onPreview, onExport }: any) {
  return (
    <Pressable onPress={onPreview} style={[styles.card, { backgroundColor: t.bgCard ?? t.bgElevated, borderColor: t.border }]}>
      <View style={styles.cardHeader}>
        <View style={styles.cardLeft}>
          {item.is_public && <MaterialIcons name="public" size={11} color={t.primary} />}
          <Text style={[styles.cardTitle, { color: t.text }]} numberOfLines={1}>{item.title}</Text>
        </View>
        <View style={styles.cardActions}>
          <Text style={[{ fontSize: 9, color: t.textMuted }]}>{item.views ?? 0} views</Text>
          <Pressable onPress={onExport} style={styles.cardBtn}>
            <MaterialIcons name="file-download" size={13} color={t.secondary} />
          </Pressable>
          {onEdit && <Pressable onPress={onEdit} style={styles.cardBtn}><MaterialIcons name="edit" size={13} color={t.textMuted} /></Pressable>}
          {onDelete && <Pressable onPress={onDelete} style={styles.cardBtn}><MaterialIcons name="delete" size={13} color={t.error ?? '#ff5555'} /></Pressable>}
        </View>
      </View>
      {item.description ? <Text style={[styles.cardDesc, { color: t.textMuted }]} numberOfLines={1}>{item.description}</Text> : null}
      <View style={[styles.cardCode, { backgroundColor: t.bgInput, borderColor: t.border }]}>
        <Text style={[{ fontFamily, fontSize: 10, color: t.string, lineHeight: 15 }]} numberOfLines={3}>{item.source_code}</Text>
      </View>
      <View style={styles.cardFooter}>
        <View style={[styles.langPill, { backgroundColor: t.bgElevated, borderColor: t.border }]}>
          <Text style={[styles.langPillText, { color: t.secondary }]}>{item.language_name ?? item.language}</Text>
        </View>
        {item.share_token && (
          <View style={[styles.tagPill, { backgroundColor: t.secondary + '22', borderColor: t.secondary + '44' }]}>
            <MaterialIcons name="link" size={8} color={t.secondary} />
            <Text style={[styles.tagText, { color: t.secondary }]}>{item.share_token}</Text>
          </View>
        )}
        <Text style={[styles.cardDate, { color: t.textMuted }]}>{new Date(item.updated_at).toLocaleDateString()}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1 },
  title: { fontSize: FontSizes.base, fontWeight: '700', flex: 1 },
  headerActions: { flexDirection: 'row', gap: 5, alignItems: 'center' },
  hBtn: { borderRadius: Radius.sm, padding: 6 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: Radius.sm, paddingHorizontal: 10, paddingVertical: 5 },
  addBtnText: { fontSize: 12, fontWeight: '700' },
  tabBar: { flexDirection: 'row', borderBottomWidth: 1 },
  tabBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 8, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabText: { fontSize: FontSizes.xs, fontWeight: '600' },
  countBadge: { borderRadius: 8, paddingHorizontal: 4, paddingVertical: 1 },
  countText: { fontSize: 8, fontWeight: '700' },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: Spacing.sm, paddingVertical: 6, borderBottomWidth: 1 },
  searchInput: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: Radius.sm, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 4 },
  searchText: { flex: 1, fontSize: FontSizes.xs },
  sortChip: { borderRadius: Radius.pill, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 3, marginRight: 5 },
  sortChipText: { fontSize: 9, fontWeight: '600' },
  langBar: { borderBottomWidth: 1, maxHeight: 35, paddingHorizontal: Spacing.sm, paddingVertical: 3 },
  langChip: { borderRadius: Radius.pill, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 3, marginRight: 5 },
  langChipText: { fontSize: 9, fontWeight: '600' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, gap: 10 },
  emptyTitle: { fontSize: FontSizes.base, fontWeight: '700' },
  emptyDesc: { fontSize: FontSizes.xs, textAlign: 'center', lineHeight: 18 },
  emptyBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: Radius.md, paddingHorizontal: 20, paddingVertical: 10 },
  emptyBtnText: { fontSize: FontSizes.sm, fontWeight: '700' },
  card: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.sm, marginBottom: Spacing.sm, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1 },
  cardTitle: { fontSize: FontSizes.sm, fontWeight: '700', flex: 1 },
  cardActions: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  cardBtn: { padding: 4 },
  cardDesc: { fontSize: 10, marginBottom: 5, lineHeight: 15 },
  cardCode: { borderRadius: Radius.sm, borderWidth: 1, padding: 6, marginBottom: 6, maxHeight: 80 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 4 },
  langPill: { borderRadius: Radius.pill, borderWidth: 1, paddingHorizontal: 6, paddingVertical: 1 },
  langPillText: { fontSize: 9, fontWeight: '600' },
  tagPill: { flexDirection: 'row', alignItems: 'center', gap: 2, borderRadius: Radius.pill, borderWidth: 1, paddingHorizontal: 5, paddingVertical: 1 },
  tagText: { fontSize: 9, fontWeight: '600' },
  cardDate: { fontSize: 9, marginLeft: 'auto' },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalBox: { borderTopLeftRadius: Radius.lg, borderTopRightRadius: Radius.lg, borderTopWidth: 1, borderLeftWidth: 1, borderRightWidth: 1, padding: Spacing.md, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: Spacing.md },
  modalTitle: { fontSize: FontSizes.base, fontWeight: '700' },
  modalLabel: { fontSize: 10, fontWeight: '600', marginBottom: 4, marginTop: 8 },
  modalInput: { borderRadius: Radius.sm, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 7, fontSize: FontSizes.sm, marginBottom: 4 },
  modalCodeInput: { borderRadius: Radius.sm, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 7, height: 150, marginBottom: 4 },
  colorRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  colorDot: { width: 22, height: 22, borderRadius: 11 },
  colorDotActive: { borderWidth: 3, borderColor: '#fff' },
  publicRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 8 },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: Radius.md, paddingVertical: 12, marginTop: 8 },
  saveBtnText: { fontSize: FontSizes.sm, fontWeight: '700' },
  previewBox: { borderTopLeftRadius: Radius.lg, borderTopRightRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, maxHeight: '80%' },
  previewCode: { borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm, maxHeight: 300 },
  tokenRow: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.xs, marginTop: 8 },
});
