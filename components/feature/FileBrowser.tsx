// Powered by OnSpace.AI
// File Browser — /opt/uoc virtual file system navigator with open-in-editor support
import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, Pressable, StyleSheet, TextInput, Alert, Modal
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, Radius, FontFamily } from '@/constants/theme';
import { EXTERNAL_EDITORS } from '@/constants/config';

export interface FsNode {
  name: string;
  type: 'dir' | 'file';
  size?: string;
  modified?: string;
  children?: FsNode[];
  ext?: string;
  content?: string;
}

const EXT_ICONS: Record<string, { icon: string; color: string }> = {
  c:     { icon: 'code',          color: '#555599' },
  h:     { icon: 'code',          color: '#445588' },
  cpp:   { icon: 'code',          color: '#6677cc' },
  rs:    { icon: 'memory',        color: '#cc5500' },
  py:    { icon: 'terminal',      color: '#3474a7' },
  go:    { icon: 'speed',         color: '#00aabb' },
  java:  { icon: 'coffee',        color: '#cc4444' },
  sh:    { icon: 'terminal',      color: '#888888' },
  zsh:   { icon: 'terminal',      color: '#888888' },
  asm:   { icon: 'memory',        color: '#ff9f43' },
  adb:   { icon: 'engineering',   color: '#cc7700' },
  txt:   { icon: 'description',   color: '#8899aa' },
  md:    { icon: 'article',       color: '#8899aa' },
  log:   { icon: 'list-alt',      color: '#445566' },
  json:  { icon: 'data-object',   color: '#ffaa00' },
  mk:    { icon: 'build',         color: '#00d4ff' },
  cmake: { icon: 'build',         color: '#00d4ff' },
  toml:  { icon: 'settings',      color: '#aabb44' },
  so:    { icon: 'link',          color: '#ff9f43' },
  a:     { icon: 'archive',       color: '#ff9f43' },
  o:     { icon: 'memory',        color: '#445566' },
  elf:   { icon: 'memory',        color: '#ff9f43' },
  deb:   { icon: 'inventory',     color: '#cc4444' },
};

const UOC_FS: FsNode = {
  name: '/opt/uoc', type: 'dir', children: [
    { name: 'ada', type: 'dir', children: [
      { name: 'ada2012', type: 'dir', children: [
        { name: 'hello.adb', type: 'file', ext: 'adb', size: '512B', modified: '2026-03-01', content: 'with Ada.Text_IO; use Ada.Text_IO;\nprocedure Hello is\nbegin\n  Put_Line("Hello, UOC!");\nend Hello;' },
        { name: 'gnatmake', type: 'file', ext: 'elf', size: '1.2MB' },
      ]},
      { name: 'ada2022', type: 'dir', children: [] },
    ]},
    { name: 'c', type: 'dir', children: [
      { name: 'c17', type: 'dir', children: [
        { name: 'hello.c', type: 'file', ext: 'c', size: '128B', modified: '2026-03-15', content: '#include <stdio.h>\nint main() {\n  printf("Hello, UOC!\\n");\n  return 0;\n}' },
        { name: 'Makefile', type: 'file', ext: 'mk', size: '256B', modified: '2026-02-20' },
      ]},
    ]},
    { name: 'cpp', type: 'dir', children: [
      { name: 'cpp17', type: 'dir', children: [
        { name: 'hello.cpp', type: 'file', ext: 'cpp', size: '256B', modified: '2026-03-20' },
        { name: 'CMakeLists.txt', type: 'file', ext: 'cmake', size: '512B' },
      ]},
    ]},
    { name: 'python', type: 'dir', children: [
      { name: '3.11', type: 'dir', children: [
        { name: 'hello.py', type: 'file', ext: 'py', size: '96B', modified: '2026-03-10', content: '#!/usr/bin/env python3\nprint("Hello, UOC!")' },
        { name: 'requirements.txt', type: 'file', ext: 'txt', size: '64B' },
      ]},
    ]},
    { name: 'rust', type: 'dir', children: [
      { name: 'stable', type: 'dir', children: [
        { name: 'main.rs', type: 'file', ext: 'rs', size: '128B' },
        { name: 'Cargo.toml', type: 'file', ext: 'toml', size: '256B' },
      ]},
    ]},
    { name: 'shell', type: 'dir', children: [
      { name: 'bash', type: 'dir', children: [
        { name: 'setup.sh', type: 'file', ext: 'sh', size: '2.4KB', modified: '2026-03-01' },
      ]},
      { name: 'zsh', type: 'dir', children: [] },
    ]},
    { name: 'tools', type: 'dir', children: [
      { name: 'gcc',          type: 'dir', children: [{ name: 'gcc', type: 'file', ext: 'elf', size: '8.2MB' }] },
      { name: 'clang',        type: 'dir', children: [{ name: 'clang', type: 'file', ext: 'elf', size: '51MB' }] },
      { name: 'gdb',          type: 'dir', children: [{ name: 'gdb', type: 'file', ext: 'elf', size: '9.4MB' }] },
      { name: 'binutils',     type: 'dir', children: [
        { name: 'objdump', type: 'file', ext: 'elf', size: '2.1MB' },
        { name: 'nm',      type: 'file', ext: 'elf', size: '1.8MB' },
        { name: 'strip',   type: 'file', ext: 'elf', size: '1.4MB' },
        { name: 'readelf', type: 'file', ext: 'elf', size: '1.6MB' },
      ]},
      { name: 'musl',         type: 'dir', children: [{ name: 'libc.a', type: 'file', ext: 'a', size: '4.8MB' }] },
      { name: 'crosstool-ng', type: 'dir', children: [] },
    ]},
    { name: 'releases', type: 'dir', children: [
      { name: 'uoc_app_1.0.0', type: 'dir', children: [
        { name: 'uoc_app', type: 'file', ext: 'elf', size: '48KB' },
        { name: 'uoc_app.sha256', type: 'file', ext: 'txt', size: '96B' },
        { name: 'uoc_app_1.0.0_amd64.deb', type: 'file', ext: 'deb', size: '52KB' },
      ]},
    ]},
    { name: 'tmp', type: 'dir', children: [
      { name: 'uoc_output', type: 'file', ext: 'elf', size: '16KB', modified: '2026-04-02' },
      { name: 'source.c',   type: 'file', ext: 'c',   size: '256B', modified: '2026-04-02' },
    ]},
    { name: 'README.md', type: 'file', ext: 'md', size: '4.2KB' },
    { name: 'CHANGELOG.md', type: 'file', ext: 'md', size: '8.1KB' },
    { name: 'VERSION', type: 'file', ext: 'txt', size: '32B' },
  ],
};

interface Props {
  theme: any;
  onOpenInEditor?: (content: string, filename: string) => void;
}

function getExt(name: string): string {
  const parts = name.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
}

function FileIcon({ name, type }: { name: string; type: 'dir' | 'file' }) {
  if (type === 'dir') return <MaterialIcons name="folder" size={16} color={Colors.warning} />;
  const ext = getExt(name);
  const cfg = EXT_ICONS[ext] ?? { icon: 'insert-drive-file', color: Colors.textMuted };
  return <MaterialIcons name={cfg.icon as any} size={16} color={cfg.color} />;
}

interface NodeRowProps {
  node: FsNode;
  depth: number;
  theme: any;
  onFileOpen: (node: FsNode) => void;
}

function NodeRow({ node, depth, theme, onFileOpen }: NodeRowProps) {
  const [expanded, setExpanded] = useState(depth === 0);

  return (
    <View>
      <Pressable
        onPress={() => node.type === 'dir' ? setExpanded(e => !e) : onFileOpen(node)}
        style={[styles.nodeRow, { paddingLeft: 8 + depth * 16 }]}
      >
        {node.type === 'dir' && (
          <MaterialIcons name={expanded ? 'expand-more' : 'chevron-right'} size={14} color={theme.textMuted} />
        )}
        {node.type === 'file' && <View style={{ width: 14 }} />}
        <FileIcon name={node.name} type={node.type} />
        <Text style={[styles.nodeName, { color: node.type === 'dir' ? theme.text : theme.string, fontFamily: FontFamily.mono }]}>
          {node.name}
        </Text>
        {node.size && <Text style={[styles.nodeSize, { color: theme.textMuted }]}>{node.size}</Text>}
      </Pressable>
      {node.type === 'dir' && expanded && node.children && node.children.map(child => (
        <NodeRow key={child.name} node={child} depth={depth + 1} theme={theme} onFileOpen={onFileOpen} />
      ))}
    </View>
  );
}

export function FileBrowser({ theme, onOpenInEditor }: Props) {
  const [search, setSearch] = useState('');
  const [selectedFile, setSelectedFile] = useState<FsNode | null>(null);
  const [showEditorPicker, setShowEditorPicker] = useState(false);

  const handleFileOpen = useCallback((node: FsNode) => {
    setSelectedFile(node);
  }, []);

  const ext = selectedFile ? getExt(selectedFile.name) : '';
  const isSourceFile = ['c','cpp','h','rs','py','go','java','sh','zsh','adb','asm','js','ts','zig','nim','ml','hs','rb'].includes(ext);

  return (
    <View style={[styles.root, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.bgElevated, borderBottomColor: theme.border }]}>
        <MaterialIcons name="folder-open" size={16} color={theme.warning} />
        <Text style={[styles.title, { color: theme.text }]}>File Browser</Text>
        <Text style={[styles.rootPath, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>/opt/uoc</Text>
      </View>

      {/* Search */}
      <View style={[styles.searchRow, { borderBottomColor: theme.border }]}>
        <MaterialIcons name="search" size={14} color={theme.textMuted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Filter files..."
          placeholderTextColor={theme.textMuted}
          style={[styles.searchInput, { color: theme.text, fontFamily: FontFamily.mono }]}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')}>
            <MaterialIcons name="close" size={14} color={theme.textMuted} />
          </Pressable>
        )}
      </View>

      {/* File detail panel */}
      {selectedFile && (
        <View style={[styles.detailPanel, { backgroundColor: theme.bgElevated, borderBottomColor: theme.border }]}>
          <View style={styles.detailHeader}>
            <FileIcon name={selectedFile.name} type={selectedFile.type} />
            <Text style={[styles.detailName, { color: theme.text, fontFamily: FontFamily.mono }]}>{selectedFile.name}</Text>
            <Text style={[styles.detailSize, { color: theme.textMuted }]}>{selectedFile.size}</Text>
            <Pressable onPress={() => setSelectedFile(null)}>
              <MaterialIcons name="close" size={14} color={theme.textMuted} />
            </Pressable>
          </View>
          {selectedFile.content && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <Text style={[styles.detailContent, { color: theme.string, fontFamily: FontFamily.mono }]}>
                {selectedFile.content.slice(0, 200)}
              </Text>
            </ScrollView>
          )}
          <View style={styles.detailActions}>
            {isSourceFile && onOpenInEditor && (
              <Pressable onPress={() => onOpenInEditor(selectedFile.content ?? '', selectedFile.name)}
                style={[styles.actionBtn, { backgroundColor: theme.primary + '22', borderColor: theme.primary }]}>
                <MaterialIcons name="edit" size={14} color={theme.primary} />
                <Text style={[styles.actionBtnText, { color: theme.primary }]}>Open in Editor</Text>
              </Pressable>
            )}
            <Pressable onPress={() => setShowEditorPicker(true)}
              style={[styles.actionBtn, { backgroundColor: theme.secondary + '22', borderColor: theme.secondary }]}>
              <MaterialIcons name="open-in-new" size={14} color={theme.secondary} />
              <Text style={[styles.actionBtnText, { color: theme.secondary }]}>Open In...</Text>
            </Pressable>
            <Pressable onPress={() => Alert.alert('Copy Path', `/opt/uoc/${selectedFile.name}`)}
              style={[styles.actionBtn, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
              <MaterialIcons name="content-copy" size={14} color={theme.textMuted} />
              <Text style={[styles.actionBtnText, { color: theme.textMuted }]}>Copy Path</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Tree */}
      <ScrollView style={styles.tree} showsVerticalScrollIndicator={false}>
        <NodeRow node={UOC_FS} depth={0} theme={theme} onFileOpen={handleFileOpen} />
      </ScrollView>

      {/* External Editor picker modal */}
      <Modal visible={showEditorPicker} transparent animationType="slide">
        <Pressable style={styles.modalOverlay} onPress={() => setShowEditorPicker(false)}>
          <View style={[styles.editorSheet, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
            <Text style={[styles.editorSheetTitle, { color: theme.text }]}>Open With External Editor</Text>
            <Text style={[styles.editorSheetSub, { color: theme.textMuted }]}>
              The file path will be sent to the selected editor via shell command.
            </Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {EXTERNAL_EDITORS.map(ed => (
                <Pressable key={ed.id} onPress={() => {
                  Alert.alert(
                    `Open with ${ed.label}`,
                    `Command: ${ed.cmd} /opt/uoc/${selectedFile?.name ?? 'file'}\n\nNote: On mobile, opening external editors requires a connected terminal session.`
                  );
                  setShowEditorPicker(false);
                }} style={[styles.editorRow, { borderBottomColor: theme.border + '44' }]}>
                  <MaterialIcons name={ed.icon as any} size={18} color={theme.secondary} />
                  <View style={styles.editorInfo}>
                    <Text style={[styles.editorLabel, { color: theme.text }]}>{ed.label}</Text>
                    <Text style={[styles.editorCmd, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>{ed.cmd}</Text>
                  </View>
                  <MaterialIcons name="chevron-right" size={16} color={theme.textMuted} />
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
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
  title: { fontSize: FontSizes.sm, fontWeight: '700' },
  rootPath: { flex: 1, fontSize: FontSizes.xs },
  searchRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: Spacing.md, paddingVertical: 6, borderBottomWidth: 1,
  },
  searchInput: { flex: 1, fontSize: FontSizes.xs, paddingVertical: 2 },
  detailPanel: { borderBottomWidth: 1, padding: Spacing.sm },
  detailHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  detailName: { flex: 1, fontSize: FontSizes.xs },
  detailSize: { fontSize: 10 },
  detailContent: { fontSize: 10, lineHeight: 14, maxHeight: 60, marginBottom: 6 },
  detailActions: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  actionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: Radius.sm, paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1,
  },
  actionBtnText: { fontSize: 10, fontWeight: '600' },
  tree: { maxHeight: 300 },
  nodeRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 5, paddingRight: Spacing.md,
  },
  nodeName: { flex: 1, fontSize: FontSizes.xs },
  nodeSize: { fontSize: 10 },
  modalOverlay: {
    flex: 1, backgroundColor: '#00000088',
    justifyContent: 'flex-end',
  },
  editorSheet: {
    borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md,
    maxHeight: '70%', margin: Spacing.md,
  },
  editorSheetTitle: { fontSize: FontSizes.base, fontWeight: '700', marginBottom: 4 },
  editorSheetSub: { fontSize: FontSizes.xs, marginBottom: Spacing.md, lineHeight: 18 },
  editorRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: Spacing.sm, borderBottomWidth: 1,
  },
  editorInfo: { flex: 1 },
  editorLabel: { fontSize: FontSizes.sm, fontWeight: '600' },
  editorCmd: { fontSize: FontSizes.xs },
});
