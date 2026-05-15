// Powered by OnSpace.AI
// UOC Terminal — iTerm2-inspired terminal emulator for Debian 13 AMD64
// Features: Multi-session tabs, Split panes, ANSI colors, History, Search, Marks

import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import {
  View, Text, TextInput, ScrollView, Pressable,
  KeyboardAvoidingView, Platform, StyleSheet, Modal, FlatList,
  Dimensions, Animated, Vibration,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { FontSizes, Spacing, Radius, FontFamily } from '@/constants/theme';
import { useSettings } from '@/hooks/useSettings';
import { executeCommand, parseANSI, ANSISpan, TerminalResult } from '@/services/terminalService';

// ── Types ─────────────────────────────────────────────────────────────────────

interface TerminalLine {
  id: number;
  type: 'input' | 'output' | 'system' | 'error' | 'mark';
  spans: ANSISpan[];
  raw: string;
  exitCode?: number;
  durationMs?: number;
  timestamp: Date;
  cwd?: string;
  isMarked?: boolean;
}

interface TerminalSession {
  id: string;
  title: string;
  cwd: string;
  lines: TerminalLine[];
  history: string[];
  historyIndex: number;
  isRunning: boolean;
  profile: string;
  pid: number;
  startTime: Date;
}

type SplitMode = 'single' | 'hsplit' | 'vsplit';
type TerminalProfile = 'bash' | 'zsh' | 'sh' | 'ksh' | 'fish' | 'python3' | 'proot' | 'termux';

// ── Constants ─────────────────────────────────────────────────────────────────

let _lineId = 0;
let _sessionCounter = 1;

const PROFILES: Record<TerminalProfile, { label: string; prompt: string; shell: string; icon: string; color: string }> = {
  bash:    { label: 'bash',       prompt: 'bash-5.2',    shell: '/bin/bash',              icon: 'terminal',    color: '#00ff88' },
  zsh:     { label: 'zsh',        prompt: 'zsh-5.9',     shell: '/bin/zsh',               icon: 'terminal',    color: '#00d4ff' },
  sh:      { label: 'sh',         prompt: 'dash',         shell: '/bin/sh',                icon: 'terminal',    color: '#ffaa00' },
  ksh:     { label: 'ksh',        prompt: 'ksh-2023',    shell: '/bin/ksh',               icon: 'terminal',    color: '#bd93f9' },
  fish:    { label: 'fish',       prompt: 'fish-3.6',    shell: '/usr/bin/fish',          icon: 'terminal',    color: '#50fa7b' },
  python3: { label: 'python3',    prompt: 'python3.11',  shell: 'python3',                icon: 'code',        color: '#3474a7' },
  proot:   { label: 'proot',      prompt: 'proot-debian',shell: 'proot-distro login debian', icon: 'layers',   color: '#ff9f43' },
  termux:  { label: 'termux',     prompt: 'termux-bash', shell: '/data/data/com.termux/files/usr/bin/bash', icon: 'phone-android', color: '#a8ff78' },
};

const KEY_BINDINGS = [
  { key: 'Ctrl+C',   label: 'Interrupt', icon: 'stop' },
  { key: 'Ctrl+D',   label: 'EOF/Exit',  icon: 'exit-to-app' },
  { key: 'Ctrl+L',   label: 'Clear',     icon: 'clear-all' },
  { key: 'Ctrl+Z',   label: 'Suspend',   icon: 'pause' },
  { key: 'Tab',      label: 'Complete',  icon: 'keyboard-tab' },
  { key: '↑',        label: 'Prev',      icon: 'arrow-upward' },
  { key: '↓',        label: 'Next',      icon: 'arrow-downward' },
];

// ── Prompt builder ─────────────────────────────────────────────────────────────

function buildPrompt(session: TerminalSession): ANSISpan[] {
  const profile = PROFILES[session.profile as TerminalProfile] ?? PROFILES.bash;
  const cwd = session.cwd === '/home/uoc' ? '~' : session.cwd;
  return [
    { text: '\x1b[32muoc\x1b[0m', color: '#00ff88', bold: true },
    { text: '@', color: '#888888' },
    { text: 'uoc-debian13', color: '#00d4ff', bold: true },
    { text: ':', color: '#888888' },
    { text: cwd, color: '#61afef', bold: true },
    { text: ' ', color: '#888888' },
    { text: profile.prompt === 'python3.11' ? '>>> ' : '$ ', color: '#00ff88', bold: true },
  ];
}

// ── Create a new session ───────────────────────────────────────────────────────

function createSession(profile: TerminalProfile = 'bash'): TerminalSession {
  const id = `sess-${Date.now()}-${_sessionCounter++}`;
  const prof = PROFILES[profile];
  return {
    id,
    title: `${prof.label} ${_sessionCounter - 1}`,
    cwd: '/opt/uoc',
    lines: [
      {
        id: ++_lineId,
        type: 'system',
        spans: [
          { text: '╔══════════════════════════════════════════════════════╗\n', color: '#00ff88' },
          { text: '║  ', color: '#00ff88' },
          { text: 'UOC Terminal', bold: true, color: '#ffffff' },
          { text: ' — Debian GNU/Linux 13 (trixie) · x86_64        ║\n', color: '#00ff88' },
          { text: '║  ', color: '#00ff88' },
          { text: `Profile: ${prof.label} · Shell: ${prof.shell}`, color: '#888888' },
          { text: '                    ║\n', color: '#00ff88' },
          { text: '╚══════════════════════════════════════════════════════╝', color: '#00ff88' },
        ],
        raw: '',
        timestamp: new Date(),
      },
    ],
    history: [],
    historyIndex: -1,
    isRunning: false,
    profile,
    pid: Math.floor(Math.random() * 65535) + 1000,
    startTime: new Date(),
  };
}

// ── Main Component ─────────────────────────────────────────────────────────────

export default function CLIScreen() {
  const insets = useSafeAreaInsets();
  const { activeTheme, settings } = useSettings();
  const [sessions, setSessions] = useState<TerminalSession[]>(() => [createSession('bash')]);
  const [activeSessionId, setActiveSessionId] = useState<string>(() => sessions[0]?.id ?? '');
  const [splitMode, setSplitMode] = useState<SplitMode>('single');
  const [splitSessionId, setSplitSessionId] = useState<string | null>(null);
  const [focusedPane, setFocusedPane] = useState<'primary' | 'split'>('primary');
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showProfiles, setShowProfiles] = useState(false);
  const [showKeyMap, setShowKeyMap] = useState(false);
  const [showMarks, setShowMarks] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [copyMode, setCopyMode] = useState(false);
  const [selectedText, setSelectedText] = useState('');

  const monoFont = settings.font_family;
  const monoSize = settings.font_size;
  const { width: SW } = Dimensions.get('window');

  // Get active session
  const activeSession = useMemo(
    () => sessions.find(s => s.id === activeSessionId) ?? sessions[0],
    [sessions, activeSessionId],
  );

  const splitSession = useMemo(
    () => splitSessionId ? sessions.find(s => s.id === splitSessionId) : null,
    [sessions, splitSessionId],
  );

  const focusedSession = focusedPane === 'split' && splitSession ? splitSession : activeSession;

  // ── Session management ─────────────────────────────────────────────────────

  const addSession = useCallback((profile: TerminalProfile = 'bash') => {
    const sess = createSession(profile);
    setSessions(prev => [...prev, sess]);
    setActiveSessionId(sess.id);
    setShowProfiles(false);
  }, []);

  const closeSession = useCallback((id: string) => {
    setSessions(prev => {
      const next = prev.filter(s => s.id !== id);
      if (next.length === 0) {
        const newSess = createSession('bash');
        setActiveSessionId(newSess.id);
        return [newSess];
      }
      if (id === activeSessionId) setActiveSessionId(next[next.length - 1].id);
      if (id === splitSessionId) { setSplitSessionId(null); setSplitMode('single'); }
      return next;
    });
  }, [activeSessionId, splitSessionId]);

  const updateSession = useCallback((id: string, updater: (s: TerminalSession) => TerminalSession) => {
    setSessions(prev => prev.map(s => s.id === id ? updater(s) : s));
  }, []);

  // ── Command execution ──────────────────────────────────────────────────────

  const runCommand = useCallback(async (sessionId: string, command: string) => {
    if (!command.trim()) return;

    const session = sessions.find(s => s.id === sessionId);
    if (!session || session.isRunning) return;

    // Add input line
    const inputLine: TerminalLine = {
      id: ++_lineId,
      type: 'input',
      spans: [
        ...buildPrompt(session),
        { text: command, bold: true, color: activeTheme.text },
      ],
      raw: command,
      timestamp: new Date(),
      cwd: session.cwd,
    };

    updateSession(sessionId, s => ({
      ...s,
      isRunning: true,
      lines: [...s.lines, inputLine],
      history: command === s.history[0] ? s.history : [command, ...s.history].slice(0, 500),
      historyIndex: -1,
    }));

    // Handle client-side commands
    if (command.trim() === 'clear' || command.trim() === 'cls') {
      updateSession(sessionId, s => ({ ...s, isRunning: false, lines: [] }));
      return;
    }

    if (command.trim().startsWith('cd ')) {
      const target = command.trim().slice(3).trim();
      const newCwd = target === '~' || target === '/home/uoc' ? '/home/uoc'
        : target === '..' ? session.cwd.split('/').slice(0, -1).join('/') || '/'
        : target.startsWith('/') ? target
        : `${session.cwd}/${target}`.replace(/\/+/g, '/');
      updateSession(sessionId, s => ({
        ...s, isRunning: false, cwd: newCwd,
        lines: [...s.lines],
      }));
      return;
    }

    if (command.trim() === 'exit') {
      closeSession(sessionId);
      return;
    }

    // Execute via edge function
    const result = await executeCommand(command.trim(), session.cwd, sessionId);

    const outputLine: TerminalLine = {
      id: ++_lineId,
      type: result.exitCode === 0 ? 'output' : 'error',
      spans: result.spans,
      raw: result.output,
      exitCode: result.exitCode,
      durationMs: result.durationMs,
      timestamp: new Date(),
    };

    updateSession(sessionId, s => ({
      ...s,
      isRunning: false,
      lines: result.output.trim() ? [...s.lines, outputLine] : [...s.lines],
    }));
  }, [sessions, activeTheme, updateSession, closeSession]);

  // ── Mark management ────────────────────────────────────────────────────────

  const toggleMark = useCallback((sessionId: string, lineId: number) => {
    updateSession(sessionId, s => ({
      ...s,
      lines: s.lines.map(l => l.id === lineId ? { ...l, isMarked: !l.isMarked } : l),
    }));
  }, [updateSession]);

  const marks = useMemo(
    () => activeSession?.lines.filter(l => l.isMarked) ?? [],
    [activeSession],
  );

  // ── Search ─────────────────────────────────────────────────────────────────

  const searchResults = useMemo(() => {
    if (!searchQuery || !activeSession) return [];
    const q = searchQuery.toLowerCase();
    return activeSession.lines.filter(l => l.raw.toLowerCase().includes(q));
  }, [searchQuery, activeSession]);

  // ── Terminal Pane ──────────────────────────────────────────────────────────

  const renderPane = useCallback((session: TerminalSession, isFocused: boolean, paneHeight?: number) => (
    <TerminalPane
      session={session}
      isFocused={isFocused}
      monoFont={monoFont}
      monoSize={monoSize}
      theme={activeTheme}
      searchQuery={showSearch ? searchQuery : ''}
      onRunCommand={(cmd) => runCommand(session.id, cmd)}
      onToggleMark={(lineId) => toggleMark(session.id, lineId)}
      onFocus={() => setFocusedPane(session.id === activeSessionId ? 'primary' : 'split')}
      height={paneHeight}
    />
  ), [monoFont, monoSize, activeTheme, showSearch, searchQuery, runCommand, toggleMark, activeSessionId]);

  const sessionUptime = (sess: TerminalSession) => {
    const ms = Date.now() - sess.startTime.getTime();
    const s = Math.floor(ms / 1000);
    return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m`;
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { paddingTop: insets.top, backgroundColor: activeTheme.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* ── Title bar (iTerm2-style) ───────────────────────────────────────── */}
      <View style={[styles.titleBar, { backgroundColor: activeTheme.bgSecondary, borderBottomColor: activeTheme.border }]}>
        <View style={styles.titleBarLeft}>
          {/* Session tabs */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll}>
            {sessions.map((sess) => {
              const prof = PROFILES[sess.profile as TerminalProfile] ?? PROFILES.bash;
              const isActive = sess.id === activeSessionId;
              return (
                <Pressable key={sess.id}
                  onPress={() => { setActiveSessionId(sess.id); setFocusedPane('primary'); }}
                  style={[
                    styles.sessionTab,
                    { backgroundColor: isActive ? activeTheme.bgElevated : 'transparent',
                      borderBottomColor: isActive ? prof.color : 'transparent' },
                  ]}>
                  <MaterialIcons name={prof.icon as any} size={11} color={isActive ? prof.color : activeTheme.textMuted} />
                  <Text style={[styles.tabTitle, { color: isActive ? activeTheme.text : activeTheme.textMuted }]}>
                    {sess.title}
                  </Text>
                  {sess.isRunning && (
                    <View style={[styles.runningDot, { backgroundColor: prof.color }]} />
                  )}
                  <Pressable onPress={() => closeSession(sess.id)} hitSlop={6}>
                    <MaterialIcons name="close" size={11} color={activeTheme.textMuted} />
                  </Pressable>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* New tab button */}
          <Pressable onPress={() => setShowProfiles(true)}
            style={[styles.newTabBtn, { backgroundColor: activeTheme.bgElevated }]}>
            <MaterialIcons name="add" size={14} color={activeTheme.textMuted} />
          </Pressable>
        </View>

        {/* Title bar actions */}
        <View style={styles.titleBarRight}>
          {/* Status */}
          <View style={[styles.statusDot, {
            backgroundColor: focusedSession.isRunning ? '#ffaa00' : '#00ff88',
          }]} />

          {/* Search */}
          <Pressable onPress={() => { setShowSearch(s => !s); setSearchQuery(''); }} style={styles.tbBtn}>
            <MaterialIcons name="search" size={15} color={showSearch ? activeTheme.primary : activeTheme.textMuted} />
          </Pressable>

          {/* Marks */}
          <Pressable onPress={() => setShowMarks(s => !s)} style={styles.tbBtn}>
            <MaterialIcons name="bookmark" size={15} color={marks.length > 0 ? activeTheme.secondary : activeTheme.textMuted} />
            {marks.length > 0 && (
              <View style={[styles.badge, { backgroundColor: activeTheme.secondary }]}>
                <Text style={styles.badgeText}>{marks.length}</Text>
              </View>
            )}
          </Pressable>

          {/* History */}
          <Pressable onPress={() => setShowHistory(s => !s)} style={styles.tbBtn}>
            <MaterialIcons name="history" size={15} color={activeTheme.textMuted} />
          </Pressable>

          {/* Split */}
          <Pressable onPress={() => {
            if (splitMode === 'single') {
              const newSess = createSession('bash');
              setSessions(prev => [...prev, newSess]);
              setSplitSessionId(newSess.id);
              setSplitMode('hsplit');
            } else {
              setSplitMode('single');
              setSplitSessionId(null);
            }
          }} style={styles.tbBtn}>
            <MaterialIcons
              name={splitMode !== 'single' ? 'view-agenda' : 'vertical-split'}
              size={15} color={splitMode !== 'single' ? activeTheme.primary : activeTheme.textMuted} />
          </Pressable>

          {/* Key map */}
          <Pressable onPress={() => setShowKeyMap(s => !s)} style={styles.tbBtn}>
            <MaterialIcons name="keyboard" size={15} color={activeTheme.textMuted} />
          </Pressable>
        </View>
      </View>

      {/* ── Info bar ─────────────────────────────────────────────────────────── */}
      <View style={[styles.infoBar, { backgroundColor: activeTheme.bgSecondary + 'dd', borderBottomColor: activeTheme.border }]}>
        <MaterialIcons name="folder-open" size={11} color={activeTheme.textMuted} />
        <Text style={[styles.infoText, { color: activeTheme.textMuted, fontFamily: monoFont }]}>
          {focusedSession.cwd}
        </Text>
        <Text style={[styles.infoSep, { color: activeTheme.border }]}>│</Text>
        <MaterialIcons name="terminal" size={11} color={activeTheme.textMuted} />
        <Text style={[styles.infoText, { color: activeTheme.textMuted, fontFamily: monoFont }]}>
          {PROFILES[focusedSession.profile as TerminalProfile]?.prompt ?? 'bash-5.2'}
        </Text>
        <Text style={[styles.infoSep, { color: activeTheme.border }]}>│</Text>
        <Text style={[styles.infoText, { color: activeTheme.textMuted, fontFamily: monoFont }]}>
          pid {focusedSession.pid}
        </Text>
        <Text style={[styles.infoSep, { color: activeTheme.border }]}>│</Text>
        <Text style={[styles.infoText, { color: activeTheme.textMuted, fontFamily: monoFont }]}>
          {sessionUptime(focusedSession)}
        </Text>
        <Text style={[styles.infoSep, { color: activeTheme.border }]}>│</Text>
        <MaterialIcons
          name={focusedSession.isRunning ? 'hourglass-empty' : 'check-circle'}
          size={11} color={focusedSession.isRunning ? '#ffaa00' : '#00ff88'} />
        <View style={{ flex: 1 }} />
        <Text style={[styles.infoText, { color: activeTheme.textMuted, fontFamily: monoFont }]}>
          {settings.terminal_theme} · {monoSize}px
        </Text>
      </View>

      {/* ── Search bar ────────────────────────────────────────────────────────── */}
      {showSearch && (
        <View style={[styles.searchBar, { backgroundColor: activeTheme.bgCard, borderBottomColor: activeTheme.border }]}>
          <MaterialIcons name="search" size={14} color={activeTheme.textMuted} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search in scrollback buffer..."
            placeholderTextColor={activeTheme.textMuted}
            style={[styles.searchInput, { color: activeTheme.text, fontFamily: monoFont, fontSize: monoSize - 1 }]}
            autoCapitalize="none" autoCorrect={false} autoFocus
          />
          {searchQuery.length > 0 && (
            <Text style={[styles.searchCount, { color: activeTheme.textMuted }]}>
              {searchResults.length} matches
            </Text>
          )}
          <Pressable onPress={() => { setShowSearch(false); setSearchQuery(''); }}>
            <MaterialIcons name="close" size={14} color={activeTheme.textMuted} />
          </Pressable>
        </View>
      )}

      {/* ── Key map overlay ─────────────────────────────────────────────────── */}
      {showKeyMap && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          style={[styles.keyMapBar, { backgroundColor: activeTheme.bgElevated, borderBottomColor: activeTheme.border }]}>
          {KEY_BINDINGS.map(k => (
            <View key={k.key} style={styles.keyChip}>
              <Text style={[styles.keyChipKey, { color: activeTheme.primary, fontFamily: monoFont }]}>{k.key}</Text>
              <Text style={[styles.keyChipLabel, { color: activeTheme.textMuted }]}>{k.label}</Text>
            </View>
          ))}
        </ScrollView>
      )}

      {/* ── Marks panel ─────────────────────────────────────────────────────── */}
      {showMarks && marks.length > 0 && (
        <View style={[styles.marksPanel, { backgroundColor: activeTheme.bgCard, borderBottomColor: activeTheme.border }]}>
          <Text style={[styles.marksPanelTitle, { color: activeTheme.secondary }]}>Marks</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {marks.map(m => (
              <View key={m.id} style={[styles.markChip, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.secondary + '44' }]}>
                <MaterialIcons name="bookmark" size={10} color={activeTheme.secondary} />
                <Text style={[styles.markChipText, { color: activeTheme.textMuted, fontFamily: monoFont }]}>
                  {m.raw.slice(0, 30)}{m.raw.length > 30 ? '…' : ''}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* ── History panel ────────────────────────────────────────────────────── */}
      {showHistory && (
        <View style={[styles.historyPanel, { backgroundColor: activeTheme.bgCard, borderBottomColor: activeTheme.border }]}>
          <View style={styles.historyHeader}>
            <Text style={[styles.historyTitle, { color: activeTheme.text }]}>Command History</Text>
            <Pressable onPress={() => setShowHistory(false)}>
              <MaterialIcons name="close" size={14} color={activeTheme.textMuted} />
            </Pressable>
          </View>
          <FlatList
            data={focusedSession.history}
            keyExtractor={(_, i) => String(i)}
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ maxHeight: 36 }}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  setShowHistory(false);
                  runCommand(focusedSession.id, item);
                }}
                style={[styles.historyChip, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.border }]}>
                <Text style={[styles.historyChipText, { color: activeTheme.string, fontFamily: monoFont }]}>{item}</Text>
              </Pressable>
            )}
          />
        </View>
      )}

      {/* ── Terminal pane(s) ─────────────────────────────────────────────────── */}
      <View style={styles.panesContainer}>
        {splitMode === 'single' ? (
          renderPane(activeSession, true)
        ) : splitMode === 'hsplit' ? (
          <>
            <View style={[styles.paneWrapper, { borderRightColor: activeTheme.border, borderRightWidth: 2 }]}>
              {renderPane(activeSession, focusedPane === 'primary')}
            </View>
            <View style={styles.paneWrapper}>
              {splitSession ? renderPane(splitSession, focusedPane === 'split') : null}
            </View>
          </>
        ) : (
          <View style={styles.vsplitContainer}>
            <View style={[styles.vsplitPane, { borderBottomColor: activeTheme.border, borderBottomWidth: 2 }]}>
              {renderPane(activeSession, focusedPane === 'primary', 180)}
            </View>
            <View style={styles.vsplitPane}>
              {splitSession ? renderPane(splitSession, focusedPane === 'split', 180) : null}
            </View>
          </View>
        )}
      </View>

      {/* ── Profile picker modal ─────────────────────────────────────────────── */}
      <Modal visible={showProfiles} transparent animationType="fade">
        <Pressable style={styles.modalOverlay} onPress={() => setShowProfiles(false)}>
          <View style={[styles.profilePicker, { backgroundColor: activeTheme.bgCard, borderColor: activeTheme.border }]}>
            <Text style={[styles.profilePickerTitle, { color: activeTheme.text }]}>New Terminal Session</Text>
            {(Object.entries(PROFILES) as [TerminalProfile, typeof PROFILES['bash']][]).map(([id, prof]) => (
              <Pressable key={id} onPress={() => addSession(id)}
                style={[styles.profileRow, { borderBottomColor: activeTheme.border + '44' }]}>
                <MaterialIcons name={prof.icon as any} size={18} color={prof.color} />
                <View style={styles.profileInfo}>
                  <Text style={[styles.profileName, { color: activeTheme.text }]}>{prof.label}</Text>
                  <Text style={[styles.profileShell, { color: activeTheme.textMuted, fontFamily: monoFont }]}>{prof.shell}</Text>
                </View>
                <View style={[styles.profileColorDot, { backgroundColor: prof.color + '44', borderColor: prof.color }]}>
                  <Text style={[styles.profileColorText, { color: prof.color }]}>{prof.prompt}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TerminalPane — individual terminal pane component
// ─────────────────────────────────────────────────────────────────────────────

interface TerminalPaneProps {
  session: TerminalSession;
  isFocused: boolean;
  monoFont: string;
  monoSize: number;
  theme: any;
  searchQuery: string;
  onRunCommand: (cmd: string) => void;
  onToggleMark: (lineId: number) => void;
  onFocus: () => void;
  height?: number;
}

function TerminalPane({
  session, isFocused, monoFont, monoSize, theme,
  searchQuery, onRunCommand, onToggleMark, onFocus, height,
}: TerminalPaneProps) {
  const [input, setInput] = useState('');
  const [localHistoryIndex, setLocalHistoryIndex] = useState(-1);
  const [inputHistory, setInputHistory] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const insets = useSafeAreaInsets();
  const prof = PROFILES[session.profile as TerminalProfile] ?? PROFILES.bash;

  // Sync local history index with session
  useEffect(() => {
    setInputHistory(session.history);
  }, [session.history]);

  // Auto-scroll on new output
  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  }, [session.lines.length]);

  const handleSubmit = useCallback(() => {
    if (!input.trim()) return;
    const cmd = input.trim();
    setInput('');
    setLocalHistoryIndex(-1);
    onRunCommand(cmd);
  }, [input, onRunCommand]);

  const handleKeyPress = useCallback((key: string) => {
    if (key === 'Ctrl+C') {
      setInput('');
      onRunCommand(''); // interrupt signal
    } else if (key === 'Ctrl+L') {
      onRunCommand('clear');
    } else if (key === 'Ctrl+D') {
      onRunCommand('exit');
    } else if (key === '↑') {
      const newIndex = Math.min(localHistoryIndex + 1, inputHistory.length - 1);
      setLocalHistoryIndex(newIndex);
      setInput(inputHistory[newIndex] ?? input);
    } else if (key === '↓') {
      const newIndex = Math.max(localHistoryIndex - 1, -1);
      setLocalHistoryIndex(newIndex);
      setInput(newIndex === -1 ? '' : inputHistory[newIndex]);
    } else if (key === 'Tab') {
      setShowSuggestions(s => !s);
    }
  }, [localHistoryIndex, inputHistory, input, onRunCommand]);

  // Suggestions based on input
  const suggestions = useMemo(() => {
    if (!input.trim() || input.length < 2) return [];
    const q = input.toLowerCase();
    const allCmds = [
      'ls', 'ls -la', 'ls -l', 'cd', 'pwd', 'cat', 'echo', 'grep', 'find', 'chmod',
      'gcc', 'g++', 'clang', 'clang++', 'python3', 'python3 -m', 'rustc', 'cargo',
      'go build', 'go run', 'javac', 'java', 'gdb', 'lldb', 'gdb -tui',
      'make', 'cmake', 'ninja', 'nasm', 'yasm', 'objdump', 'nm', 'readelf', 'strip',
      'strace', 'ltrace', 'gprof', 'valgrind',
      'git clone', 'git status', 'git add', 'git commit', 'git push', 'git pull',
      'df -h', 'free -h', 'ps aux', 'top', 'uname -a', 'lsb_release -a',
      'which', 'env', 'export', 'unset', 'alias',
      'tar', 'gzip', 'bzip2', 'xz', 'zip', 'unzip',
      'wget', 'curl', 'ssh', 'scp', 'rsync',
      'man', 'info', 'help',
      'uoc --help', 'uoc --version', 'uoc --list-langs', 'uoc --check-prereqs',
      ...session.history,
    ].filter((c, i, a) => a.indexOf(c) === i);
    return allCmds.filter(c => c.toLowerCase().startsWith(q)).slice(0, 8);
  }, [input, session.history]);

  const highlight = (text: string) => {
    if (!searchQuery || !text.toLowerCase().includes(searchQuery.toLowerCase())) return null;
    return true;
  };

  const renderSpans = (spans: ANSISpan[], lineId: number) => (
    <Pressable key={lineId} onLongPress={() => onToggleMark(lineId)}>
      <Text style={[styles.lineText, { fontFamily: monoFont, fontSize: monoSize }]}>
        {spans.map((span, i) => (
          <Text key={i} style={{
            color: span.color ?? theme.text,
            fontWeight: span.bold ? '700' : '400',
            fontStyle: span.italic ? 'italic' : 'normal',
            textDecorationLine: span.underline ? 'underline' : 'none',
            opacity: span.dim ? 0.5 : 1,
            backgroundColor: span.bgColor,
          }}>
            {span.text}
          </Text>
        ))}
      </Text>
    </Pressable>
  );

  const filteredLines = searchQuery
    ? session.lines.filter(l => l.raw.toLowerCase().includes(searchQuery.toLowerCase()))
    : session.lines;

  return (
    <Pressable style={[styles.pane, isFocused && { borderColor: prof.color + '44' }]} onPress={onFocus}>
      {/* Pane focus indicator */}
      {isFocused && <View style={[styles.paneFocusBorder, { backgroundColor: prof.color }]} />}

      {/* Output / scrollback */}
      <ScrollView
        ref={scrollRef}
        style={[styles.output, { backgroundColor: theme.bg }]}
        contentContainerStyle={styles.outputContent}
        showsVerticalScrollIndicator={true}
        indicatorStyle="white"
      >
        {filteredLines.map((line) => (
          <View key={line.id} style={[
            styles.lineRow,
            line.isMarked && { backgroundColor: theme.secondary + '11' },
            !!highlight(line.raw) && { backgroundColor: '#ffaa0022' },
          ]}>
            {line.isMarked && (
              <View style={[styles.markIndicator, { backgroundColor: theme.secondary }]} />
            )}
            {renderSpans(line.spans, line.id)}
            {line.exitCode !== undefined && line.exitCode !== 0 && (
              <Text style={[styles.exitIndicator, { color: theme.error, fontFamily: monoFont }]}>
                {` [exit ${line.exitCode}]`}
              </Text>
            )}
          </View>
        ))}

        {/* Running indicator */}
        {session.isRunning && (
          <View style={styles.runningRow}>
            <Text style={[styles.runningText, { color: '#ffaa00', fontFamily: monoFont, fontSize: monoSize }]}>
              ⠋ running...
            </Text>
          </View>
        )}

        {/* Prompt cursor when idle */}
        {!session.isRunning && (
          <View style={styles.promptRow}>
            {buildPrompt(session).map((span, i) => (
              <Text key={i} style={{
                color: span.color ?? theme.text,
                fontWeight: span.bold ? '700' : '400',
                fontFamily: monoFont,
                fontSize: monoSize,
              }}>
                {span.text}
              </Text>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Autocomplete suggestions */}
      {showSuggestions && suggestions.length > 0 && (
        <View style={[styles.suggestions, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
          {suggestions.map((s, i) => (
            <Pressable key={i} onPress={() => { setInput(s); setShowSuggestions(false); }}
              style={[styles.suggestionItem, { borderBottomColor: theme.border + '44' }]}>
              <MaterialIcons name="chevron-right" size={12} color={theme.textMuted} />
              <Text style={[styles.suggestionText, { color: theme.string, fontFamily: monoFont, fontSize: monoSize - 1 }]}>
                {s}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {/* Quick key bar */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={[styles.quickBar, { backgroundColor: theme.bgSecondary, borderTopColor: theme.border }]}>
        {KEY_BINDINGS.slice(0, 5).map(k => (
          <Pressable key={k.key} onPress={() => handleKeyPress(k.key)}
            style={[styles.quickKey, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
            <Text style={[styles.quickKeyText, { color: prof.color, fontFamily: monoFont }]}>{k.key}</Text>
          </Pressable>
        ))}
        {['↑', '↓'].map(k => (
          <Pressable key={k} onPress={() => handleKeyPress(k)}
            style={[styles.quickKey, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
            <Text style={[styles.quickKeyText, { color: theme.textMuted, fontFamily: monoFont }]}>{k}</Text>
          </Pressable>
        ))}
        <Pressable onPress={() => setShowSuggestions(s => !s)}
          style={[styles.quickKey, { backgroundColor: showSuggestions ? prof.color + '22' : theme.bgElevated, borderColor: showSuggestions ? prof.color : theme.border }]}>
          <Text style={[styles.quickKeyText, { color: showSuggestions ? prof.color : theme.textMuted, fontFamily: monoFont }]}>Tab</Text>
        </Pressable>
      </ScrollView>

      {/* Input row */}
      <View style={[styles.inputRow, { backgroundColor: theme.bgSecondary, borderTopColor: theme.border, paddingBottom: insets.bottom > 0 ? insets.bottom : Spacing.sm }]}>
        {/* Profile indicator */}
        <View style={[styles.profileIndicator, { backgroundColor: prof.color + '22', borderColor: prof.color + '44' }]}>
          <MaterialIcons name={prof.icon as any} size={10} color={prof.color} />
          <Text style={[styles.profileLabel, { color: prof.color }]}>{prof.label}</Text>
        </View>

        <TextInput
          value={input}
          onChangeText={(text) => { setInput(text); setShowSuggestions(false); }}
          onFocus={onFocus}
          style={[styles.inputField, {
            color: theme.text,
            fontFamily: monoFont,
            fontSize: monoSize,
            backgroundColor: theme.bgInput,
            borderColor: isFocused ? prof.color + '44' : theme.border,
          }]}
          placeholder={session.isRunning ? 'Running...' : 'Enter command...'}
          placeholderTextColor={theme.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          returnKeyType="send"
          onSubmitEditing={handleSubmit}
          blurOnSubmit={false}
          editable={!session.isRunning}
          multiline={false}
        />
        <Pressable onPress={handleSubmit} disabled={session.isRunning}
          style={[styles.sendBtn, {
            backgroundColor: session.isRunning ? theme.bgElevated : prof.color,
          }]}>
          {session.isRunning
            ? <MaterialIcons name="hourglass-empty" size={16} color={theme.textMuted} />
            : <MaterialIcons name="send" size={16} color={theme.bg} />}
        </Pressable>
      </View>
    </Pressable>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1 },

  // Title bar
  titleBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.xs, paddingVertical: 4, borderBottomWidth: 1,
    minHeight: 38,
  },
  titleBarLeft:  { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 2 },
  titleBarRight: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  tabsScroll:    { maxHeight: 32 },
  sessionTab: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radius.sm,
    marginRight: 2, borderBottomWidth: 2, borderBottomColor: 'transparent',
    minWidth: 60, maxWidth: 120,
  },
  tabTitle:    { fontSize: 10, fontWeight: '600', flex: 1 },
  runningDot:  { width: 5, height: 5, borderRadius: 3 },
  newTabBtn:   { width: 28, height: 28, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center', marginLeft: 2 },
  statusDot:   { width: 6, height: 6, borderRadius: 3, marginRight: 4 },
  tbBtn:       { padding: 5, position: 'relative' },
  badge: {
    position: 'absolute', top: 1, right: 1,
    width: 12, height: 12, borderRadius: 6, alignItems: 'center', justifyContent: 'center',
  },
  badgeText: { fontSize: 8, fontWeight: '800', color: '#000' },

  // Info bar
  infoBar: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.sm, paddingVertical: 2, borderBottomWidth: 1, minHeight: 22,
  },
  infoText:    { fontSize: 9 },
  infoSep:     { fontSize: 9, opacity: 0.4 },

  // Search bar
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: Spacing.sm, paddingVertical: 6, borderBottomWidth: 1,
  },
  searchInput: { flex: 1, paddingVertical: 2 },
  searchCount: { fontSize: 10 },

  // Key map
  keyMapBar: {
    borderBottomWidth: 1, paddingVertical: 4, paddingHorizontal: 6, maxHeight: 36,
  },
  keyChip: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    marginRight: 12, paddingVertical: 2,
  },
  keyChipKey:   { fontSize: 10, fontWeight: '700' },
  keyChipLabel: { fontSize: 9 },

  // Marks panel
  marksPanel: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: Spacing.sm, paddingVertical: 4, borderBottomWidth: 1,
  },
  marksPanelTitle: { fontSize: 10, fontWeight: '700', width: 40 },
  markChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: Radius.pill, paddingHorizontal: 6, paddingVertical: 2,
    borderWidth: 1, marginRight: 6,
  },
  markChipText: { fontSize: 10 },

  // History panel
  historyPanel: {
    borderBottomWidth: 1, paddingVertical: 4, paddingHorizontal: Spacing.sm,
  },
  historyHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  historyTitle: { fontSize: 10, fontWeight: '700' },
  historyChip: {
    borderRadius: Radius.sm, paddingHorizontal: 8, paddingVertical: 3,
    marginRight: 6, borderWidth: 1,
  },
  historyChipText: { fontSize: 10 },

  // Panes
  panesContainer: { flex: 1, flexDirection: 'row' },
  paneWrapper:    { flex: 1 },
  vsplitContainer:{ flex: 1, flexDirection: 'column' },
  vsplitPane:     { flex: 1 },
  pane:           { flex: 1, borderWidth: 1, borderColor: 'transparent' },
  paneFocusBorder:{ height: 2, width: '100%' },

  // Output
  output:        { flex: 1 },
  outputContent: { padding: Spacing.sm, paddingBottom: Spacing.md },
  lineRow:       { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 1 },
  lineText:      { lineHeight: 20, flex: 1 },
  markIndicator: { width: 3, height: '100%', marginRight: 4, borderRadius: 2 },
  exitIndicator: { fontSize: 10, alignSelf: 'center' },
  runningRow:    { paddingVertical: 4 },
  runningText:   { lineHeight: 20 },
  promptRow:     { flexDirection: 'row', flexWrap: 'wrap', paddingVertical: 2 },

  // Autocomplete suggestions
  suggestions: {
    position: 'absolute', bottom: 100, left: 0, right: 0,
    borderTopWidth: 1, borderBottomWidth: 1,
    maxHeight: 180, zIndex: 100,
  },
  suggestionItem: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: Spacing.sm, paddingVertical: 6, borderBottomWidth: 1,
  },
  suggestionText: { flex: 1 },

  // Quick bar
  quickBar: {
    borderTopWidth: 1, paddingVertical: 4, paddingHorizontal: Spacing.xs, maxHeight: 36,
  },
  quickKey: {
    borderRadius: Radius.sm, paddingHorizontal: 7, paddingVertical: 3,
    marginRight: 4, borderWidth: 1,
  },
  quickKeyText: { fontSize: 10, fontWeight: '700' },

  // Input row
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.sm, paddingTop: Spacing.xs,
    borderTopWidth: 1, gap: 6,
  },
  profileIndicator: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    borderRadius: Radius.sm, paddingHorizontal: 5, paddingVertical: 2, borderWidth: 1,
  },
  profileLabel: { fontSize: 9, fontWeight: '700' },
  inputField: {
    flex: 1, borderRadius: Radius.sm, paddingHorizontal: Spacing.sm,
    paddingVertical: Platform.OS === 'ios' ? 8 : 5, borderWidth: 1,
  },
  sendBtn: {
    width: 34, height: 34, borderRadius: Radius.sm,
    alignItems: 'center', justifyContent: 'center',
  },

  // Profile picker modal
  modalOverlay: {
    flex: 1, backgroundColor: '#00000088', justifyContent: 'center', alignItems: 'center',
  },
  profilePicker: {
    width: 300, borderRadius: Radius.lg, borderWidth: 1, overflow: 'hidden',
  },
  profilePickerTitle: {
    fontSize: FontSizes.base, fontWeight: '700',
    padding: Spacing.md, borderBottomWidth: 1, borderBottomColor: '#ffffff11',
  },
  profileRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: Spacing.md, borderBottomWidth: 1,
  },
  profileInfo:    { flex: 1 },
  profileName:    { fontSize: FontSizes.sm, fontWeight: '600' },
  profileShell:   { fontSize: 10, marginTop: 2 },
  profileColorDot:{ borderRadius: Radius.sm, paddingHorizontal: 6, paddingVertical: 2, borderWidth: 1 },
  profileColorText:{ fontSize: 9, fontWeight: '700' },
});
