// Powered by OnSpace.AI
// Debugger Panel — GDB/LLDB-style interactive debugger
import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, ScrollView, Pressable, TextInput, StyleSheet, FlatList
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, Radius, FontFamily } from '@/constants/theme';

export interface Breakpoint {
  id: number;
  file: string;
  line: number;
  condition?: string;
  enabled: boolean;
  hitCount: number;
}

export interface StackFrame {
  id: number;
  func: string;
  file: string;
  line: number;
  addr: string;
}

export interface WatchVar {
  id: string;
  name: string;
  value: string;
  type: string;
  changed: boolean;
}

interface Props { theme: any; language: string; }

const MOCK_FRAMES: StackFrame[] = [
  { id: 0, func: 'main',          file: 'source.c',   line: 12, addr: '0x00401040' },
  { id: 1, func: 'compute',       file: 'source.c',   line: 28, addr: '0x00401120' },
  { id: 2, func: 'process_input', file: 'source.c',   line: 45, addr: '0x00401200' },
  { id: 3, func: '__libc_start',  file: 'libc-start.c',line: 308,addr: '0x7ffff7de2c87' },
];

const MOCK_VARS: WatchVar[] = [
  { id: 'v1', name: 'argc',   value: '1',           type: 'int',   changed: false },
  { id: 'v2', name: 'result', value: '42',           type: 'int',   changed: true },
  { id: 'v3', name: 'ptr',    value: '0x7ffd...ab0', type: 'void*', changed: false },
  { id: 'v4', name: 'buf[8]', value: '"Hello"',      type: 'char[]',changed: false },
];

const REGISTERS = [
  { r: 'rax', v: '0x0000000000000000' }, { r: 'rbx', v: '0x0000000000000000' },
  { r: 'rcx', v: '0x00007ffff7dd8b80' }, { r: 'rdx', v: '0x00007fffffffe468' },
  { r: 'rsp', v: '0x00007fffffffe370' }, { r: 'rbp', v: '0x00007fffffffe390' },
  { r: 'rsi', v: '0x00007fffffffe458' }, { r: 'rdi', v: '0x0000000000000001' },
  { r: 'r8',  v: '0x00007ffff7dcde80' }, { r: 'r9',  v: '0x00007ffff7dce9c0' },
  { r: 'rip', v: '0x0000000000401040' }, { r: 'eflags', v: '0x00000202' },
];

type DbgTab = 'stack' | 'watch' | 'regs' | 'bp' | 'console';
type DbgState = 'idle' | 'running' | 'paused' | 'finished';

export function DebuggerPanel({ theme, language }: Props) {
  const [state, setState]         = useState<DbgState>('idle');
  const [tab, setTab]             = useState<DbgTab>('stack');
  const [frames, setFrames]       = useState<StackFrame[]>([]);
  const [vars, setVars]           = useState<WatchVar[]>([]);
  const [bps, setBps]             = useState<Breakpoint[]>([
    { id: 1, file: 'source.c', line: 12, enabled: true, hitCount: 0 },
  ]);
  const [currentLine, setCurrentLine] = useState<number | null>(null);
  const [consoleLog, setConsoleLog] = useState<string[]>([
    '(gdb) UOC Debugger v1.0 — GDB 14.1 + LLDB 17.0.6',
    '(gdb) Type "run" to start, "help" for commands.',
  ]);
  const [cmd, setCmd] = useState('');
  const [addBpLine, setAddBpLine] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  const processCmd = useCallback((input: string) => {
    const c = input.trim().toLowerCase();
    let out = '';
    if (c === 'run' || c === 'r') {
      setState('paused');
      setFrames(MOCK_FRAMES);
      setVars(MOCK_VARS);
      setCurrentLine(12);
      out = '[Running] Breakpoint 1 at source.c:12\nProgram paused at main() [source.c:12]';
    } else if (c === 'continue' || c === 'c') {
      out = '[Continue] Continuing execution...';
      setState('running');
      setTimeout(() => { setState('finished'); setCurrentLine(null); out = '[Done] Program exited normally.'; }, 800);
    } else if (c === 'next' || c === 'n') {
      setCurrentLine(l => (l ?? 12) + 1);
      out = `[Next] Line ${(currentLine ?? 12) + 1}`;
    } else if (c === 'step' || c === 's') {
      out = '[Step] Stepping into function...';
    } else if (c === 'finish' || c === 'fin') {
      out = '[Finish] Executing until return...';
    } else if (c === 'bt' || c === 'backtrace') {
      out = MOCK_FRAMES.map(f => `  #${f.id}  ${f.addr} in ${f.func} () at ${f.file}:${f.line}`).join('\n');
    } else if (c.startsWith('break') || c.startsWith('b ')) {
      const line = parseInt(c.split(/\s+/)[1] ?? '10');
      setBps(prev => [...prev, { id: prev.length + 1, file: 'source.c', line, enabled: true, hitCount: 0 }]);
      out = `Breakpoint ${bps.length + 1} at source.c:${line}`;
    } else if (c === 'info regs' || c === 'regs') {
      out = REGISTERS.map(r => `  ${r.r.padEnd(8)} = ${r.v}`).join('\n');
    } else if (c === 'quit' || c === 'q') {
      setState('idle'); setFrames([]); setVars([]); setCurrentLine(null);
      out = '[Quit] Debugger session ended.';
    } else if (c === 'help') {
      out = 'Commands: run (r), next (n), step (s), continue (c), finish, bt, break <line>, info regs, print <var>, quit (q)';
    } else if (c.startsWith('print') || c.startsWith('p ')) {
      const varName = c.split(/\s+/).slice(1).join(' ');
      const found = vars.find(v => v.name.startsWith(varName));
      out = found ? `$1 = (${found.type}) ${found.value}` : `No symbol "${varName}" in current context.`;
    } else {
      out = `Unknown command: "${input}". Type "help" for commands.`;
    }
    setConsoleLog(prev => [...prev, `(gdb) ${input}`, out]);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  }, [bps, vars, currentLine]);

  const stateColor = { idle: theme.textMuted, running: theme.warning, paused: theme.primary, finished: theme.secondary }[state];
  const stateLabel = { idle: 'IDLE', running: 'RUNNING', paused: 'PAUSED', finished: 'DONE' }[state];

  const TABS: { id: DbgTab; icon: string; label: string }[] = [
    { id: 'stack',   icon: 'layers',   label: 'Stack' },
    { id: 'watch',   icon: 'visibility',label: 'Watch' },
    { id: 'regs',    icon: 'memory',   label: 'Regs' },
    { id: 'bp',      icon: 'adjust',   label: 'BP' },
    { id: 'console', icon: 'terminal', label: 'GDB' },
  ];

  return (
    <View style={[styles.root, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.bgElevated, borderBottomColor: theme.border }]}>
        <MaterialIcons name="bug-report" size={16} color={theme.error} />
        <Text style={[styles.title, { color: theme.text }]}>Debugger</Text>
        <View style={[styles.statePill, { backgroundColor: stateColor + '22', borderColor: stateColor }]}>
          <Text style={[styles.stateText, { color: stateColor }]}>{stateLabel}</Text>
        </View>
        {currentLine != null && (
          <Text style={[styles.lineInfo, { color: theme.textMuted }]}>Line {currentLine}</Text>
        )}
        {/* Controls */}
        {[
          { icon: 'play-arrow',     tip: 'Run',      onPress: () => processCmd('run') },
          { icon: 'skip-next',      tip: 'Next',     onPress: () => processCmd('next') },
          { icon: 'keyboard-tab',   tip: 'Step In',  onPress: () => processCmd('step') },
          { icon: 'stop',           tip: 'Continue', onPress: () => processCmd('continue') },
          { icon: 'power-settings-new', tip: 'Quit', onPress: () => processCmd('quit') },
        ].map(btn => (
          <Pressable key={btn.tip} onPress={btn.onPress}
            style={[styles.ctrlBtn, { backgroundColor: theme.bgSecondary }]}>
            <MaterialIcons name={btn.icon as any} size={16} color={theme.primary} />
          </Pressable>
        ))}
      </View>

      {/* Sub tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={[styles.tabBar, { borderBottomColor: theme.border }]}>
        {TABS.map(t => (
          <Pressable key={t.id} onPress={() => setTab(t.id)}
            style={[styles.tabBtn, tab === t.id && { borderBottomColor: theme.error }]}>
            <MaterialIcons name={t.icon as any} size={12} color={tab === t.id ? theme.error : theme.textMuted} />
            <Text style={[styles.tabText, { color: tab === t.id ? theme.error : theme.textMuted }]}>{t.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Stack Frames */}
      {tab === 'stack' && (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {frames.length === 0 ? (
            <Text style={[styles.emptyMsg, { color: theme.textMuted }]}>No frames — run the debugger first</Text>
          ) : frames.map(f => (
            <View key={f.id} style={[styles.frameRow, { borderBottomColor: theme.border + '44' }]}>
              <Text style={[styles.frameId, { color: theme.textMuted }]}>#{f.id}</Text>
              <View style={styles.frameInfo}>
                <Text style={[styles.frameFn, { color: theme.primary, fontFamily: FontFamily.mono }]}>{f.func}()</Text>
                <Text style={[styles.frameLoc, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>{f.file}:{f.line}</Text>
              </View>
              <Text style={[styles.frameAddr, { color: theme.secondary, fontFamily: FontFamily.mono }]}>{f.addr}</Text>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Watch Variables */}
      {tab === 'watch' && (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {vars.length === 0 ? (
            <Text style={[styles.emptyMsg, { color: theme.textMuted }]}>No variables — start a debug session</Text>
          ) : vars.map(v => (
            <View key={v.id} style={[styles.varRow, { borderBottomColor: theme.border + '44' }]}>
              <Text style={[styles.varName, { color: v.changed ? theme.warning : theme.text, fontFamily: FontFamily.mono }]}>{v.name}</Text>
              <Text style={[styles.varType, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>{v.type}</Text>
              <Text style={[styles.varVal, { color: v.changed ? theme.warning : theme.string, fontFamily: FontFamily.mono }]}>{v.value}</Text>
              {v.changed && <MaterialIcons name="arrow-upward" size={12} color={theme.warning} />}
            </View>
          ))}
        </ScrollView>
      )}

      {/* Registers */}
      {tab === 'regs' && (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.regsGrid}>
            {REGISTERS.map(r => (
              <View key={r.r} style={[styles.regRow, { borderBottomColor: theme.border + '33' }]}>
                <Text style={[styles.regName, { color: theme.secondary, fontFamily: FontFamily.mono }]}>{r.r}</Text>
                <Text style={[styles.regVal, { color: theme.text, fontFamily: FontFamily.mono }]}>{r.v}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      )}

      {/* Breakpoints */}
      {tab === 'bp' && (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.bpAddRow}>
            <TextInput
              value={addBpLine}
              onChangeText={setAddBpLine}
              placeholder="Line number..."
              placeholderTextColor={theme.textMuted}
              keyboardType="numeric"
              style={[styles.bpInput, { color: theme.text, borderColor: theme.border, backgroundColor: theme.bgElevated, fontFamily: FontFamily.mono }]}
            />
            <Pressable onPress={() => {
              const line = parseInt(addBpLine);
              if (!isNaN(line)) {
                setBps(prev => [...prev, { id: prev.length + 1, file: 'source.c', line, enabled: true, hitCount: 0 }]);
                setAddBpLine('');
              }
            }} style={[styles.bpAddBtn, { backgroundColor: theme.error }]}>
              <MaterialIcons name="add" size={16} color={theme.bg} />
            </Pressable>
          </View>
          {bps.map(bp => (
            <View key={bp.id} style={[styles.bpRow, { borderBottomColor: theme.border + '44' }]}>
              <Pressable onPress={() => setBps(prev => prev.map(b => b.id === bp.id ? {...b, enabled: !b.enabled} : b))}>
                <MaterialIcons name={bp.enabled ? 'adjust' : 'radio-button-unchecked'} size={16}
                  color={bp.enabled ? theme.error : theme.textMuted} />
              </Pressable>
              <View style={styles.bpInfo}>
                <Text style={[styles.bpLoc, { color: theme.text, fontFamily: FontFamily.mono }]}>{bp.file}:{bp.line}</Text>
                <Text style={[styles.bpHit, { color: theme.textMuted }]}>Hits: {bp.hitCount}</Text>
              </View>
              <Pressable onPress={() => setBps(prev => prev.filter(b => b.id !== bp.id))}>
                <MaterialIcons name="close" size={14} color={theme.textMuted} />
              </Pressable>
            </View>
          ))}
        </ScrollView>
      )}

      {/* GDB Console */}
      {tab === 'console' && (
        <>
          <ScrollView ref={scrollRef} style={styles.console} showsVerticalScrollIndicator={false}>
            {consoleLog.map((line, i) => (
              <Text key={i} style={[styles.consoleLine, {
                color: line.startsWith('(gdb) ') ? theme.primary : theme.text,
                fontFamily: FontFamily.mono,
              }]}>{line}</Text>
            ))}
          </ScrollView>
          <View style={[styles.cmdRow, { borderTopColor: theme.border, backgroundColor: theme.bgElevated }]}>
            <Text style={[styles.cmdPrompt, { color: theme.primary, fontFamily: FontFamily.mono }]}>(gdb)</Text>
            <TextInput
              value={cmd}
              onChangeText={setCmd}
              placeholder="run, next, step, bt, print <var>..."
              placeholderTextColor={theme.textMuted}
              style={[styles.cmdInput, { color: theme.text, fontFamily: FontFamily.mono }]}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="send"
              onSubmitEditing={() => { if (cmd.trim()) { processCmd(cmd); setCmd(''); } }}
              blurOnSubmit={false}
            />
            <Pressable onPress={() => { if (cmd.trim()) { processCmd(cmd); setCmd(''); } }}
              style={[styles.cmdSend, { backgroundColor: theme.primary }]}>
              <MaterialIcons name="send" size={14} color={theme.bg} />
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { borderRadius: Radius.md, borderWidth: 1, overflow: 'hidden', marginVertical: 4 },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: Spacing.sm, paddingVertical: 6, borderBottomWidth: 1, flexWrap: 'wrap',
  },
  title: { fontSize: FontSizes.sm, fontWeight: '700' },
  statePill: { borderRadius: Radius.pill, paddingHorizontal: 8, paddingVertical: 2, borderWidth: 1 },
  stateText: { fontSize: 10, fontWeight: '700', fontFamily: FontFamily.mono },
  lineInfo: { fontSize: 10, fontFamily: FontFamily.mono },
  ctrlBtn: { width: 28, height: 28, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  tabBar: { maxHeight: 38, borderBottomWidth: 1 },
  tabBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.md, paddingVertical: 8,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabText: { fontSize: 10, fontWeight: '600' },
  content: { maxHeight: 200 },
  emptyMsg: { textAlign: 'center', padding: Spacing.lg, fontSize: FontSizes.xs },
  frameRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: Spacing.md, paddingVertical: 6, borderBottomWidth: 1,
  },
  frameId: { width: 20, fontSize: FontSizes.xs, fontFamily: FontFamily.mono },
  frameInfo: { flex: 1 },
  frameFn: { fontSize: FontSizes.xs },
  frameLoc: { fontSize: 10 },
  frameAddr: { fontSize: 10 },
  varRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: Spacing.md, paddingVertical: 6, borderBottomWidth: 1,
  },
  varName: { width: 80, fontSize: FontSizes.xs },
  varType: { width: 60, fontSize: 10 },
  varVal: { flex: 1, fontSize: FontSizes.xs },
  regsGrid: {},
  regRow: {
    flexDirection: 'row', paddingHorizontal: Spacing.md,
    paddingVertical: 4, borderBottomWidth: 1,
  },
  regName: { width: 60, fontSize: 10 },
  regVal: { fontSize: 10, flex: 1 },
  bpAddRow: { flexDirection: 'row', gap: 8, padding: Spacing.sm },
  bpInput: {
    flex: 1, borderRadius: Radius.sm, paddingHorizontal: 8, paddingVertical: 6,
    borderWidth: 1, fontSize: FontSizes.xs,
  },
  bpAddBtn: { width: 32, height: 32, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  bpRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: Spacing.md, paddingVertical: 6, borderBottomWidth: 1,
  },
  bpInfo: { flex: 1 },
  bpLoc: { fontSize: FontSizes.xs },
  bpHit: { fontSize: 10 },
  console: { maxHeight: 180, paddingHorizontal: Spacing.sm, paddingTop: Spacing.xs },
  consoleLine: { fontSize: 10, lineHeight: 16 },
  cmdRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: Spacing.sm, paddingVertical: 6, borderTopWidth: 1,
  },
  cmdPrompt: { fontSize: FontSizes.xs },
  cmdInput: { flex: 1, fontSize: FontSizes.xs, paddingVertical: 4 },
  cmdSend: {
    width: 28, height: 28, borderRadius: Radius.sm,
    alignItems: 'center', justifyContent: 'center',
  },
});
