
// Powered by OnSpace.AI
// GUI Mode — Full compiler with Emulate/Simulate/Test/Real execution modes + Auto/Semi/Manual pipeline
import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, ScrollView, Pressable, Switch, StyleSheet, Platform
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { FontSizes, Spacing, Radius, FontFamily } from '@/constants/theme';
import { useCompiler } from '@/hooks/useCompiler';
import type { ExecutionMode, ExecutionModeAuto } from '@/hooks/useCompiler';
import { useSettings } from '@/hooks/useSettings';
import { useHistory } from '@/hooks/useHistory';
import {
  LanguageCard, ModeSelector, TerminalOutput, Badge, SectionHeader,
  CodeEditor, LSPPanel, CrossCompileWizard, CrossCompileConfig,
  TestRunner, DebuggerPanel, FileBrowser, MakefileBuilder,
  AICodePanel, SnippetsPanel,
} from '@/components';
import { ARCH_TARGETS, OPTIMIZATION_FLAGS, LANGUAGE_CATEGORIES } from '@/constants/config';

// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

type PanelTab = 'compile' | 'ai' | 'snippets' | 'test' | 'debug' | 'files' | 'makefile';

const EXECUTION_MODES: { id: ExecutionMode; label: string; icon: string; desc: string; color: string }[] = [
  { id: 'simulate', label: 'Simulate',  icon: 'play-circle-outline', desc: 'Dry run — no output', color: '#61afef' },
  { id: 'emulate',  label: 'Emulate',   icon: 'computer',             desc: 'QEMU emu', color: '#ffb86c' },
  { id: 'test',     label: 'Test',      icon: 'science',              desc: 'Test suite', color: '#50fa7b' },
  { id: 'real',     label: 'Real',      icon: 'bolt',                  desc: 'Full compile', color: '#00ff88' },
];

const EXEC_AUTO: { id: ExecutionModeAuto; label: string; icon: string }[] = [
  { id: 'auto',   label: 'Auto',      icon: 'auto-fix-high' },
  { id: 'semi',   label: 'Semi-Auto', icon: 'tune' },
  { id: 'manual', label: 'Manual',    icon: 'terminal' },
];

async function scheduleCompileNotification(success: boolean, lang: string, durationMs: number) {
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    await Notifications.scheduleNotificationAsync({
      content: {
        title: success ? 'Compilation succeeded' : 'Compilation failed',
        body: `${lang} · ${durationMs}ms · ${success ? 'Exit 0' : 'Exit 1'}`,
        data: { success, lang },
      },
      trigger: null,
    });
  } catch { /* not critical */ }
}

export default function GUIScreen() {
  const insets = useSafeAreaInsets();
  const compiler = useCompiler();
  const { activeTheme, settings } = useSettings();
  const { addRecord } = useHistory();
  const [showWizard, setShowWizard]   = useState(false);
  const [crossConfig, setCrossConfig] = useState<CrossCompileConfig | null>(null);
  const [panel, setPanel]             = useState<PanelTab>('compile');
  const [langCategory, setLangCategory] = useState('All');
  const [notifEnabled, setNotifEnabled] = useState(false);

  useEffect(() => {
    Notifications.getPermissionsAsync().then(({ status }) => setNotifEnabled(status === 'granted'));
  }, []);

  const filteredLangs = langCategory === 'All'
    ? compiler.languages
    : compiler.languages.filter(l => l.category === langCategory);

  const handleCompile = useCallback(async () => { await compiler.runCompile(); }, [compiler]);

  useEffect(() => {
    if (compiler.result && !compiler.isCompiling) {
      const r = compiler.result;
      addRecord({
        language: compiler.selectedLang.id,
        language_name: compiler.selectedLang.name,
        version: compiler.selectedVersion,
        mode: compiler.mode,
        source_code: compiler.sourceCode,
        command_line: r.commandLine,
        stdout: r.stdout,
        exit_code: r.exitCode,
        duration_ms: r.durationMs,
        arch_target: crossConfig ? crossConfig.target : compiler.archTarget,
        optimization: compiler.optimization,
        success: r.success,
      });
      if (notifEnabled) scheduleCompileNotification(r.success, compiler.selectedLang.name, r.durationMs);
    }
  }, [compiler.result, compiler.isCompiling]);

  const applyWizardConfig = useCallback((config: CrossCompileConfig) => {
    setCrossConfig(config);
    compiler.setArchTarget(config.target);
    compiler.setExtraFlags(config.extraFlags);
  }, [compiler]);

  const PANELS: { id: PanelTab; label: string; icon: string }[] = [
    { id: 'compile',  label: 'Compile',  icon: 'code' },
    { id: 'ai',       label: 'AI',       icon: 'auto-fix-high' },
    { id: 'snippets', label: 'Snippets', icon: 'bookmark' },
    { id: 'test',     label: 'Tests',    icon: 'science' },
    { id: 'debug',    label: 'Debug',    icon: 'bug-report' },
    { id: 'files',    label: 'Files',    icon: 'folder-open' },
    { id: 'makefile', label: 'Build',    icon: 'build' },
  ];

  // Compute compile button label/icon based on execution mode
  const execBtnLabel = compiler.isCompiling
    ? (compiler.executionMode === 'simulate' ? 'Simulating...'
      : compiler.executionMode === 'emulate' ? 'Emulating...'
      : compiler.executionMode === 'test' ? 'Testing...'
      : 'Compiling...')
    : (compiler.executionMode === 'simulate' ? 'Simulate'
      : compiler.executionMode === 'emulate' ? 'Emulate'
      : compiler.executionMode === 'test' ? 'Run Tests'
      : 'Compile & Run');

  const execBtnIcon = compiler.isCompiling ? 'hourglass-empty'
    : compiler.executionMode === 'simulate' ? 'play-circle-outline'
    : compiler.executionMode === 'emulate' ? 'computer'
    : compiler.executionMode === 'test' ? 'science'
    : 'play-circle-filled';

  const execColor = EXECUTION_MODES.find(m => m.id === compiler.executionMode)?.color ?? activeTheme.primary;

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: activeTheme.bg }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: activeTheme.bgSecondary, borderBottomColor: activeTheme.border }]}>
        <View style={styles.headerLeft}>
          <MaterialIcons name="code" size={22} color={activeTheme.primary} />
          <Text style={[styles.title, { color: activeTheme.primary }]}>UOC</Text>
          <Badge label="v1.0.0" color={activeTheme.secondary} small />
          <View style={[styles.modeBadge, {
            backgroundColor: compiler.result?.real ? '#00ff88' + '22' : activeTheme.bgElevated,
            borderColor: execColor + '66',
          }]}>
            <MaterialIcons name={execBtnIcon as any} size={10} color={compiler.result?.real ? '#00ff88' : execColor} />
            <Text style={[styles.modeBadgeText, { color: compiler.result?.real ? '#00ff88' : execColor }]}>
              {compiler.result?.real ? 'REAL' : compiler.executionMode.toUpperCase()}
            </Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <Pressable onPress={async () => {
            const { status } = await Notifications.requestPermissionsAsync();
            setNotifEnabled(status === 'granted');
          }}
            style={[styles.iconBtn, { backgroundColor: notifEnabled ? activeTheme.secondary + '22' : activeTheme.bgElevated }]}>
            <MaterialIcons name={notifEnabled ? 'notifications-active' : 'notifications-off'} size={14}
              color={notifEnabled ? activeTheme.secondary : activeTheme.textMuted} />
          </Pressable>
          <View style={styles.toggleRow}>
            <Text style={[styles.toggleLabel, { color: activeTheme.textMuted }]}>LSP</Text>
            <Switch value={compiler.lspMode} onValueChange={compiler.setLspMode}
              trackColor={{ false: activeTheme.bgElevated, true: activeTheme.secondary + '66' }}
              thumbColor={compiler.lspMode ? activeTheme.secondary : activeTheme.textMuted}
              style={{ transform: [{ scaleX: 0.7 }, { scaleY: 0.7 }] }} />
          </View>
          <View style={styles.toggleRow}>
            <Text style={[styles.toggleLabel, { color: activeTheme.textMuted }]}>-v</Text>
            <Switch value={compiler.verbose} onValueChange={compiler.setVerbose}
              trackColor={{ false: activeTheme.bgElevated, true: activeTheme.primary + '66' }}
              thumbColor={compiler.verbose ? activeTheme.primary : activeTheme.textMuted}
              style={{ transform: [{ scaleX: 0.7 }, { scaleY: 0.7 }] }} />
          </View>
        </View>
      </View>

      {/* Panel tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={[styles.panelTabBar, { backgroundColor: activeTheme.bgSecondary, borderBottomColor: activeTheme.border }]}>
        {PANELS.map(p => (
          <Pressable key={p.id} onPress={() => setPanel(p.id)}
            style={[styles.panelTab, panel === p.id && { borderBottomColor: activeTheme.primary, backgroundColor: activeTheme.primary + '11' }]}>
            <MaterialIcons name={p.icon as any} size={13}
              color={panel === p.id ? activeTheme.primary : activeTheme.textMuted} />
            <Text style={[styles.panelTabText, { color: panel === p.id ? activeTheme.primary : activeTheme.textMuted }]}>
              {p.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* ── COMPILE PANEL ─────────────────────────────────────────────────── */}
      {panel === 'compile' && (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

          {/* Compile Mode (source-level) */}
          <SectionHeader title="Compile Mode" subtitle="Source-level: Auto · Semi · Manual" />
          <ModeSelector selected={compiler.mode} onSelect={compiler.setMode} />

          {/* ── EXECUTION MODE ─────────────────────────────────────────────── */}
          <SectionHeader title="Execution Mode"
            subtitle="How to run — Simulate · Emulate · Test · Real" />

          {/* Auto / Semi / Manual pipeline */}
          <View style={styles.execAutoRow}>
            {EXEC_AUTO.map(m => (
              <Pressable key={m.id} onPress={() => compiler.setExecutionModeAuto(m.id)}
                style={[styles.execAutoBtn,
                  { backgroundColor: compiler.executionModeAuto === m.id ? activeTheme.primary + '22' : activeTheme.bgElevated,
                    borderColor: compiler.executionModeAuto === m.id ? activeTheme.primary : activeTheme.border }]}>
                <MaterialIcons name={m.icon as any} size={12}
                  color={compiler.executionModeAuto === m.id ? activeTheme.primary : activeTheme.textMuted} />
                <Text style={[styles.execAutoLabel, { color: compiler.executionModeAuto === m.id ? activeTheme.primary : activeTheme.textMuted }]}>
                  {m.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Simulate / Emulate / Test / Real */}
          <View style={styles.execModeRow}>
            {EXECUTION_MODES.map(m => (
              <Pressable key={m.id}
                onPress={() => {
                  compiler.setExecutionMode(m.id);
                  if (compiler.executionModeAuto === 'auto') compiler.setExecutionModeAuto('manual');
                }}
                style={[styles.execModeBtn,
                  { backgroundColor: compiler.executionMode === m.id ? m.color + '22' : activeTheme.bgElevated,
                    borderColor: compiler.executionMode === m.id ? m.color : activeTheme.border }]}>
                <MaterialIcons name={m.icon as any} size={18}
                  color={compiler.executionMode === m.id ? m.color : activeTheme.textMuted} />
                <Text style={[styles.execModeBtnLabel, { color: compiler.executionMode === m.id ? m.color : activeTheme.textMuted }]}>
                  {m.label}
                </Text>
                <Text style={[styles.execModeBtnDesc, { color: activeTheme.textMuted }]}>{m.desc}</Text>
              </Pressable>
            ))}
          </View>

          {/* Execution mode info banner */}
          {compiler.executionMode !== 'real' && (
            <View style={[styles.execBanner, {
              backgroundColor: execColor + '12',
              borderColor: execColor + '44',
            }]}>
              <MaterialIcons name={execBtnIcon as any} size={13} color={execColor} />
              <Text style={[styles.execBannerText, { color: execColor }]}>
                {compiler.executionMode === 'simulate'
                  ? 'Simulate — Dry run. Analyzes code without real compilation. No output files created.'
                  : compiler.executionMode === 'emulate'
                  ? 'Emulate — QEMU user-mode. Runs binary in software without real target hardware.'
                  : 'Test — Compiles code and runs full test suite (CUnit/pytest/cargo test/go test…)'}
              </Text>
            </View>
          )}

          {/* Language */}
          <SectionHeader title="Language"
            subtitle={`${compiler.selectedLang.name} · ${compiler.selectedVersion} · ${compiler.selectedLang.category}`} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
            {LANGUAGE_CATEGORIES.map(cat => (
              <Pressable key={cat} onPress={() => setLangCategory(cat)}
                style={[styles.catChip,
                  { backgroundColor: langCategory === cat ? activeTheme.secondary + '22' : activeTheme.bgElevated,
                    borderColor: langCategory === cat ? activeTheme.secondary : activeTheme.border }]}>
                <Text style={[styles.catChipText, { color: langCategory === cat ? activeTheme.secondary : activeTheme.textMuted }]}>
                  {cat}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
            {filteredLangs.map(lang => (
              <LanguageCard key={lang.id} lang={lang}
                selected={compiler.selectedLang.id === lang.id}
                onPress={() => compiler.selectLanguage(lang)} />
            ))}
          </ScrollView>

          {compiler.mode !== 'auto' && (
            <>
              <SectionHeader title="Standard / Version" />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
                {compiler.selectedLang.versions.map(v => (
                  <Pressable key={v} onPress={() => compiler.setVersion(v)}
                    style={[styles.chip, {
                      backgroundColor: compiler.selectedVersion === v ? activeTheme.primary + '22' : activeTheme.bgElevated,
                      borderColor: compiler.selectedVersion === v ? activeTheme.primary : activeTheme.border,
                    }]}>
                    <Text style={[styles.chipText, { color: compiler.selectedVersion === v ? activeTheme.primary : activeTheme.textMuted }]}>
                      {v}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </>
          )}

          {compiler.mode === 'manual' && (
            <>
              <SectionHeader title="Optimization" />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
                {OPTIMIZATION_FLAGS.map(f => (
                  <Pressable key={f.id} onPress={() => compiler.setOptimization(f.id)}
                    style={[styles.chip, {
                      backgroundColor: compiler.optimization === f.id ? activeTheme.primary + '22' : activeTheme.bgElevated,
                      borderColor: compiler.optimization === f.id ? activeTheme.primary : activeTheme.border,
                    }]}>
                    <Text style={[styles.chipText, { color: compiler.optimization === f.id ? activeTheme.primary : activeTheme.textMuted }]}>
                      {f.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </>
          )}

          {compiler.mode !== 'auto' && (
            <>
              <SectionHeader title="Target Architecture"
                right={
                  <Pressable onPress={() => setShowWizard(true)}
                    style={[styles.wizardBtn, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.border }]}>
                    <MaterialIcons name="swap-horiz" size={13} color={activeTheme.secondary} />
                    <Text style={[styles.wizardBtnText, { color: activeTheme.secondary }]}>Wizard</Text>
                  </Pressable>
                }
              />
              {crossConfig ? (
                <View style={[styles.crossBanner, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.secondary + '44' }]}>
                  <MaterialIcons name="swap-horiz" size={13} color={activeTheme.secondary} />
                  <Text style={[styles.crossBannerText, { flex: 1, color: activeTheme.secondary }]}>
                    Cross: {crossConfig.targetLabel} · {crossConfig.triple} · {crossConfig.libc}
                  </Text>
                  <Pressable onPress={() => { setCrossConfig(null); compiler.setArchTarget('native'); compiler.setExtraFlags(''); }}>
                    <MaterialIcons name="close" size={13} color={activeTheme.textMuted} />
                  </Pressable>
                </View>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
                  {ARCH_TARGETS.map(t => (
                    <Pressable key={t.id} onPress={() => compiler.setArchTarget(t.id)}
                      style={[styles.chip, {
                        backgroundColor: compiler.archTarget === t.id ? activeTheme.secondary + '22' : activeTheme.bgElevated,
                        borderColor: compiler.archTarget === t.id ? activeTheme.secondary : activeTheme.border,
                      }]}>
                      <Text style={[styles.chipText, { color: compiler.archTarget === t.id ? activeTheme.secondary : activeTheme.textMuted }]}>
                        {t.label}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              )}
            </>
          )}

          {/* Source Code */}
          <SectionHeader title="Source Code"
            subtitle={`${compiler.selectedLang.name} · ${settings.font_family} ${settings.font_size}px`} />
          <CodeEditor
            value={compiler.sourceCode}
            language={compiler.selectedLang.id}
            theme={activeTheme}
            fontSize={settings.font_size}
            fontFamily={settings.font_family}
            onChange={compiler.setSourceCode}
            height={320}
          />

          {/* LSP Diagnostics */}
          <SectionHeader title="Diagnostics" subtitle="Language Server Protocol" />
          <LSPPanel diagnostics={compiler.result?.lspDiagnostics ?? []} isActive={compiler.lspMode} />

          {/* COMPILE / EMULATE / SIMULATE / TEST BUTTON */}
          <Pressable onPress={handleCompile} disabled={compiler.isCompiling}
            style={({ pressed }) => [
              styles.compileBtn,
              { backgroundColor: compiler.isCompiling ? activeTheme.bgElevated : execColor },
              pressed && { opacity: 0.85 },
            ]}>
            <MaterialIcons name={execBtnIcon as any} size={22}
              color={compiler.isCompiling ? activeTheme.textMuted : activeTheme.bg} />
            <Text style={[styles.compileBtnText, { color: compiler.isCompiling ? activeTheme.textMuted : activeTheme.bg }]}>
              {execBtnLabel}
            </Text>
            {compiler.result?.real && (
              <View style={[styles.realTag, { backgroundColor: '#00ff88' + '33' }]}>
                <Text style={[styles.realTagText, { color: '#00ff88' }]}>REAL</Text>
              </View>
            )}
            {compiler.executionMode !== 'real' && !compiler.isCompiling && (
              <View style={[styles.realTag, { backgroundColor: execColor + '33' }]}>
                <Text style={[styles.realTagText, { color: execColor }]}>
                  {compiler.executionMode.toUpperCase()}
                </Text>
              </View>
            )}
          </Pressable>

          {/* Test Results (when in test mode) */}
          {compiler.result?.testResults && compiler.result.testResults.length > 0 && (
            <View style={[styles.testResults, { backgroundColor: activeTheme.bgCard, borderColor: activeTheme.border }]}>
              <View style={[styles.testResultsHeader, { borderBottomColor: activeTheme.border }]}>
                <MaterialIcons name="science" size={14} color="#50fa7b" />
                <Text style={[styles.testResultsTitle, { flex: 1, fontSize: FontSizes.xs, fontWeight: '700' }]}>
                  Tests: {compiler.result.testResults.filter(t => t.passed).length}/{compiler.result.testResults.length} passed
                </Text>
                <View style={[styles.testSummaryPill, {
                  backgroundColor: compiler.result.testResults.every(t => t.passed) ? '#50fa7b' + '22' : '#ff5555' + '22',
                }]}>
                  <Text style={[styles.testSummaryText, {
                    color: compiler.result.testResults.every(t => t.passed) ? '#50fa7b' : '#ff5555',
                  }]}>
                    {compiler.result.testResults.every(t => t.passed) ? 'ALL PASS' : 'SOME FAIL'}
                  </Text>
                </View>
              </View>
              {compiler.result.testResults.map((t, i) => (
                <View key={i} style={[styles.testRow, { borderBottomColor: activeTheme.border + '44' }]}>
                  <MaterialIcons name={t.passed ? 'check-circle' : 'cancel'} size={13}
                    color={t.passed ? '#50fa7b' : '#ff5555'} />
                  <Text style={[styles.testName, { flex: 1, fontSize: 11, fontFamily: FontFamily.mono }]}>{t.name}</Text>
                  <Text style={[styles.testDuration, { color: activeTheme.textMuted, fontFamily: FontFamily.mono }]}>
                    {t.durationMs}ms
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Output — resizable draggable terminal */}
          <OutputTerminal
            result={compiler.result}
            isCompiling={compiler.isCompiling}
            theme={activeTheme}
            monoFont={settings.font_family}
            monoSize={settings.font_size}
          />

          {/* Simulation / Emulation notes */}
          {compiler.result?.simulationNotes && (
            <View style={[styles.simNotes, { backgroundColor: activeTheme.bgCard, borderColor: activeTheme.border }]}>
              <MaterialIcons name="info-outline" size={13} color={activeTheme.textMuted} />
              <Text style={[styles.simNotesText, { flex: 1, color: activeTheme.textMuted, fontFamily: FontFamily.mono }]}>
                {compiler.result.simulationNotes}
              </Text>
            </View>
          )}
        </ScrollView>
      )}

      {/* ── AI PANEL ─────────────────────────────────────────────────────── */}
      {panel === 'ai' && (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <SectionHeader title="Code Intelligence"
            subtitle="Local (no credits) or AI (opt-in) — Clean · Pseudo · Improve · Revise · Explain…" />
          <AICodePanel
            theme={activeTheme}
            sourceCode={compiler.sourceCode}
            language={compiler.selectedLang.id}
            languageName={compiler.selectedLang.name}
            onApplyCode={compiler.setSourceCode}
          />
        </ScrollView>
      )}

      {/* ── SNIPPETS ─────────────────────────────────────────────────────── */}
      {panel === 'snippets' && (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <SectionHeader title="Code Snippets" subtitle="Save, share, and import code" />
          <SnippetsPanel
            theme={activeTheme}
            sourceCode={compiler.sourceCode}
            language={compiler.selectedLang.id}
            languageName={compiler.selectedLang.name}
            onLoadSnippet={(code, lang) => {
              compiler.setSourceCode(code);
              const l = compiler.languages.find(x => x.id === lang);
              if (l) compiler.selectLanguage(l);
              setPanel('compile');
            }}
          />
        </ScrollView>
      )}

      {/* ── TEST PANEL ───────────────────────────────────────────────────── */}
      {panel === 'test' && (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <SectionHeader title="Test Runner"
            subtitle={`${compiler.selectedLang.name} · ${compiler.selectedLang.testFramework ?? 'auto-detect'}`} />
          <TestRunner language={compiler.selectedLang.id} sourceCode={compiler.sourceCode} theme={activeTheme} />
        </ScrollView>
      )}

      {/* ── DEBUGGER ─────────────────────────────────────────────────────── */}
      {panel === 'debug' && (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollEnabled={false}>
          <SectionHeader title="Debugger" subtitle="GDB 14.1 · LLDB 17.0.6 · Emulate / Real" />
          <DebuggerPanel theme={activeTheme} language={compiler.selectedLang.id} />
          {compiler.selectedLang.lspServer && (
            <View style={[styles.infoBox, { backgroundColor: activeTheme.bgCard, borderColor: activeTheme.border }]}>
              <MaterialIcons name="wifi" size={14} color={activeTheme.secondary} />
              <Text style={[styles.infoText, { color: activeTheme.textMuted }]}>
                LSP Server: {compiler.selectedLang.lspServer}
              </Text>
            </View>
          )}
        </ScrollView>
      )}

      {/* ── FILE BROWSER ─────────────────────────────────────────────────── */}
      {panel === 'files' && (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <SectionHeader title="File Browser" subtitle="/opt/uoc virtual filesystem" />
          <FileBrowser
            theme={activeTheme}
            onOpenInEditor={(content) => { compiler.setSourceCode(content); setPanel('compile'); }}
          />
        </ScrollView>
      )}

      {/* ── MAKEFILE / BUILD GENERATOR ───────────────────────────────────── */}
      {panel === 'makefile' && (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <SectionHeader title="Build System Generator" subtitle="Makefile · CMake · Meson · Cargo · Gradle" />
          <MakefileBuilder theme={activeTheme} language={compiler.selectedLang.id} />
        </ScrollView>
      )}

      <CrossCompileWizard
        visible={showWizard}
        onClose={() => setShowWizard(false)}
        onApply={applyWizardConfig}
      />
    </View>
  );
}

// ── Output Terminal with resize handle ───────────────────────────────────────
function OutputTerminal({ result, isCompiling, theme, monoFont, monoSize }: {
  result: any; isCompiling: boolean; theme: any; monoFont: string; monoSize: number;
}) {
  const [height, setHeight] = React.useState(280);
  const [dragging, setDragging] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const scrollRef = React.useRef<ScrollView>(null);

  React.useEffect(() => {
    if (result) setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [result]);

  const subtitle = result
    ? `${result.executionMode ?? 'real'} · Exit ${result.exitCode} · ${result.durationMs}ms · ${result.compilerUsed ?? 'uoc'}${result.real ? ' · REAL' : ''}`
    : 'Ready';

  const outputText = result
    ? [result.commandLine, result.stdout, result.stderr].filter(Boolean).join('\n').trim()
    : '';

  const lines: string[] = outputText ? outputText.split('\n') : [];

  return (
    <View style={outputStyles.container}>
      <View style={[outputStyles.header, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
        <MaterialIcons name="terminal" size={13} color={result?.success ? '#00ff88' : result ? '#ff5555' : theme.textMuted} />
        <Text style={[outputStyles.headerTitle, { color: theme.text }]}>Output</Text>
        <Text style={[outputStyles.headerSub, { color: theme.textMuted, fontFamily: FontFamily.mono }]} numberOfLines={1}>
          {subtitle}
        </Text>
        {result?.real && (
          <View style={[outputStyles.realPill, { backgroundColor: '#00ff88' + '22' }]}>
            <Text style={[outputStyles.realPillText, { color: '#00ff88' }]}>REAL</Text>
          </View>
        )}
        {outputText.length > 0 && (
          <Pressable onPress={() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }}
            style={outputStyles.copyBtn}>
            <MaterialIcons name={copied ? 'check' : 'content-copy'} size={13} color={theme.textMuted} />
          </Pressable>
        )}
        <View style={styles.row}>
          <Pressable onPress={() => setHeight(h => Math.max(120, h - 60))} style={outputStyles.sizeBtn}>
            <MaterialIcons name="remove" size={13} color={theme.textMuted} />
          </Pressable>
          <Pressable onPress={() => setHeight(h => Math.min(700, h + 60))} style={outputStyles.sizeBtn}>
            <MaterialIcons name="add" size={13} color={theme.textMuted} />
          </Pressable>
        </View>
      </View>

      <View style={[outputStyles.body, { height, backgroundColor: theme.bg, borderColor: theme.border }]}>
        <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={outputStyles.content}
          showsVerticalScrollIndicator={true} indicatorStyle="white">
          {isCompiling ? (
            <View style={outputStyles.loadingRow}>
              <Text style={[outputStyles.loadingText, { color: '#ffaa00', fontFamily: monoFont, fontSize: monoSize }]}>
                ⠋ Compiling...
              </Text>
            </View>
          ) : lines.length > 0 ? lines.map((line, i) => {
            const isErr = line.toLowerCase().includes('error') || line.toLowerCase().includes('fatal');
            const isWarn = line.toLowerCase().includes('warning') || line.toLowerCase().includes('warn');
            const isCmd = line.startsWith('$') || line.startsWith('#') || line.startsWith('>');
            const isOk = line.startsWith('// UOC') || line.includes('OK') || line.includes('success');
            return (
              <Text key={i} style={[outputStyles.line, {
                fontFamily: monoFont, fontSize: monoSize,
                color: isErr ? '#ff5555' : isWarn ? '#ffaa00' : isCmd ? '#00d4ff' : isOk ? '#00ff88' : theme.text,
              }]}>
                {line}
              </Text>
            );
          }) : (
            <Text style={[outputStyles.placeholder, { color: theme.textMuted, fontFamily: monoFont, fontSize: monoSize }]}>
              {'// Output appears here after compile/run\n// Use Simulate · Emulate · Test · Real modes'}
            </Text>
          )}
        </ScrollView>
      </View>

      {/* Drag handle */}
      <Pressable
        onPressIn={() => setDragging(true)}
        onPressOut={() => setDragging(false)}
        onPress={() => setHeight(h => h < 400 ? 500 : 280)}
        style={[outputStyles.dragHandle, { backgroundColor: dragging ? theme.primary + '44' : theme.border }]}>
        <View style={[outputStyles.dragBar, { backgroundColor: dragging ? theme.primary : theme.border }]} />
        <Text style={[outputStyles.dragHint, { color: theme.textMuted }]}>drag / tap to resize</Text>
        <Text style={[outputStyles.dragSize, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>{height}px</Text>
      </Pressable>
    </View>
  );
}

const outputStyles = StyleSheet.create({
  container: { },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: Spacing.sm, paddingVertical: 6,
    borderTopLeftRadius: Radius.md, borderTopRightRadius: Radius.md,
    borderWidth: 1, borderBottomWidth: 0,
  },
  headerTitle: { fontSize: FontSizes.xs, fontWeight: '700' },
  headerSub: { flex: 1, fontSize: 9 },
  realPill: { borderRadius: Radius.pill, paddingHorizontal: 5, paddingVertical: 1 },
  realPillText: { fontSize: 9, fontWeight: '800' },
  copyBtn: { padding: 3 },
  sizeBtn: { padding: 3 },
  body: {
    borderWidth: 1, borderTopWidth: 0,
    overflow: 'hidden',
  },
  content: { padding: Spacing.sm, paddingBottom: Spacing.md },
  line: { lineHeight: 20 },
  placeholder: { lineHeight: 22, opacity: 0.5 },
  loadingRow: { padding: Spacing.sm },
  loadingText: { lineHeight: 22 },
  dragHandle: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    paddingVertical: 5, borderBottomLeftRadius: Radius.md, borderBottomRightRadius: Radius.md,
  },
  dragBar: { width: 32, height: 3, borderRadius: 2 },
  dragHint: { fontSize: 9 },
  dragSize: { fontSize: 9 },
});

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1,
  },
  headerLeft:   { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title:        { fontSize: FontSizes.lg, fontWeight: '800', letterSpacing: 2, fontFamily: FontFamily.mono },
  modeBadge:    { flexDirection: 'row', alignItems: 'center', gap: 2, borderRadius: Radius.pill, paddingHorizontal: 5, paddingVertical: 2, borderWidth: 1 },
  modeBadgeText:{ fontSize: 9, fontWeight: '800' },
  headerRight:  { flexDirection: 'row', gap: 4, alignItems: 'center' },
  iconBtn:      { borderRadius: Radius.sm, padding: 4 },
  toggleRow:    { flexDirection: 'row', alignItems: 'center', gap: 1 },
  toggleLabel:  { fontSize: FontSizes.xs, fontWeight: '600' },
  panelTabBar:  { borderBottomWidth: 1, maxHeight: 40 },
  panelTab: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.md, paddingVertical: 8,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  panelTabText: { fontSize: FontSizes.xs, fontWeight: '600' },
  scroll:       { flex: 1 },
  content:      { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xxl },
  hScroll:      { marginBottom: 4 },
  catChip: {
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radius.pill,
    borderWidth: 1, marginRight: 6,
  },
  catChipText:  { fontSize: 10, fontWeight: '600' },
  chip: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: Radius.pill,
    borderWidth: 1, marginRight: Spacing.sm,
  },
  chipText:     { fontSize: FontSizes.sm, fontFamily: FontFamily.mono },
  wizardBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: Radius.sm, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1,
  },
  wizardBtnText:{ fontSize: FontSizes.xs, fontWeight: '600' },
  crossBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderRadius: Radius.md, padding: Spacing.sm, borderWidth: 1,
  },
  crossBannerText: { flex: 1, fontSize: FontSizes.xs, fontFamily: FontFamily.mono },
  // Execution mode
  execAutoRow:  { flexDirection: 'row', gap: 6 },
  execAutoBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: Radius.sm, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 6,
  },
  execAutoLabel:{ fontSize: 11, fontWeight: '600' },
  execModeRow:  { flexDirection: 'row', gap: 6 },
  execModeBtn: {
    flex: 1, alignItems: 'center', gap: 3,
    borderRadius: Radius.md, borderWidth: 1.5, paddingVertical: Spacing.sm, paddingHorizontal: 4,
  },
  execModeBtnLabel: { fontSize: 11, fontWeight: '700' },
  execModeBtnDesc:  { fontSize: 9, textAlign: 'center' },
  execBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm,
  },
  execBannerText: { flex: 1, fontSize: FontSizes.xs },
  // Compile button
  compileBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderRadius: Radius.md, paddingVertical: Spacing.md, gap: 8,
  },
  compileBtnText: { fontSize: FontSizes.base, fontWeight: '700', letterSpacing: 1 },
  realTag:        { borderRadius: Radius.pill, paddingHorizontal: 6, paddingVertical: 2 },
  realTagText:    { fontSize: 9, fontWeight: '800' },
  row: { flexDirection: 'row', alignItems: 'center' },
  // Test results
  testResults: { borderRadius: Radius.md, borderWidth: 1, overflow: 'hidden' },
  testResultsHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    padding: Spacing.sm, borderBottomWidth: 1,
  },
  testResultsTitle: { flex: 1, fontSize: FontSizes.xs, fontWeight: '700' },
  testSummaryPill: { borderRadius: Radius.pill, paddingHorizontal: 6, paddingVertical: 2 },
  testSummaryText: { fontSize: 9, fontWeight: '800' },
  testRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: Spacing.sm, paddingVertical: 5, borderBottomWidth: 1,
  },
  testName:     { flex: 1, fontSize: 11 },
  testDuration: { fontSize: 10 },
  // Sim notes
  simNotes: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 6,
    borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm,
  },
  simNotesText: { flex: 1, fontSize: 10, lineHeight: 16 },
  // Info box
  infoBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm,
  },
  infoText: { fontSize: FontSizes.xs },
});
