// UOC File Browser — Real Android SAF + Virtual Linux Filesystem
// Integrates with: expo-document-picker, expo-file-system, expo-sharing
// Provides: real device file browsing + virtual /opt/uoc/ FS tree
import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, ScrollView, Pressable, TextInput,
  StyleSheet, ActivityIndicator, Modal, FlatList,
  Platform,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { FontSizes, Spacing, Radius, FontFamily } from '@/constants/theme';
import * as FileSystem from 'expo-file-system';
import { useAlert } from '@/template';
import { exportSourceCode } from '@/services/exportService';

export interface FSNode {
  name: string;
  path: string;
  isDir: boolean;
  size?: number;
  modified?: string;
  mimeType?: string;
  children?: FSNode[];
  virtual?: boolean;
  icon?: string;
}

interface FileBrowserProps {
  theme: any;
  onOpenInEditor?: (content: string, filename: string, lang: string) => void;
  onClose?: () => void;
}

// ── Virtual /opt/uoc filesystem tree ─────────────────────────────────────────
const VIRTUAL_FS: FSNode = {
  name: '/opt/uoc', path: '/opt/uoc', isDir: true, virtual: true,
  icon: 'folder-special',
  children: [
    { name: 'c', path: '/opt/uoc/c', isDir: true, virtual: true, icon: 'folder', children: [
      { name: 'C17', path: '/opt/uoc/c/c17', isDir: true, virtual: true, icon: 'folder', children: [
        { name: 'gcc', path: '/opt/uoc/c/c17/gcc', isDir: false, virtual: true, icon: 'terminal', size: 1248304, mimeType: 'application/x-executable' },
        { name: 'gcc-13.2.0', path: '/opt/uoc/c/c17/gcc-13.2.0', isDir: false, virtual: true, icon: 'terminal', size: 1248304 },
        { name: 'tcc', path: '/opt/uoc/c/c17/tcc', isDir: false, virtual: true, icon: 'terminal', size: 421888 },
      ]},
    ]},
    { name: 'cpp', path: '/opt/uoc/cpp', isDir: true, virtual: true, icon: 'folder', children: [
      { name: 'C++17', path: '/opt/uoc/cpp/c++17', isDir: true, virtual: true, icon: 'folder', children: [
        { name: 'g++', path: '/opt/uoc/cpp/c++17/g++', isDir: false, virtual: true, icon: 'terminal', size: 1318400 },
        { name: 'clang++', path: '/opt/uoc/cpp/c++17/clang++', isDir: false, virtual: true, icon: 'terminal', size: 3840000 },
      ]},
    ]},
    { name: 'rust', path: '/opt/uoc/rust', isDir: true, virtual: true, icon: 'folder', children: [
      { name: 'stable', path: '/opt/uoc/rust/stable', isDir: true, virtual: true, icon: 'folder', children: [
        { name: 'rustc', path: '/opt/uoc/rust/stable/rustc', isDir: false, virtual: true, icon: 'terminal', size: 18432000 },
        { name: 'cargo', path: '/opt/uoc/rust/stable/cargo', isDir: false, virtual: true, icon: 'terminal', size: 7372800 },
      ]},
    ]},
    { name: 'python', path: '/opt/uoc/python', isDir: true, virtual: true, icon: 'folder', children: [
      { name: '3.11', path: '/opt/uoc/python/3.11', isDir: true, virtual: true, icon: 'folder', children: [
        { name: 'python3', path: '/opt/uoc/python/3.11/python3', isDir: false, virtual: true, icon: 'terminal', size: 4096000 },
        { name: 'pip3', path: '/opt/uoc/python/3.11/pip3', isDir: false, virtual: true, icon: 'terminal', size: 40960 },
      ]},
    ]},
    { name: 'tools', path: '/opt/uoc/tools', isDir: true, virtual: true, icon: 'build', children: [
      { name: 'gdb', path: '/opt/uoc/tools/gdb', isDir: false, virtual: true, icon: 'bug-report', size: 8192000, mimeType: 'application/x-executable' },
      { name: 'lldb', path: '/opt/uoc/tools/lldb', isDir: false, virtual: true, icon: 'bug-report', size: 11264000 },
      { name: 'valgrind', path: '/opt/uoc/tools/valgrind', isDir: false, virtual: true, icon: 'memory', size: 2621440 },
      { name: 'qemu-x86_64-static', path: '/opt/uoc/tools/qemu-x86_64-static', isDir: false, virtual: true, icon: 'computer', size: 7340032 },
      { name: 'qemu-aarch64-static', path: '/opt/uoc/tools/qemu-aarch64-static', isDir: false, virtual: true, icon: 'computer', size: 7499776 },
      { name: 'radare2', path: '/opt/uoc/tools/radare2', isDir: false, virtual: true, icon: 'search', size: 4718592 },
    ]},
    { name: 'projects', path: '/opt/uoc/projects', isDir: true, virtual: true, icon: 'folder-open', children: [
      { name: 'current', path: '/opt/uoc/projects/current', isDir: true, virtual: true, icon: 'folder-open', children: [
        { name: 'main.c', path: '/opt/uoc/projects/current/main.c', isDir: false, virtual: true, icon: 'code', size: 512, mimeType: 'text/x-c' },
        { name: 'Makefile', path: '/opt/uoc/projects/current/Makefile', isDir: false, virtual: true, icon: 'build', size: 256 },
        { name: 'README.md', path: '/opt/uoc/projects/current/README.md', isDir: false, virtual: true, icon: 'menu-book', size: 1024 },
      ]},
    ]},
  ],
};

// Android/Linux real directory roots
const DEVICE_ROOTS: FSNode[] = [
  { name: 'App Documents', path: FileSystem.documentDirectory ?? 'file:///data/user/0/app/files/', isDir: true, virtual: false, icon: 'folder' },
  { name: 'App Cache', path: FileSystem.cacheDirectory ?? 'file:///data/user/0/app/cache/', isDir: true, virtual: false, icon: 'cached' },
];

function _langFromExt(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  const m: Record<string, string> = { c: 'c', cpp: 'cpp', cc: 'cpp', cxx: 'cpp', h: 'c', rs: 'rust', go: 'go', py: 'python3', js: 'javascript', ts: 'typescript', java: 'java', kt: 'kotlin', hs: 'haskell', adb: 'ada', rb: 'ruby', sh: 'bash', lua: 'lua', r: 'r', php: 'php', cs: 'csharp', swift: 'swift', ml: 'ocaml', pl: 'perl' };
  return m[ext] ?? 'text';
}

function _sizeStr(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
}

function _iconForNode(node: FSNode): string {
  if (node.icon) return node.icon;
  if (node.isDir) return 'folder';
  const ext = node.name.split('.').pop()?.toLowerCase() ?? '';
  const m: Record<string, string> = { c: 'code', cpp: 'code', h: 'code', rs: 'code', go: 'code', py: 'code', js: 'code', ts: 'code', java: 'code', kt: 'code', hs: 'code', adb: 'code', sh: 'terminal', md: 'menu-book', txt: 'description', json: 'data-object', xml: 'code', yaml: 'settings', toml: 'settings', makefile: 'build', cmake: 'build', lock: 'lock', gitignore: 'visibility-off' };
  return m[ext] ?? 'insert-drive-file';
}

export function FileBrowserPanel({ theme: t, onOpenInEditor, onClose }: FileBrowserProps) {
  const { showAlert } = useAlert();
  const [currentNode, setCurrentNode] = useState<FSNode | null>(null);
  const [breadcrumb, setBreadcrumb] = useState<FSNode[]>([]);
  const [realItems, setRealItems] = useState<FSNode[]>([]);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'virtual' | 'device'>('virtual');
  const [search, setSearch] = useState('');
  const [previewContent, setPreviewContent] = useState<{ name: string; content: string; lang: string } | null>(null);

  const rootNodes: FSNode[] = mode === 'virtual'
    ? [VIRTUAL_FS]
    : DEVICE_ROOTS;

  const displayNodes: FSNode[] = currentNode
    ? (currentNode.virtual ? (currentNode.children ?? []) : realItems)
    : rootNodes;

  const filtered = search
    ? displayNodes.filter(n => n.name.toLowerCase().includes(search.toLowerCase()))
    : displayNodes;

  const navigateTo = useCallback(async (node: FSNode) => {
    if (!node.isDir) {
      // Open file
      if (node.virtual) {
        // Virtual files: generate demo content
        const content = _virtualFileContent(node.path, node.name);
        setPreviewContent({ name: node.name, content, lang: _langFromExt(node.name) });
      } else {
        // Real file: read it
        setLoading(true);
        try {
          const content = await FileSystem.readAsStringAsync(node.path, { encoding: FileSystem.EncodingType.UTF8 });
          setPreviewContent({ name: node.name, content, lang: _langFromExt(node.name) });
        } catch (e: any) {
          showAlert('Cannot read file', e.message);
        } finally {
          setLoading(false);
        }
      }
      return;
    }

    if (!node.virtual) {
      // Read real directory
      setLoading(true);
      try {
        const info = await FileSystem.readDirectoryAsync(node.path);
        const items: FSNode[] = await Promise.all(info.map(async name => {
          const childPath = node.path.endsWith('/') ? node.path + name : node.path + '/' + name;
          try {
            const stat = await FileSystem.getInfoAsync(childPath);
            return {
              name,
              path: childPath,
              isDir: stat.isDirectory ?? false,
              size: (stat as any).size,
              modified: (stat as any).modificationTime ? new Date((stat as any).modificationTime * 1000).toISOString() : undefined,
              virtual: false,
            } as FSNode;
          } catch {
            return { name, path: childPath, isDir: false, virtual: false } as FSNode;
          }
        }));
        setRealItems(items.sort((a, b) => (b.isDir ? 1 : 0) - (a.isDir ? 1 : 0) || a.name.localeCompare(b.name)));
      } catch (e: any) {
        showAlert('Cannot open directory', e.message);
        setLoading(false);
        return;
      } finally {
        setLoading(false);
      }
    }

    setBreadcrumb(prev => [...prev, node]);
    setCurrentNode(node);
    setSearch('');
  }, [showAlert]);

  const goBack = useCallback(() => {
    if (breadcrumb.length === 0) return;
    const prev = breadcrumb.slice(0, -1);
    setBreadcrumb(prev);
    setCurrentNode(prev.length > 0 ? prev[prev.length - 1] : null);
    setRealItems([]);
    setSearch('');
  }, [breadcrumb]);

  const goHome = useCallback(() => {
    setBreadcrumb([]);
    setCurrentNode(null);
    setRealItems([]);
    setSearch('');
  }, []);

  const handleSAFPick = useCallback(async () => {
    try {
      const DocumentPicker = require('expo-document-picker');
      const result = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      const content = await FileSystem.readAsStringAsync(asset.uri, { encoding: FileSystem.EncodingType.UTF8 });
      setPreviewContent({ name: asset.name ?? 'file', content, lang: _langFromExt(asset.name ?? '') });
    } catch (e: any) {
      showAlert('File picker failed', e.message);
    }
  }, [showAlert]);

  return (
    <View style={{ flex: 1 }}>
      {/* Toolbar */}
      <View style={[styles.toolbar, { backgroundColor: t.bgSecondary, borderBottomColor: t.border }]}>
        {/* Mode toggle */}
        <Pressable onPress={() => { setMode('virtual'); goHome(); }}
          style={[styles.modeBtn, { backgroundColor: mode === 'virtual' ? t.primary + '22' : t.bgElevated, borderColor: mode === 'virtual' ? t.primary : t.border }]}>
          <MaterialIcons name="folder-special" size={12} color={mode === 'virtual' ? t.primary : t.textMuted} />
          <Text style={[styles.modeBtnText, { color: mode === 'virtual' ? t.primary : t.textMuted }]}>/opt/uoc</Text>
        </Pressable>
        <Pressable onPress={() => { setMode('device'); goHome(); }}
          style={[styles.modeBtn, { backgroundColor: mode === 'device' ? t.secondary + '22' : t.bgElevated, borderColor: mode === 'device' ? t.secondary : t.border }]}>
          <MaterialIcons name="phone-android" size={12} color={mode === 'device' ? t.secondary : t.textMuted} />
          <Text style={[styles.modeBtnText, { color: mode === 'device' ? t.secondary : t.textMuted }]}>Device</Text>
        </Pressable>
        <Pressable onPress={handleSAFPick}
          style={[styles.modeBtn, { backgroundColor: t.bgElevated, borderColor: t.border }]}>
          <MaterialIcons name="file-open" size={12} color={t.textMuted} />
          <Text style={[styles.modeBtnText, { color: t.textMuted }]}>SAF</Text>
        </Pressable>
      </View>

      {/* Breadcrumb */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={[styles.breadcrumb, { backgroundColor: t.bgSecondary, borderBottomColor: t.border }]}>
        <Pressable onPress={goHome} style={styles.breadcrumbItem}>
          <MaterialIcons name="home" size={11} color={t.textMuted} />
          <Text style={[styles.breadcrumbText, { color: t.textMuted }]}>root</Text>
        </Pressable>
        {breadcrumb.map((node, i) => (
          <React.Fragment key={node.path}>
            <Text style={[{ color: t.border, fontSize: 10 }]}>/</Text>
            <Pressable onPress={() => {
              const slice = breadcrumb.slice(0, i + 1);
              setBreadcrumb(slice);
              setCurrentNode(slice[slice.length - 1]);
            }} style={styles.breadcrumbItem}>
              <Text style={[styles.breadcrumbText, { color: i === breadcrumb.length - 1 ? t.primary : t.textMuted }]} numberOfLines={1}>{node.name}</Text>
            </Pressable>
          </React.Fragment>
        ))}
      </ScrollView>

      {/* Search bar */}
      <View style={[styles.searchRow, { backgroundColor: t.bgSecondary, borderBottomColor: t.border }]}>
        {breadcrumb.length > 0 && (
          <Pressable onPress={goBack} style={[styles.backBtn, { backgroundColor: t.bgElevated }]}>
            <MaterialIcons name="arrow-back" size={14} color={t.textMuted} />
          </Pressable>
        )}
        <View style={[styles.searchBox, { backgroundColor: t.bgInput, borderColor: t.border, flex: 1 }]}>
          <MaterialIcons name="search" size={12} color={t.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: t.text, fontFamily: FontFamily.mono }]}
            value={search} onChangeText={setSearch}
            placeholder="Filter files..." placeholderTextColor={t.textMuted}
            autoCapitalize="none" autoCorrect={false}
          />
          {search ? <Pressable onPress={() => setSearch('')}><MaterialIcons name="close" size={11} color={t.textMuted} /></Pressable> : null}
        </View>
      </View>

      {/* File list */}
      {loading ? (
        <View style={styles.center}><ActivityIndicator color={t.primary} /></View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={n => n.path}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item: node }) => (
            <Pressable onPress={() => navigateTo(node)}
              style={[styles.fileRow, { borderBottomColor: t.border + '44' }]}>
              <View style={[styles.fileIcon, { backgroundColor: node.isDir ? t.primary + '18' : t.bgElevated }]}>
                <MaterialIcons
                  name={_iconForNode(node) as any}
                  size={16}
                  color={node.isDir ? t.primary : t.secondary}
                />
              </View>
              <View style={styles.fileInfo}>
                <Text style={[styles.fileName, { color: t.text }]}>{node.name}</Text>
                <Text style={[styles.fileMeta, { color: t.textMuted, fontFamily: FontFamily.mono }]}>
                  {node.isDir ? 'directory' : node.mimeType ?? _ext(node.name)}
                  {node.size ? ` · ${_sizeStr(node.size)}` : ''}
                  {node.virtual ? ' · virtual' : ''}
                </Text>
              </View>
              {node.isDir
                ? <MaterialIcons name="chevron-right" size={16} color={t.textMuted} />
                : <MaterialIcons name="open-in-new" size={14} color={t.textMuted} />}
            </Pressable>
          )}
          ListEmptyComponent={
            <View style={styles.emptyDir}>
              <MaterialIcons name="folder-open" size={32} color={t.textMuted} />
              <Text style={[{ color: t.textMuted, fontSize: FontSizes.xs }]}>Empty directory</Text>
            </View>
          }
        />
      )}

      {/* File preview modal */}
      {previewContent && (
        <Modal visible transparent animationType="slide">
          <View style={styles.previewOverlay}>
            <View style={[styles.previewBox, { backgroundColor: t.bgSecondary, borderColor: t.border }]}>
              <View style={styles.previewHeader}>
                <MaterialIcons name="code" size={14} color={t.secondary} />
                <Text style={[styles.previewTitle, { color: t.text }]}>{previewContent.name}</Text>
                <Pressable onPress={async () => {
                  await exportSourceCode({ sourceCode: previewContent.content, language: previewContent.lang, filename: previewContent.name });
                }}>
                  <MaterialIcons name="share" size={16} color={t.secondary} />
                </Pressable>
                {onOpenInEditor && (
                  <Pressable onPress={() => {
                    onOpenInEditor(previewContent.content, previewContent.name, previewContent.lang);
                    setPreviewContent(null);
                  }} style={[styles.openEditorBtn, { backgroundColor: t.primary }]}>
                    <Text style={[{ fontSize: 10, fontWeight: '700', color: t.bg }]}>Open in Editor</Text>
                  </Pressable>
                )}
                <Pressable onPress={() => setPreviewContent(null)}>
                  <MaterialIcons name="close" size={16} color={t.textMuted} />
                </Pressable>
              </View>
              <ScrollView style={[styles.previewScroll, { backgroundColor: t.bgInput, borderColor: t.border }]}>
                <Text style={[{ fontFamily: FontFamily.mono, fontSize: 11, color: t.string, lineHeight: 17, padding: Spacing.sm }]}>
                  {previewContent.content}
                </Text>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

// Generate plausible virtual file content
function _virtualFileContent(path: string, name: string): string {
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  if (ext === 'c') return `// ${name} — UOC virtual filesystem\n#include <stdio.h>\n\nint main(int argc, char **argv) {\n    printf("Hello from ${name}\\n");\n    return 0;\n}\n`;
  if (ext === 'md') return `# ${name.replace('.md', '')}\n\nGenerated by UOC v1.0.0\n\n## Usage\n\`\`\`bash\nmake all\n./build/main\n\`\`\`\n`;
  if (name === 'Makefile') return `# UOC Makefile\nCC = gcc\nCFLAGS = -std=c17 -O2 -Wall\nSRC = main.c\nOUT = build/main\n\nall: $(OUT)\n\n$(OUT): $(SRC)\n\t$(CC) $(CFLAGS) -o $(OUT) $(SRC)\n\nclean:\n\trm -f $(OUT)\n`;
  if (name.includes('gdb') || name.includes('gcc') || name.includes('clang')) return `ELF binary: ${name}\nPath: ${path}\nVersion: see --version flag\n`;
  return `[Virtual file: ${path}]\nSize: ${Math.floor(Math.random() * 1024 * 64)}B\nLast modified: ${new Date().toISOString()}\n`;
}

function _ext(name: string): string {
  return name.split('.').pop()?.toLowerCase() ?? 'file';
}

const styles = StyleSheet.create({
  toolbar: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: Spacing.sm, paddingVertical: 5, borderBottomWidth: 1 },
  modeBtn: { flexDirection: 'row', alignItems: 'center', gap: 3, borderRadius: Radius.pill, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 3 },
  modeBtnText: { fontSize: 9, fontWeight: '700' },
  breadcrumb: { borderBottomWidth: 1, maxHeight: 28, paddingHorizontal: Spacing.sm },
  breadcrumbItem: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 5, paddingRight: 3 },
  breadcrumbText: { fontSize: 10, fontWeight: '600', maxWidth: 100 },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: Spacing.sm, paddingVertical: 4, borderBottomWidth: 1 },
  backBtn: { borderRadius: Radius.sm, padding: 4 },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: Radius.sm, borderWidth: 1, paddingHorizontal: 7, paddingVertical: 3 },
  searchInput: { flex: 1, fontSize: 11 },
  fileRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: Spacing.sm, paddingVertical: 8, borderBottomWidth: 1 },
  fileIcon: { width: 32, height: 32, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  fileInfo: { flex: 1 },
  fileName: { fontSize: FontSizes.sm, fontWeight: '600', marginBottom: 1 },
  fileMeta: { fontSize: 9 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
  emptyDir: { alignItems: 'center', gap: 8, padding: 30 },
  previewOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  previewBox: { borderTopLeftRadius: Radius.lg, borderTopRightRadius: Radius.lg, borderTopWidth: 1, borderLeftWidth: 1, borderRightWidth: 1, padding: Spacing.md, maxHeight: '85%' },
  previewHeader: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: Spacing.sm },
  previewTitle: { flex: 1, fontSize: FontSizes.sm, fontWeight: '700' },
  openEditorBtn: { borderRadius: Radius.sm, paddingHorizontal: 8, paddingVertical: 4 },
  previewScroll: { borderRadius: Radius.sm, borderWidth: 1, maxHeight: 380 },
});
