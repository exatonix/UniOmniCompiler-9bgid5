// UOC Viewer — Hex / Disasm / Binary / ELF / Strings / Symbols / Diff / RE
// IDA-style binary analysis with radare2/Ghidra/RetDec integration
import React, { useState, useMemo } from 'react';
import {
  View, Text, ScrollView, Pressable, TextInput, FlatList, StyleSheet
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, Radius, FontFamily } from '@/constants/theme';
import { generateHexDump, generateAssemblyDump } from '@/services/compilerService';
import { useSettings } from '@/hooks/useSettings';
import { ReverseEngineeringPanel } from '@/components';

type ViewerMode = 'hex' | 'asm' | 'binary' | 'elf' | 'strings' | 'symbols' | 'diff' | 're';

const SAMPLE_CODE = `#include <stdio.h>

int compute(int a, int b) {
  return a * b + (a ^ b);
}

int main(int argc, char *argv[]) {
  printf("Hello from UOC!\\n");
  int result = compute(6, 7);
  printf("Result: %d\\n", result);
  return 0;
}`;

const SAMPLE_CODE_V2 = `#include <stdio.h>
#include <stdlib.h>

/* Optimized compute with early exit */
static inline int compute(int a, int b) {
  if (a == 0 || b == 0) return 0;
  return a * b + (a ^ b);
}

int main(int argc, char *argv[]) {
  printf("Hello from UOC v2!\\n");
  const int result = compute(6, 7);
  printf("Result: %d\\n", result);
  return EXIT_SUCCESS;
}`;

function toBinaryString(text: string): string[] {
  return Array.from(text.slice(0, 128)).map(c => {
    const b = c.charCodeAt(0).toString(2).padStart(8, '0');
    return `${b.slice(0,4)} ${b.slice(4)}`;
  });
}

function extractStrings(text: string): string[] {
  const matches = text.match(/"[^"]{2,80}"/g) ?? [];
  const moreMatches = text.match(/[a-zA-Z_][a-zA-Z0-9_]{4,}/g) ?? [];
  return [...new Set([...matches, ...moreMatches])].slice(0, 50);
}

function generateDiff(a: string, b: string): Array<{ type: 'same' | 'add' | 'remove'; line: string; lineA?: number; lineB?: number }> {
  const linesA = a.split('\n');
  const linesB = b.split('\n');
  const result: Array<{ type: 'same' | 'add' | 'remove'; line: string; lineA?: number; lineB?: number }> = [];
  let iA = 0, iB = 0;
  while (iA < linesA.length || iB < linesB.length) {
    if (iA >= linesA.length) {
      result.push({ type: 'add', line: linesB[iB], lineB: iB + 1 }); iB++;
    } else if (iB >= linesB.length) {
      result.push({ type: 'remove', line: linesA[iA], lineA: iA + 1 }); iA++;
    } else if (linesA[iA] === linesB[iB]) {
      result.push({ type: 'same', line: linesA[iA], lineA: iA + 1, lineB: iB + 1 }); iA++; iB++;
    } else {
      result.push({ type: 'remove', line: linesA[iA], lineA: iA + 1 }); iA++;
      result.push({ type: 'add', line: linesB[iB], lineB: iB + 1 }); iB++;
    }
  }
  return result;
}

const ELF_INFO = [
  { label: 'Magic',         value: '7f 45 4c 46  .ELF' },
  { label: 'Class',         value: 'ELF64 (64-bit)' },
  { label: 'Data',          value: 'LSB (Little Endian)' },
  { label: 'Version',       value: '1 (current)' },
  { label: 'OS/ABI',        value: 'UNIX - System V' },
  { label: 'Type',          value: 'ET_EXEC (Executable)' },
  { label: 'Machine',       value: 'x86-64 (EM_X86_64)' },
  { label: 'Entry point',   value: '0x0000000000401040' },
  { label: 'Program hdrs',  value: '9 (offset 64)' },
  { label: 'Section hdrs',  value: '29 (offset 0x31e8)' },
  { label: 'File size',     value: '16,384 bytes' },
  { label: 'Interpreter',   value: '/lib64/ld-linux-x86-64.so.2' },
  { label: 'Build ID',      value: 'sha1:a3f9d12b7e2c8800c9a1f55d4b8e31e2c7a90' },
  { label: 'Format',        value: 'ELF · PE · Mach-O · APK · DEX · SO · DEB · RPM supported' },
];

const ELF_SECTIONS = [
  { name: '.text',      addr: '0x0000000000401040', size: '0x1a8', flags: 'AX',  type: 'PROGBITS', desc: 'Executable code' },
  { name: '.rodata',    addr: '0x0000000000402000', size: '0x0e4', flags: 'A',   type: 'PROGBITS', desc: 'Read-only data (strings)' },
  { name: '.data',      addr: '0x0000000000404000', size: '0x010', flags: 'WA',  type: 'PROGBITS', desc: 'Initialized data' },
  { name: '.bss',       addr: '0x0000000000404010', size: '0x008', flags: 'WA',  type: 'NOBITS',   desc: 'Uninitialized data' },
  { name: '.dynamic',   addr: '0x0000000000403e50', size: '0x1d0', flags: 'WA',  type: 'DYNAMIC',  desc: 'Dynamic linking info' },
  { name: '.got',       addr: '0x0000000000404000', size: '0x048', flags: 'WA',  type: 'PROGBITS', desc: 'Global offset table' },
  { name: '.plt',       addr: '0x0000000000401020', size: '0x020', flags: 'AX',  type: 'PROGBITS', desc: 'Procedure linkage table' },
  { name: '.symtab',    addr: '0x0000000000000000', size: '0x2a0', flags: '',    type: 'SYMTAB',   desc: 'Symbol table' },
  { name: '.strtab',    addr: '0x0000000000000000', size: '0x12c', flags: '',    type: 'STRTAB',   desc: 'String table' },
  { name: '.eh_frame',  addr: '0x0000000000402100', size: '0x068', flags: 'A',   type: 'PROGBITS', desc: 'Exception handling frames' },
  { name: '.debug_info',addr: '0x0000000000000000', size: '0x580', flags: '',    type: 'PROGBITS', desc: 'DWARF debug information' },
];

const ELF_SYMBOLS = [
  { addr: '0x0000000000401040', bind: 'GLOBAL', type: 'FUNC',   name: 'main' },
  { addr: '0x0000000000401000', bind: 'GLOBAL', type: 'FUNC',   name: 'compute' },
  { addr: '0x00007ffff7a3d000', bind: 'GLOBAL', type: 'FUNC',   name: 'printf@PLT' },
  { addr: '0x00007ffff7a3d010', bind: 'GLOBAL', type: 'FUNC',   name: 'puts@PLT' },
  { addr: '0x00007ffff7a3d020', bind: 'GLOBAL', type: 'FUNC',   name: '__libc_start_main@PLT' },
  { addr: '0x0000000000404000', bind: 'GLOBAL', type: 'OBJECT', name: '__data_start' },
  { addr: '0x0000000000404010', bind: 'LOCAL',  type: 'OBJECT', name: '__bss_start' },
  { addr: '0x0000000000402000', bind: 'LOCAL',  type: 'OBJECT', name: '_IO_buf_base' },
];

export default function ViewerScreen() {
  const insets = useSafeAreaInsets();
  const { activeTheme } = useSettings();
  const [mode, setMode]       = useState<ViewerMode>('hex');
  const [source, setSource]   = useState(SAMPLE_CODE);
  const [sourceB, setSourceB] = useState(SAMPLE_CODE_V2);
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [search, setSearch]   = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showAscii, setShowAscii]   = useState(true);

  const hexLines    = useMemo(() => generateHexDump(source), [source]);
  const asmLines    = useMemo(() => generateAssemblyDump('c'), []);
  const binaryLines = useMemo(() => toBinaryString(source), [source]);
  const strings     = useMemo(() => extractStrings(source), [source]);
  const diffLines   = useMemo(() => generateDiff(source, sourceB), [source, sourceB]);

  const filterLines = <T extends string>(lines: T[]) =>
    search ? lines.filter(l => l.toLowerCase().includes(search.toLowerCase())) : lines;

  const MODES: { id: ViewerMode; label: string; icon: string }[] = [
    { id: 'hex',     label: 'Hex',     icon: 'code' },
    { id: 'asm',     label: 'Disasm',  icon: 'memory' },
    { id: 'binary',  label: 'Binary',  icon: 'grid-on' },
    { id: 'elf',     label: 'ELF',     icon: 'info-outline' },
    { id: 'strings', label: 'Strings', icon: 'text-fields' },
    { id: 'symbols', label: 'Symbols', icon: 'format-list-bulleted' },
    { id: 'diff',    label: 'Diff',    icon: 'compare' },
    { id: 're',      label: 'RE Tools',icon: 'search' },
  ];

  const theme = activeTheme;
  const bg = activeTheme.bgInput;

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: bg }]}>
      <View style={[styles.header, { backgroundColor: theme.bgElevated, borderBottomColor: theme.border }]}>
        <MaterialIcons name="memory" size={18} color={Colors.textHex} />
        <Text style={[styles.title, { color: Colors.textHex, fontFamily: FontFamily.mono }]}>Binary Viewer</Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>IDA-style · r2 · Ghidra · RetDec</Text>
        <Pressable onPress={() => setShowSearch(s => !s)} style={styles.iconBtn}>
          <MaterialIcons name="search" size={18} color={showSearch ? theme.primary : theme.textMuted} />
        </Pressable>
        <Pressable onPress={() => setShowAscii(a => !a)} style={styles.iconBtn}>
          <MaterialIcons name={showAscii ? 'visibility' : 'visibility-off'} size={18} color={theme.textMuted} />
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={[styles.modeTabBar, { backgroundColor: theme.bgSecondary, borderBottomColor: theme.border }]}>
        {MODES.map(m => (
          <Pressable key={m.id} onPress={() => { setMode(m.id); setSelectedLine(null); }}
            style={[styles.modeTab, mode === m.id && { borderBottomColor: m.id === 're' ? '#ff5555' : Colors.textHex, backgroundColor: (m.id === 're' ? '#ff5555' : Colors.textHex) + '11' }]}>
            <MaterialIcons name={m.icon as any} size={13} color={mode === m.id ? (m.id === 're' ? '#ff5555' : Colors.textHex) : theme.textMuted} />
            <Text style={[styles.modeTabText, mode === m.id && { color: m.id === 're' ? '#ff5555' : Colors.textHex }]}>{m.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {showSearch && (
        <View style={[styles.searchBox, { backgroundColor: theme.bgCard, borderBottomColor: theme.border }]}>
          <MaterialIcons name="search" size={14} color={theme.textMuted} />
          <TextInput value={search} onChangeText={setSearch}
            placeholder="Search in current view..."
            placeholderTextColor={theme.textMuted}
            style={[styles.searchInput, { color: theme.text, fontFamily: FontFamily.mono }]}
            autoCapitalize="none" autoCorrect={false} />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')}>
              <MaterialIcons name="close" size={14} color={theme.textMuted} />
            </Pressable>
          )}
        </View>
      )}

      {/* RE Tools mode — no source input needed */}
      {mode === 're' ? (
        <View style={{ flex: 1, padding: Spacing.sm }}>
          <ReverseEngineeringPanel theme={theme} />
        </View>
      ) : mode === 'diff' ? (
        <View style={[styles.diffInputs, { backgroundColor: theme.bgCard, borderBottomColor: theme.border }]}>
          <View style={styles.diffSide}>
            <Text style={[styles.sourceLabel, { color: '#ff5555', fontFamily: FontFamily.mono }]}>Version A (original)</Text>
            <TextInput value={source} onChangeText={setSource}
              style={[styles.sourceInput, { color: '#ff5555', fontFamily: FontFamily.mono }]}
              multiline autoCapitalize="none" autoCorrect={false} numberOfLines={3} />
          </View>
          <View style={[styles.diffDivider, { backgroundColor: theme.border }]} />
          <View style={styles.diffSide}>
            <Text style={[styles.sourceLabel, { color: '#50fa7b', fontFamily: FontFamily.mono }]}>Version B (modified)</Text>
            <TextInput value={sourceB} onChangeText={setSourceB}
              style={[styles.sourceInput, { color: '#50fa7b', fontFamily: FontFamily.mono }]}
              multiline autoCapitalize="none" autoCorrect={false} numberOfLines={3} />
          </View>
        </View>
      ) : mode !== 'elf' && mode !== 'symbols' ? (
        <View style={[styles.sourceBox, { backgroundColor: theme.bgCard, borderBottomColor: theme.border }]}>
          <Text style={[styles.sourceLabel, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
            Input Source / Paste binary / ELF path:
          </Text>
          <TextInput value={source} onChangeText={setSource}
            style={[styles.sourceInput, { color: theme.string, fontFamily: FontFamily.mono }]}
            multiline autoCapitalize="none" autoCorrect={false} numberOfLines={3} />
        </View>
      ) : null}

      {/* HEX */}
      {mode === 'hex' && (
        <FlatList data={filterLines(hexLines)} keyExtractor={(_, i) => `h${i}`}
          style={styles.list} contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={() => (
            <View style={styles.hexHeader}>
              <Text style={[styles.hexHeaderText, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
                {'Offset    00 01 02 03 04 05 06 07  08 09 0a 0b 0c 0d 0e 0f' + (showAscii ? '  ASCII' : '')}
              </Text>
            </View>
          )}
          renderItem={({ item, index }) => (
            <Pressable onPress={() => setSelectedLine(index === selectedLine ? null : index)}
              style={[styles.hexRow, selectedLine === index && { backgroundColor: Colors.textHex + '22' }]}>
              <Text style={[styles.hexAddr, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
                {(index * 16).toString(16).padStart(8, '0')}
              </Text>
              <Text style={[styles.hexLine, selectedLine === index && { color: theme.primary }, { fontFamily: FontFamily.mono }]}>
                {'  '}{item.split('|')[0].trim()}
              </Text>
              {showAscii && (
                <Text style={[styles.hexAscii, { color: theme.string, fontFamily: FontFamily.mono }]}>
                  {' |'}{item.split('|')[1]?.replace(/\|/g, '') ?? ''}
                </Text>
              )}
            </Pressable>
          )}
        />
      )}

      {/* ASM */}
      {mode === 'asm' && (
        <FlatList data={filterLines(asmLines)} keyExtractor={(_, i) => `a${i}`}
          style={styles.list} contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => {
            const isLabel   = item.trim().endsWith(':') && !item.trim().startsWith(';');
            const isComment = item.trim().startsWith(';');
            const isSection = item.trim().startsWith('section');
            return (
              <Pressable onPress={() => setSelectedLine(index === selectedLine ? null : index)}
                style={[styles.hexRow, selectedLine === index && { backgroundColor: Colors.textHex + '22' }]}>
                {isComment
                  ? <Text style={[styles.asmComment, { fontFamily: FontFamily.mono }]}>{item}</Text>
                  : isLabel
                  ? <Text style={[styles.asmLabel, { color: theme.secondary, fontFamily: FontFamily.mono }]}>{'\n'}{item}</Text>
                  : isSection
                  ? <Text style={[styles.asmSection, { color: theme.warning, fontFamily: FontFamily.mono }]}>{item}</Text>
                  : (
                    <View style={styles.asmInstrRow}>
                      <Text style={[styles.asmAddr, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
                        {(0x401040 + index * 4).toString(16).padStart(16, '0')}{'  '}
                      </Text>
                      <Text style={[styles.asmInstr, { color: theme.text, fontFamily: FontFamily.mono },
                        selectedLine === index && { color: theme.primary }]}>
                        {item}
                      </Text>
                    </View>
                  )}
              </Pressable>
            );
          }}
        />
      )}

      {/* BINARY */}
      {mode === 'binary' && (
        <FlatList data={filterLines(binaryLines)} keyExtractor={(_, i) => `b${i}`}
          style={styles.list} contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => (
            <Pressable onPress={() => setSelectedLine(index === selectedLine ? null : index)}
              style={[styles.hexRow, selectedLine === index && { backgroundColor: Colors.textHex + '22' }]}>
              <Text style={[styles.addrText, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
                {index.toString(16).padStart(4, '0')}
              </Text>
              <Text style={[styles.binHex, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
                {' '}{source.charCodeAt(index).toString(16).padStart(2,'0')}{' '}
              </Text>
              <Text style={[styles.binaryText, { color: Colors.textHex, fontFamily: FontFamily.mono },
                selectedLine === index && { color: theme.primary }]}>
                {item}
              </Text>
              <Text style={[styles.charText, { color: theme.string, fontFamily: FontFamily.mono }]}>
                {' '}{String.fromCharCode(source.charCodeAt(index) >= 32 ? source.charCodeAt(index) : 46)}
              </Text>
            </Pressable>
          )}
        />
      )}

      {/* ELF */}
      {mode === 'elf' && (
        <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <Text style={[styles.elfTitle, { color: theme.secondary, borderBottomColor: theme.border }]}>ELF Header</Text>
          <Text style={[styles.elfPath, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
            /tmp/uoc_output (ELF64 LSB executable, x86-64) — Supports: ELF · PE · Mach-O · APK · DEX · SO
          </Text>
          {ELF_INFO.map((row, i) => (
            <View key={i} style={[styles.elfRow, { borderBottomColor: theme.border + '44' }]}>
              <Text style={[styles.elfKey, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>{row.label}</Text>
              <Text style={[styles.elfVal, { color: theme.text, fontFamily: FontFamily.mono }]}>{row.value}</Text>
            </View>
          ))}
          <Text style={[styles.elfTitle, { color: theme.secondary, borderBottomColor: theme.border, marginTop: Spacing.lg }]}>
            Sections ({ELF_SECTIONS.length})
          </Text>
          {ELF_SECTIONS.map((s, i) => (
            <View key={i} style={[styles.sectionRow, { borderBottomColor: theme.border + '33' }]}>
              <Text style={[styles.sectionName, { color: theme.primary, fontFamily: FontFamily.mono }]}>{s.name}</Text>
              <Text style={[styles.sectionAddr, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>{s.addr}</Text>
              <Text style={[styles.sectionSize, { color: theme.secondary, fontFamily: FontFamily.mono }]}>{s.size}</Text>
              <Text style={[styles.sectionType, { color: theme.textMuted }]}>{s.type}</Text>
            </View>
          ))}
        </ScrollView>
      )}

      {/* STRINGS */}
      {mode === 'strings' && (
        <FlatList data={filterLines(strings)} keyExtractor={(_, i) => `s${i}`}
          style={styles.list} contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={() => (
            <Text style={[styles.stringsHeader, { color: theme.textMuted }]}>
              {strings.length} string literals extracted
            </Text>
          )}
          renderItem={({ item, index }) => (
            <Pressable onPress={() => setSelectedLine(index === selectedLine ? null : index)}
              style={[styles.hexRow, selectedLine === index && { backgroundColor: theme.secondary + '11' }]}>
              <Text style={[styles.strIndex, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
                {index.toString().padStart(3, ' ')}
              </Text>
              <Text style={[styles.strVal, { color: theme.string, fontFamily: FontFamily.mono }]}>{item}</Text>
            </Pressable>
          )}
        />
      )}

      {/* SYMBOLS */}
      {mode === 'symbols' && (
        <FlatList data={ELF_SYMBOLS} keyExtractor={s => s.name}
          style={styles.list} contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={() => (
            <View style={[styles.symHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.symHeaderText, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
                {'Addr'.padEnd(20)} {'Bind'.padEnd(8)} {'Type'.padEnd(8)} Name
              </Text>
            </View>
          )}
          renderItem={({ item }) => (
            <View style={[styles.symRow, { borderBottomColor: theme.border + '33' }]}>
              <Text style={[styles.symAddr, { color: Colors.textHex, fontFamily: FontFamily.mono }]}>{item.addr}</Text>
              <Text style={[styles.symBind, { color: item.bind === 'GLOBAL' ? theme.primary : theme.textMuted, fontFamily: FontFamily.mono }]}>{item.bind}</Text>
              <Text style={[styles.symType, { color: item.type === 'FUNC' ? theme.secondary : theme.warning, fontFamily: FontFamily.mono }]}>{item.type}</Text>
              <Text style={[styles.symName, { color: theme.text, fontFamily: FontFamily.mono }]}>{item.name}</Text>
            </View>
          )}
        />
      )}

      {/* DIFF */}
      {mode === 'diff' && (
        <FlatList data={diffLines} keyExtractor={(_, i) => `d${i}`}
          style={styles.list} contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={() => (
            <View style={styles.diffStats}>
              <View style={[styles.diffStatPill, { backgroundColor: '#ff5555' + '22' }]}>
                <Text style={[styles.diffStatText, { color: '#ff5555' }]}>
                  -{diffLines.filter(l => l.type === 'remove').length} removed
                </Text>
              </View>
              <View style={[styles.diffStatPill, { backgroundColor: '#50fa7b' + '22' }]}>
                <Text style={[styles.diffStatText, { color: '#50fa7b' }]}>
                  +{diffLines.filter(l => l.type === 'add').length} added
                </Text>
              </View>
              <View style={[styles.diffStatPill, { backgroundColor: theme.bgElevated }]}>
                <Text style={[styles.diffStatText, { color: theme.textMuted }]}>
                  {diffLines.filter(l => l.type === 'same').length} unchanged
                </Text>
              </View>
            </View>
          )}
          renderItem={({ item }) => (
            <View style={[styles.diffRow, {
              backgroundColor: item.type === 'add' ? '#50fa7b18'
                : item.type === 'remove' ? '#ff555518' : 'transparent',
            }]}>
              <Text style={[styles.diffLineNum, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
                {item.lineA !== undefined ? String(item.lineA).padStart(3) : '   '}
              </Text>
              <Text style={[styles.diffLineNum, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
                {item.lineB !== undefined ? String(item.lineB).padStart(3) : '   '}
              </Text>
              <Text style={[styles.diffSign, { fontFamily: FontFamily.mono,
                color: item.type === 'add' ? '#50fa7b' : item.type === 'remove' ? '#ff5555' : theme.textMuted }]}>
                {item.type === 'add' ? '+' : item.type === 'remove' ? '-' : ' '}
              </Text>
              <Text style={[styles.diffLine, { fontFamily: FontFamily.mono,
                color: item.type === 'add' ? '#50fa7b' : item.type === 'remove' ? '#ff5555' : theme.text }]}
                numberOfLines={1}>
                {item.line}
              </Text>
            </View>
          )}
        />
      )}

      <View style={[styles.statusBar, { backgroundColor: Colors.textHex + '18', borderTopColor: Colors.textHex + '33' }]}>
        <Text style={[styles.statusText, { color: Colors.textHex, fontFamily: FontFamily.mono }]}>
          {selectedLine !== null
            ? `Line ${selectedLine} · Offset 0x${(selectedLine * 16).toString(16).padStart(8,'0')} · ${selectedLine * 16} bytes`
            : `${mode.toUpperCase()} · ${search ? `"${search}" · ` : ''}${mode === 'diff' ? `${diffLines.length} lines` : `${source.length} bytes`}`}
        </Text>
        <Text style={[styles.statusMode, { color: Colors.textHex + '88', fontFamily: FontFamily.mono }]}>
          {mode === 're' ? 'r2 · Ghidra · RetDec' : mode.toUpperCase() + ' VIEW'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1,
  },
  title: { fontSize: FontSizes.base, fontWeight: '700' },
  subtitle: { flex: 1, fontSize: FontSizes.xs },
  iconBtn: { padding: 4 },
  modeTabBar: { borderBottomWidth: 1, maxHeight: 40 },
  modeTab: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.sm, paddingVertical: 6,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  modeTabText: { color: Colors.textMuted, fontSize: FontSizes.xs, fontWeight: '600' },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: Spacing.md, paddingVertical: 6, borderBottomWidth: 1,
  },
  searchInput: { flex: 1, fontSize: FontSizes.xs, paddingVertical: 2 },
  sourceBox: { borderBottomWidth: 1, padding: Spacing.sm },
  sourceLabel: { fontSize: 10, marginBottom: 4 },
  sourceInput: { fontSize: FontSizes.xs, maxHeight: 72, textAlignVertical: 'top' },
  diffInputs: { flexDirection: 'row', borderBottomWidth: 1, maxHeight: 100, padding: Spacing.xs },
  diffSide: { flex: 1 },
  diffDivider: { width: 1, marginHorizontal: 4 },
  list: { flex: 1 },
  listContent: { padding: Spacing.xs, paddingBottom: Spacing.xl },
  hexHeader: { paddingHorizontal: 4, paddingBottom: 4 },
  hexHeaderText: { fontSize: 10 },
  hexRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 2, paddingHorizontal: 4, borderRadius: Radius.sm,
  },
  hexAddr: { color: Colors.textMuted, fontSize: 10, width: 72 },
  hexLine: { color: Colors.textHex, fontSize: 10, flex: 1 },
  hexAscii: { fontSize: 10 },
  asmComment: { color: Colors.textMuted, fontSize: 10, lineHeight: 18, fontStyle: 'italic' },
  asmLabel: { fontSize: 10, lineHeight: 22, fontWeight: '700', paddingTop: 4 },
  asmSection: { fontSize: 10, lineHeight: 18, fontWeight: '700' },
  asmInstrRow: { flexDirection: 'row', flex: 1 },
  asmAddr: { color: Colors.textMuted, fontSize: 10, lineHeight: 18, width: 130 },
  asmInstr: { fontSize: 10, lineHeight: 18, flex: 1 },
  addrText: { fontSize: 10, width: 36 },
  binHex: { fontSize: 10, width: 26 },
  binaryText: { fontSize: 10 },
  charText: { fontSize: 10 },
  elfTitle: { fontSize: FontSizes.sm, fontWeight: '700', marginBottom: Spacing.sm, borderBottomWidth: 1, paddingBottom: 4 },
  elfPath: { fontSize: 10, marginBottom: Spacing.sm },
  elfRow: { flexDirection: 'row', paddingVertical: 5, borderBottomWidth: 1 },
  elfKey: { fontSize: 10, width: 120 },
  elfVal: { fontSize: 10, flex: 1 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4, borderBottomWidth: 1 },
  sectionName: { fontSize: 10, width: 80 },
  sectionAddr: { fontSize: 10, flex: 1 },
  sectionSize: { fontSize: 10, width: 50 },
  sectionType: { fontSize: 10, width: 70 },
  stringsHeader: { fontSize: 10, marginBottom: Spacing.sm, fontFamily: FontFamily.mono },
  strIndex: { fontSize: 10, width: 30 },
  strVal: { fontSize: 10, flex: 1 },
  symHeader: { borderBottomWidth: 1, paddingBottom: 4, marginBottom: 4 },
  symHeaderText: { fontSize: 10 },
  symRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4, borderBottomWidth: 1 },
  symAddr: { fontSize: 10, width: 140 },
  symBind: { fontSize: 10, width: 60 },
  symType: { fontSize: 10, width: 60 },
  symName: { fontSize: 10, flex: 1 },
  diffStats: { flexDirection: 'row', gap: 6, padding: 4, paddingBottom: 8 },
  diffStatPill: { borderRadius: Radius.pill, paddingHorizontal: 8, paddingVertical: 3 },
  diffStatText: { fontSize: 10, fontWeight: '700' },
  diffRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 2 },
  diffLineNum: { fontSize: 10, width: 28, textAlign: 'right', marginRight: 4 },
  diffSign: { fontSize: 10, width: 12, fontWeight: '700' },
  diffLine: { fontSize: 10, flex: 1 },
  statusBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingVertical: 5, borderTopWidth: 1,
  },
  statusText: { fontSize: 10 },
  statusMode: { fontSize: 10 },
});
