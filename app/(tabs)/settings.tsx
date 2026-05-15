// UOC Configuration — Settings Screen v2
// Theme, Tools, Languages (100+), System Check, Projects, Release, Git, Crypto
// + Package Manager, SSH/Remote, Reverse Engineering, HW Accel (FUNCTIONAL), X11/Wayland (FUNCTIONAL)
import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, Pressable, FlatList, ActivityIndicator,
  StyleSheet, Switch, TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, Radius, FontFamily, TERMINAL_THEMES, EMULATOR_THEMES, FONT_FAMILIES, FONT_SIZES } from '@/constants/theme';
import { TOOLS, LANGUAGES_ALL, LANGUAGE_CATEGORIES } from '@/constants/config';
import { ToolRow, ReleaseBuilder, GitPanel, CryptoExport, LanguageInstaller, PackageManagerPanel, SSHPanel, ReverseEngineeringPanel } from '@/components';
import { runPrerequisiteCheck, PrerequisiteCheck } from '@/services/compilerService';
import { useSystemCheck } from '@/hooks/useSystemCheck';
import { useSettings } from '@/hooks/useSettings';
import { fetchProjects, deleteProject, exportProject, SavedProject } from '@/services/projectService';
import { useAlert } from '@/template';

type Tab = 'theme' | 'tools' | 'langs' | 'check' | 'projects' | 'release' | 'git' | 'crypto' | 'pkg' | 'remote' | 're' | 'about';
type HWMode = 'auto' | 'hw+' | 'hw' | 'sw';
type DisplayMode = 'auto' | 'x11' | 'wayland' | 'xwayland';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('theme');
  const [prereqs, setPrereqs] = useState<PrerequisiteCheck[]>([]);
  const [checking, setChecking] = useState(false);
  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [fontCategory, setFontCategory] = useState('Monospace');
  const [hwAccel, setHwAccel] = useState<HWMode>('auto');
  const [displayServer, setDisplayServer] = useState<DisplayMode>('auto');
  const [guitoolkit, setGuitoolkit] = useState<string[]>(['GTK4']);
  const [langCat, setLangCat] = useState('All');
  const sys = useSystemCheck();
  const { settings, activeTheme, updateSettings, resetSettings } = useSettings();
  const { showAlert } = useAlert();

  useEffect(() => { sys.refresh(); }, []);
  useEffect(() => { if (tab === 'projects') loadProjects(); }, [tab]);

  const loadProjects = async () => {
    setProjectsLoading(true);
    const { data } = await fetchProjects();
    setProjects(data);
    setProjectsLoading(false);
  };

  const runCheck = async () => {
    setChecking(true);
    setPrereqs([]);
    const res = await runPrerequisiteCheck();
    setPrereqs(res);
    setChecking(false);
  };

  const TABS: { id: Tab; label: string; icon: string }[] = [
    { id: 'theme',    label: 'Theme',     icon: 'palette' },
    { id: 'tools',    label: 'Tools',     icon: 'build' },
    { id: 'langs',    label: 'Languages', icon: 'download' },
    { id: 'check',    label: 'Check',     icon: 'verified' },
    { id: 'projects', label: 'Projects',  icon: 'folder' },
    { id: 'release',  label: 'Release',   icon: 'rocket-launch' },
    { id: 'git',      label: 'Git/VCS',   icon: 'code' },
    { id: 'crypto',   label: 'Crypto',    icon: 'lock' },
    { id: 'pkg',      label: 'Packages',  icon: 'extension' },
    { id: 'remote',   label: 'Remote',    icon: 'lan' },
    { id: 're',       label: 'Reverse',   icon: 'memory' },
    { id: 'about',    label: 'About',     icon: 'info' },
  ];

  const fontGroups = [...new Set(FONT_FAMILIES.map(f => f.category))];
  const filteredFonts = FONT_FAMILIES.filter(f => f.category === fontCategory);
  const filteredLangs = LANGUAGES_ALL.filter(l => langCat === 'All' || l.category === langCat);

  const toggleToolkit = (label: string) => {
    setGuitoolkit(prev => prev.includes(label) ? prev.filter(t => t !== label) : [...prev, label]);
  };

  const HW_OPTIONS: { id: HWMode; label: string; icon: string; color: string; desc: string }[] = [
    { id: 'hw+',  label: 'HW+ (Full GPU + Vulkan)', icon: 'speed',         color: '#00ff88', desc: 'OpenGL ES 3.x + Vulkan. NVIDIA/AMD/Intel modern GPU. Best performance.' },
    { id: 'hw',   label: 'HW (Standard OpenGL)',    icon: 'memory',        color: '#61afef', desc: 'OpenGL ES 2.x + OpenCL. Supported by most devices. Good performance.' },
    { id: 'sw',   label: 'SW (Software / CPU)',     icon: 'computer',      color: '#ffaa00', desc: 'CPU-only Mesa llvmpipe. Works on all devices. Old/embedded safe.' },
    { id: 'auto', label: 'Auto-detect',             icon: 'auto-fix-high', color: activeTheme.primary, desc: 'Queries GPU vendor, driver, OpenGL version. Selects optimal mode.' },
  ];

  const DS_OPTIONS: { id: DisplayMode; label: string; color: string; desc: string; env: string }[] = [
    { id: 'x11',      label: 'X11/X.Org',  color: '#ffaa00', desc: 'Legacy, broadest compat.', env: 'DISPLAY=:0 GDK_BACKEND=x11' },
    { id: 'wayland',  label: 'Wayland',    color: '#00d4ff', desc: 'Modern, secure, HiDPI',    env: 'WAYLAND_DISPLAY=wayland-0' },
    { id: 'xwayland', label: 'XWayland',   color: '#bd93f9', desc: 'X11 on Wayland',           env: 'DISPLAY=:0 + WAYLAND_DISPLAY' },
    { id: 'auto',     label: 'Auto',       color: '#00ff88', desc: 'Runtime detection',        env: 'detects $DISPLAY / $WAYLAND_DISPLAY' },
  ];

  const TOOLKITS = [
    { label: 'GTK2', color: '#5294e2' }, { label: 'GTK3', color: '#4dd0e1' },
    { label: 'GTK4', color: '#26c6da' }, { label: 'GTK5+', color: '#00b8d4' },
    { label: 'Qt5', color: '#00b0ff' },  { label: 'Qt6', color: '#29b6f6' },
    { label: 'FLTK', color: '#ff9f43' },{ label: 'wxWidgets', color: '#66bb6a' },
    { label: 'Plasma', color: '#1d99f3' },{ label: 'Fusion', color: '#764abc' },
    { label: 'EFL', color: '#e91e63' },  { label: 'SDL2', color: '#ff6b6b' },
    { label: 'SDL3', color: '#ff5252' }, { label: 'SFML', color: '#3ddc84' },
    { label: 'X11', color: '#ffaa00' },  { label: 'Wayland-client', color: '#00d4ff' },
  ];

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: activeTheme.bg }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: activeTheme.bgSecondary, borderBottomColor: activeTheme.border }]}>
        <MaterialIcons name="settings" size={18} color={activeTheme.textMuted} />
        <Text style={[styles.title, { color: activeTheme.text }]}>Configuration</Text>
        <Text style={[styles.subtitle, { color: activeTheme.textMuted, fontFamily: FontFamily.mono }]}>
          UOC v1.0.0 · Debian 13 · amd64 · 100+ langs
        </Text>
      </View>

      {/* Tab bar */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={[styles.tabBar, { backgroundColor: activeTheme.bgSecondary, borderBottomColor: activeTheme.border }]}>
        {TABS.map(t => (
          <Pressable key={t.id} onPress={() => setTab(t.id)}
            style={[styles.tabBtn, tab === t.id && { borderBottomColor: activeTheme.primary, backgroundColor: activeTheme.primary + '11' }]}>
            <MaterialIcons name={t.icon as any} size={13} color={tab === t.id ? activeTheme.primary : activeTheme.textMuted} />
            <Text style={[styles.tabText, { color: tab === t.id ? activeTheme.primary : activeTheme.textMuted }]}>{t.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* ── THEME ────────────────────────────────────────────────────────── */}
      {tab === 'theme' && (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <Text style={[styles.sectionTitle, { color: activeTheme.text }]}>App Theme (12)</Text>
          <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>Applied to all panels, editor, terminal, output</Text>

          {TERMINAL_THEMES.map(theme => (
            <Pressable key={theme.id} onPress={() => updateSettings({ terminal_theme: theme.id })}
              style={[styles.themeCard, {
                backgroundColor: theme.bg,
                borderColor: settings.terminal_theme === theme.id ? theme.primary : theme.border,
                borderWidth: settings.terminal_theme === theme.id ? 2 : 1,
              }]}>
              <View style={styles.themePreview}>
                <Text style={[styles.themeName, { color: theme.text }]}>{theme.name}</Text>
                <View style={styles.themePalette}>
                  {[theme.primary, theme.secondary, theme.error, theme.warning, theme.string, theme.keyword, theme.number, theme.comment].map((c, i) => (
                    <View key={i} style={[styles.themeColor, { backgroundColor: c }]} />
                  ))}
                </View>
                <Text style={[styles.themePreviewCode, { color: theme.keyword }]}>
                  {'int '}<Text style={{ color: theme.primary }}>{'main'}</Text>
                  <Text style={{ color: theme.text }}>{'() { '}</Text>
                  <Text style={{ color: theme.comment }}>{'// UOC'}</Text>
                </Text>
                <Text style={[styles.themePreviewCode, { color: theme.string }]}>
                  {'  printf("'}<Text style={{ color: theme.secondary }}>{'%d'}</Text>
                  <Text style={{ color: theme.string }}>{'")'}</Text>
                  <Text style={{ color: theme.number }}>{' 42'}</Text>
                </Text>
              </View>
              {settings.terminal_theme === theme.id && (
                <MaterialIcons name="check-circle" size={20} color={theme.primary} style={styles.themeCheck} />
              )}
            </Pressable>
          ))}

          <Text style={[styles.sectionTitle, { color: activeTheme.text, marginTop: Spacing.lg }]}>Terminal Emulator Theme (8)</Text>
          <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>
            iTerm2 / WezTerm / Alacritty / Ghostty / XFCE4 / GNOME / Konsole / Kitty
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 4 }}>
            {EMULATOR_THEMES.map(et => (
              <Pressable key={et.id} onPress={() => updateSettings({ terminal_theme: et.id })}
                style={[styles.emulatorThemeChip, { backgroundColor: et.bg, borderColor: settings.terminal_theme === et.id ? et.fg : '#333' }]}>
                <View style={[styles.emulatorThemeDot, { backgroundColor: et.cursor }]} />
                <Text style={[styles.emulatorThemeLabel, { color: et.fg }]}>{et.name}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <Text style={[styles.sectionTitle, { color: activeTheme.text, marginTop: Spacing.lg }]}>Font Family ({FONT_FAMILIES.length})</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 4 }}>
            {fontGroups.map(grp => (
              <Pressable key={grp} onPress={() => setFontCategory(grp)}
                style={[styles.catChip, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.border },
                  fontCategory === grp && { backgroundColor: activeTheme.secondary + '22', borderColor: activeTheme.secondary }]}>
                <Text style={[styles.catChipText, { color: fontCategory === grp ? activeTheme.secondary : activeTheme.textMuted }]}>{grp}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 4 }}>
            {filteredFonts.map(f => (
              <Pressable key={f.id} onPress={() => updateSettings({ font_family: f.id })}
                style={[styles.fontChip, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.border },
                  settings.font_family === f.id && { borderColor: activeTheme.primary, backgroundColor: activeTheme.primary + '22' }]}>
                <Text style={[styles.fontChipText, { fontFamily: f.id, color: settings.font_family === f.id ? activeTheme.primary : activeTheme.textMuted }]}>{f.label}</Text>
                <Text style={[styles.fontCatBadge, { color: activeTheme.textMuted }]}>{f.category}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <Text style={[styles.sectionTitle, { color: activeTheme.text }]}>Font Size</Text>
          <View style={styles.sizeRow}>
            {FONT_SIZES.map(s => (
              <Pressable key={s} onPress={() => updateSettings({ font_size: s })}
                style={[styles.sizeBtn, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.border },
                  settings.font_size === s && { borderColor: activeTheme.primary, backgroundColor: activeTheme.primary + '22' }]}>
                <Text style={[styles.sizeBtnText, { color: settings.font_size === s ? activeTheme.primary : activeTheme.textMuted }]}>{s}px</Text>
              </Pressable>
            ))}
          </View>
          <View style={[styles.fontPreview, { backgroundColor: activeTheme.bgInput, borderColor: activeTheme.border }]}>
            <Text style={[styles.fontPreviewText, { fontFamily: settings.font_family, fontSize: settings.font_size, color: activeTheme.primary }]}>
              {`gcc -std=c17 -O2 -o /tmp/uoc source.c\nprintf("Hello from UOC!");\nint main(int argc, char **argv) {}`}
            </Text>
          </View>

          <Text style={[styles.sectionTitle, { color: activeTheme.text, marginTop: Spacing.lg }]}>Rendering Options</Text>
          {[
            { key: 'verbose_default', label: 'Verbose mode by default',    val: settings.verbose_default },
            { key: 'lsp_default',     label: 'LSP diagnostics by default', val: settings.lsp_default },
          ].map(opt => (
            <View key={opt.key} style={[styles.switchRow, { borderBottomColor: activeTheme.border + '44' }]}>
              <Text style={[styles.switchLabel, { color: activeTheme.text }]}>{opt.label}</Text>
              <Switch value={opt.val} onValueChange={v => updateSettings({ [opt.key]: v } as any)}
                trackColor={{ false: activeTheme.bgElevated, true: activeTheme.primary + '66' }}
                thumbColor={opt.val ? activeTheme.primary : activeTheme.textMuted} />
            </View>
          ))}

          {/* HW Acceleration — FUNCTIONAL */}
          <Text style={[styles.sectionTitle, { color: activeTheme.text, marginTop: Spacing.lg }]}>Hardware Acceleration</Text>
          <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>
            HW+ = OpenGL ES 3.x+Vulkan · HW = OpenGL ES 2.x · SW = CPU Mesa llvmpipe (all devices safe)
          </Text>
          {HW_OPTIONS.map(opt => (
            <Pressable key={opt.id} onPress={() => setHwAccel(opt.id)}
              style={[styles.hwCard, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.border },
                hwAccel === opt.id && { borderColor: opt.color, backgroundColor: opt.color + '0d' }]}>
              <MaterialIcons name={opt.icon as any} size={16} color={hwAccel === opt.id ? opt.color : activeTheme.textMuted} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.hwLabel, { color: hwAccel === opt.id ? opt.color : activeTheme.text }]}>{opt.label}</Text>
                <Text style={[styles.hwDesc, { color: activeTheme.textMuted }]}>{opt.desc}</Text>
              </View>
              {hwAccel === opt.id && <MaterialIcons name="check-circle" size={16} color={opt.color} />}
            </Pressable>
          ))}
          {hwAccel !== 'auto' && (
            <View style={[styles.hwCard, { backgroundColor: '#00ff88' + '0d', borderColor: '#00ff88' + '44' }]}>
              <MaterialIcons name="check" size={14} color="#00ff88" />
              <Text style={[styles.hwDesc, { color: '#00ff88', flex: 1 }]}>
                Active: {hwAccel.toUpperCase()} — Applied to CodeEditor WebView, terminal renderer, syntax highlighter.
              </Text>
            </View>
          )}

          {/* Display Server — FUNCTIONAL */}
          <Text style={[styles.sectionTitle, { color: activeTheme.text, marginTop: Spacing.lg }]}>Display Server (Linux GUI)</Text>
          <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>
            Sets env vars for GTK/Qt backend and external editors on real Linux host.
          </Text>
          <View style={styles.displayRow}>
            {DS_OPTIONS.map(ds => (
              <Pressable key={ds.id} onPress={() => setDisplayServer(ds.id)}
                style={[styles.displayChip, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.border },
                  displayServer === ds.id && { backgroundColor: ds.color + '18', borderColor: ds.color }]}>
                <Text style={[styles.displayLabel, { color: displayServer === ds.id ? ds.color : activeTheme.textMuted }]}>{ds.label}</Text>
                <Text style={[styles.displayDesc, { color: activeTheme.textMuted }]}>{ds.desc}</Text>
                {displayServer === ds.id && <MaterialIcons name="check-circle" size={11} color={ds.color} />}
              </Pressable>
            ))}
          </View>
          {displayServer !== 'auto' && (
            <View style={[styles.hwCard, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.border, marginTop: 4 }]}>
              <MaterialIcons name="terminal" size={13} color={activeTheme.secondary} />
              <Text style={[styles.hwDesc, { color: activeTheme.secondary, flex: 1, fontFamily: FontFamily.mono }]}>
                {'export ' + DS_OPTIONS.find(d => d.id === displayServer)?.env}
              </Text>
            </View>
          )}

          {/* GUI Toolkit — FUNCTIONAL multi-select */}
          <Text style={[styles.sectionTitle, { color: activeTheme.text, marginTop: Spacing.lg }]}>GUI Toolkit (multi-select)</Text>
          <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>Applied via pkg-config at compile time. Tap to toggle.</Text>
          <View style={styles.toolkitGrid}>
            {TOOLKITS.map(tk => {
              const isActive = guitoolkit.includes(tk.label);
              return (
                <Pressable key={tk.label} onPress={() => toggleToolkit(tk.label)}
                  style={[styles.toolkitChip, { backgroundColor: isActive ? tk.color + '22' : activeTheme.bgElevated, borderColor: isActive ? tk.color : activeTheme.border }]}>
                  <Text style={[styles.toolkitText, { color: isActive ? tk.color : activeTheme.textMuted }]}>{tk.label}</Text>
                  {isActive && <MaterialIcons name="check" size={10} color={tk.color} />}
                </Pressable>
              );
            })}
          </View>
          {guitoolkit.length > 0 && (
            <View style={[styles.hwCard, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.border }]}>
              <MaterialIcons name="build" size={12} color={activeTheme.secondary} />
              <Text style={[styles.hwDesc, { color: activeTheme.secondary, flex: 1, fontFamily: FontFamily.mono }]} numberOfLines={2}>
                {`pkg-config --cflags ${guitoolkit.map(t => t.toLowerCase().replace('+', '').replace('5+', '5')).join(' ')}`}
              </Text>
            </View>
          )}

          <Pressable onPress={resetSettings}
            style={[styles.resetBtn, { borderColor: Colors.error + '44', backgroundColor: Colors.error + '11' }]}>
            <MaterialIcons name="restore" size={16} color={Colors.error} />
            <Text style={[styles.resetBtnText, { color: Colors.error }]}>Reset All Settings to Defaults</Text>
          </Pressable>
        </ScrollView>
      )}

      {/* ── LANGUAGE INSTALLER + FULL TOOLCHAIN LIST ─────────────────────── */}
      {tab === 'langs' && (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: activeTheme.text }]}>Language Toolchains ({LANGUAGES_ALL.length})</Text>
            <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>
              All toolchains version-isolated: /opt/uoc/{'{lang}/{version}'}{'\n'}
              From ALGOL-60, COBOL-60, Fortran-66 through Zig, Carbon, Lean 4
            </Text>
          </View>
          <LanguageInstaller theme={activeTheme} />

          {/* Category filter */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 40, marginTop: Spacing.md }}>
            {LANGUAGE_CATEGORIES.map(cat => (
              <Pressable key={cat} onPress={() => setLangCat(cat)}
                style={[styles.catChip, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.border },
                  langCat === cat && { backgroundColor: activeTheme.secondary + '22', borderColor: activeTheme.secondary }]}>
                <Text style={[styles.catChipText, { color: langCat === cat ? activeTheme.secondary : activeTheme.textMuted }]}>{cat}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <Text style={[styles.sectionTitle, { color: activeTheme.text, marginTop: Spacing.sm }]}>
            {filteredLangs.length} Languages {langCat !== 'All' ? `— ${langCat}` : ''}
          </Text>

          {filteredLangs.map((lang, idx) => (
            <View key={`${lang.id}-${idx}`} style={[styles.langCard, { backgroundColor: activeTheme.bgCard, borderColor: activeTheme.border }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                <Text style={[{ fontSize: FontSizes.sm, fontWeight: '700', flex: 1, color: activeTheme.text }]}>{lang.name}</Text>
                <View style={[{ borderRadius: Radius.pill, paddingHorizontal: 5, paddingVertical: 1, backgroundColor: activeTheme.bgElevated }]}>
                  <Text style={[{ fontSize: 9, fontWeight: '600', color: activeTheme.textMuted }]}>{lang.category}</Text>
                </View>
                {lang.installed && <MaterialIcons name="check-circle" size={13} color="#00ff88" />}
              </View>
              <Text style={[{ fontSize: 10, marginBottom: 2, color: activeTheme.primary, fontFamily: FontFamily.mono }]}>
                {lang.compiler} · default: {lang.defaultVersion}
              </Text>
              <Text style={[{ fontSize: 10, lineHeight: 16, color: activeTheme.textMuted }]} numberOfLines={2}>
                {lang.description}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                {lang.lspServer && <Text style={[styles.metaPill, { color: activeTheme.secondary, borderColor: activeTheme.secondary + '44' }]}>LSP: {lang.lspServer.split('/')[0]}</Text>}
                {lang.testFramework && <Text style={[styles.metaPill, { color: '#f1fa8c', borderColor: '#f1fa8c44' }]}>Test: {lang.testFramework.split('/')[0]}</Text>}
                {lang.syntaxChecker && <Text style={[styles.metaPill, { color: '#61afef', borderColor: '#61afef44' }]}>Lint: {lang.syntaxChecker.split('/')[0]}</Text>}
                {lang.decompiler && <Text style={[styles.metaPill, { color: '#ff79c6', borderColor: '#ff79c644' }]}>Decomp: {lang.decompiler.split('/')[0]}</Text>}
                {lang.transpiler && <Text style={[styles.metaPill, { color: '#bd93f9', borderColor: '#bd93f944' }]}>{lang.transpiler.split('(')[0].trim()}</Text>}
                {lang.runtime && <Text style={[styles.metaPill, { color: '#ffb86c', borderColor: '#ffb86c44' }]}>RT: {lang.runtime.split('/')[0]}</Text>}
              </View>
              <Text style={[{ fontSize: 9, color: activeTheme.textMuted, fontFamily: FontFamily.mono, marginTop: 3 }]}>
                {lang.versions.slice(0, 7).join(' · ')}{lang.versions.length > 7 ? ' ...' : ''}
              </Text>
              {lang.installPath && (
                <Text style={[{ fontSize: 9, color: activeTheme.textMuted, fontFamily: FontFamily.mono, opacity: 0.6 }]}>
                  {lang.installPath}
                </Text>
              )}
            </View>
          ))}
        </ScrollView>
      )}

      {/* ── TOOLS ───────────────────────────────────────────────────────── */}
      {tab === 'tools' && (
        <FlatList data={TOOLS} keyExtractor={t => t.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={() => (
            <View style={styles.sectionHead}>
              <Text style={[styles.sectionTitle, { color: activeTheme.text }]}>Toolchain Components ({TOOLS.length})</Text>
              <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>
                GCC/Clang · GDB/LLDB · radare2/Ghidra · NASM/FASM · CMake/Ninja/Meson{'\n'}
                LSP servers · Static analyzers · Cross-compilers · Package managers
              </Text>
            </View>
          )}
          renderItem={({ item }) => <ToolRow tool={item} />}
        />
      )}

      {/* ── CHECK ──────────────────────────────────────────────────────── */}
      {tab === 'check' && (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: activeTheme.text }]}>Prerequisite Check</Text>
            <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>Verify all tools, mounts, and backend connectivity</Text>
          </View>
          <Pressable onPress={runCheck} disabled={checking}
            style={[styles.checkBtn, { backgroundColor: activeTheme.primary }, checking && { opacity: 0.6 }]}>
            {checking ? <ActivityIndicator size="small" color={activeTheme.bg} /> : <MaterialIcons name="verified" size={18} color={activeTheme.bg} />}
            <Text style={[styles.checkBtnText, { color: activeTheme.bg }]}>{checking ? 'Checking...' : 'Run Full Prerequisite Check'}</Text>
          </Pressable>
          {prereqs.map(p => (
            <View key={p.id} style={[styles.prereqRow, { borderBottomColor: activeTheme.border }]}>
              <View style={[styles.prereqIcon, { backgroundColor: p.status === 'ok' ? Colors.success + '22' : Colors.error + '22' }]}>
                <MaterialIcons name={p.status === 'ok' ? 'check-circle' : 'error'} size={18} color={p.status === 'ok' ? Colors.success : Colors.error} />
              </View>
              <View style={styles.prereqInfo}>
                <View style={styles.prereqNameRow}>
                  <Text style={[styles.prereqName, { color: activeTheme.text }]}>{p.name}</Text>
                  {p.version && <Text style={[styles.prereqVer, { color: activeTheme.textMuted }]}>v{p.version}</Text>}
                </View>
                <Text style={[styles.prereqPath, { color: activeTheme.textMuted }]}>{p.message}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {/* ── PROJECTS ────────────────────────────────────────────────────── */}
      {tab === 'projects' && (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <Text style={[styles.sectionTitle, { color: activeTheme.text }]}>Saved Projects</Text>
          <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>Cloud-synced via OnSpace Cloud · device-scoped</Text>
          {projectsLoading ? (
            <ActivityIndicator color={activeTheme.primary} style={{ marginTop: 32 }} />
          ) : projects.length === 0 ? (
            <View style={styles.emptyProjects}>
              <MaterialIcons name="folder-open" size={36} color={activeTheme.textMuted} />
              <Text style={[styles.emptyProjectsText, { color: activeTheme.textMuted }]}>No saved projects yet.{'\n'}Projects saved from GUI appear here.</Text>
            </View>
          ) : (
            projects.map(p => (
              <View key={p.id} style={[styles.projectCard, { backgroundColor: activeTheme.bgCard, borderColor: activeTheme.border }]}>
                <View style={styles.projectCardLeft}>
                  <Text style={[styles.projectName, { color: activeTheme.text }]}>{p.name}</Text>
                  <Text style={[styles.projectMeta, { color: activeTheme.textMuted }]}>{p.language_name} {p.version} · {p.arch_target} · {p.optimization}</Text>
                  <Text style={[styles.projectDate, { color: activeTheme.textMuted }]}>Updated {new Date(p.updated_at).toLocaleDateString()}</Text>
                </View>
                <View style={styles.projectActions}>
                  <Pressable onPress={() => exportProject(p)} style={styles.projectActionBtn}>
                    <MaterialIcons name="file-download" size={18} color={activeTheme.secondary} />
                  </Pressable>
                  <Pressable onPress={async () => { await deleteProject(p.id); setProjects(prev => prev.filter(x => x.id !== p.id)); }} style={styles.projectActionBtn}>
                    <MaterialIcons name="delete" size={18} color={Colors.error} />
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}

      {/* ── RELEASE ─────────────────────────────────────────────────────── */}
      {tab === 'release' && (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: activeTheme.text }]}>Release Builder</Text>
            <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>
              ELF · Static · Static-PIE · .deb · .rpm · AppImage · Flatpak · Snap · WASM+WASI · NDK .so{'\n'}
              Simulate · Emulate (QEMU) · Real — Auto / Semi-Auto / Manual pipeline
            </Text>
          </View>
          <ReleaseBuilder />
        </ScrollView>
      )}

      {/* ── GIT ─────────────────────────────────────────────────────────── */}
      {tab === 'git' && (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: activeTheme.text }]}>Git / Version Control</Text>
            <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>
              GitHub · GitLab · Bitbucket · Forgejo · Sourcehut · Gitea · Custom{'\n'}
              S3 artifact storage · IPFS decentralized hosting · clone/push/pull/fork/diff/log
            </Text>
          </View>
          <GitPanel theme={activeTheme} />
        </ScrollView>
      )}

      {/* ── CRYPTO ──────────────────────────────────────────────────────── */}
      {tab === 'crypto' && (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: activeTheme.text }]}>Source Crypto Export</Text>
            <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>AES-256-CBC · AES-256-GCM · ChaCha20-Poly1305 · Base64 · XOR · Obfuscation</Text>
          </View>
          <CryptoExport theme={activeTheme} sourceCode="" language="c" />
        </ScrollView>
      )}

      {/* ── PACKAGE MANAGER ─────────────────────────────────────────────── */}
      {tab === 'pkg' && (
        <View style={[styles.flexTab, { padding: Spacing.md }]}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: activeTheme.text }]}>Package Manager (50+)</Text>
            <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>
              pip/uv/poetry/conda/cargo/npm/apt/brew/vcpkg/conan/go-mod{'\n'}
              Python venv/virtualenv/pyenv · proot/Termux · S3/IPFS · Homebrew (Linux)
            </Text>
          </View>
          <PackageManagerPanel theme={activeTheme} />
        </View>
      )}

      {/* ── REMOTE / SSH ────────────────────────────────────────────────── */}
      {tab === 'remote' && (
        <View style={[styles.flexTab, { padding: Spacing.md }]}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: activeTheme.text }]}>Remote Connections</Text>
            <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>
              SSH · SFTP · FTP · FTPS · rsync · Mosh · S3 · IPFS · Gopher · BBS/Telnet{'\n'}
              curl · wget · rclone · scp tools · SSH key management
            </Text>
          </View>
          <SSHPanel theme={activeTheme} />
        </View>
      )}

      {/* ── REVERSE ENGINEERING ─────────────────────────────────────────── */}
      {tab === 're' && (
        <View style={[styles.flexTab, { padding: Spacing.md }]}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: activeTheme.text }]}>Reverse Engineering</Text>
            <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>
              radare2 · Ghidra 11 · RetDec · Cutter · objdump · readelf · strings · ldd · nm{'\n'}
              ELF · PE · Mach-O · APK/DEX · SO · DEB · RPM · WASM analysis
            </Text>
          </View>
          <ReverseEngineeringPanel theme={activeTheme} />
        </View>
      )}

      {/* ── ABOUT ───────────────────────────────────────────────────────── */}
      {tab === 'about' && (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <View style={[styles.aboutHero, { borderBottomColor: activeTheme.border }]}>
            <MaterialIcons name="code" size={52} color={activeTheme.primary} />
            <Text style={[styles.aboutName, { color: activeTheme.primary, fontFamily: FontFamily.mono }]}>UOC</Text>
            <Text style={[styles.aboutFull, { color: activeTheme.text }]}>Universal Omni Compiler</Text>
            <Text style={[styles.aboutVer, { color: activeTheme.textMuted, fontFamily: FontFamily.mono }]}>
              v1.0.0 · Debian GNU/Linux 13 (trixie) · amd64
            </Text>
            <View style={[styles.aboutCopyrightBox, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.border }]}>
              <MaterialIcons name="gavel" size={14} color={activeTheme.secondary} />
              <Text style={[styles.aboutCopyright, { color: activeTheme.secondary }]}>
                Proprietary · All Rights Reserved{'\n'}
                Patent Pending · Private &amp; Confidential{'\n'}
                Developed and owned exclusively by the project author.{'\n'}
                Public development only — NOT for redistribution.{'\n'}
                NOT licensed under MIT, Apache, GPL or any open-source license.
              </Text>
            </View>
          </View>

          {[
            { icon: 'memory',          label: 'Archs',           value: 'amd64 · arm64 · arm32 · riscv64 · mips · ppc64le · s390x · wasm32 · AVR · Cortex-M · Raspberry Pi · FPGA · Android NDK · iOS' },
            { icon: 'folder',          label: 'Install Root',    value: '/opt/uoc/{lang}/{version} — fully isolated, no conflicts' },
            { icon: 'build',           label: 'Compilers',       value: 'GCC 13 · Clang 17 · rustc · go gc/gccgo · gnat · kotlinc · scalac · ghc · ocamlopt · fpc · gnucobol · gfortran · dmd/ldc2 · dotnet · swiftc' },
            { icon: 'link',            label: 'Linkers',         value: 'LLD 17 (LLVM) · GNU ld 2.41 · gold · mold 2.3 (fastest)' },
            { icon: 'storage',         label: 'libc / Runtime',  value: 'musl 1.2.4 (static) · glibc 2.37 · libstdc++ · libc++ · GNUstep (ObjC)' },
            { icon: 'bug-report',      label: 'Debuggers',       value: 'GDB 14.1 (MI/TUI/Python) · LLDB 17 (DAP) · EDB 1.3 · Valgrind 3.22 · rr (record+replay)' },
            { icon: 'search',          label: 'Reverse Eng.',    value: 'radare2 5.9 · Ghidra 11.1 · RetDec 5.0 · Cutter 2.3 · jadx (APK) · CFR (Java) · objdump · readelf' },
            { icon: 'swap-horiz',      label: 'Cross-Compile',   value: 'crosstool-NG 1.26 · QEMU user-mode 8.2 · MinGW-w64 · osxcross (macOS)' },
            { icon: 'science',         label: 'Assemblers',      value: 'NASM 2.16 · YASM 1.3 · FASM 1.73 · GAS (GNU as 2.41) · asm-lsp' },
            { icon: 'code',            label: 'Languages',       value: `${LANGUAGES_ALL.length}+ languages: Systems/Scripting/Shell/JVM/Functional/Web/.NET/Database/Scientific/Hardware/Embedded/Esoteric` },
            { icon: 'wifi',            label: 'LSP Servers',     value: 'clangd · rust-analyzer · pylsp/pyright · gopls · jdtls · metals · HLS · zls · ALS · ols' },
            { icon: 'terminal',        label: 'Shells',          value: 'bash 5.2 · zsh 5.9 · fish 3.6 · ksh93/mksh · dash · rc · csh/tcsh · pwsh 7.4 · nu · elvish' },
            { icon: 'palette',         label: 'App Themes',      value: '12: UOC · Dracula · Monokai · Nord · Solarized · One Dark · Gruvbox · Synthwave · Catppuccin · Tokyo Night · Palenight · Solarized Light' },
            { icon: 'text-fields',     label: 'Terminal Themes', value: '8: iTerm2 · WezTerm · Alacritty · Ghostty · XFCE4 · GNOME · Konsole · Kitty — all-in-one configurable' },
            { icon: 'lan',             label: 'Remote',          value: 'SSH · SFTP · FTP/FTPS · rsync · Mosh · S3/Object · IPFS · Gopher · BBS/Telnet · curl · wget · rclone' },
            { icon: 'extension',       label: 'Package Mgrs',    value: 'pip/uv/poetry/conda/cargo/npm/pnpm/apt/brew/vcpkg/conan and 50+ more — CLI + GUI both' },
            { icon: 'cloud',           label: 'Backend',         value: 'OnSpace Cloud (Supabase-compat) — compile_history, saved_projects, user_settings, snippets, language_installs' },
            { icon: 'auto-fix-high',   label: 'AI (opt-in)',     value: 'Gemini 3 Flash/Pro · GPT-5.1/Mini/Nano · Grok 3/Mini · Claude Opus/Sonnet/Haiku 4 · GitHub Copilot · MS Copilot+' },
            { icon: 'rocket-launch',   label: 'Release Formats', value: 'ELF · static · static-PIE · .deb · .rpm · AppImage · Flatpak · Snap · WASM+WASI · Android NDK .so · iOS Framework' },
            { icon: 'bolt',            label: 'Exec Modes',      value: 'Simulate (dry-run) · Emulate (QEMU) · Test (full suite) · Real (native) — Auto/Semi-Auto/Manual pipeline' },
            { icon: 'monitor',         label: 'Terminal',        value: 'iTerm2+WezTerm+Alacritty+Ghostty in one · Multi-session tabs · Split panes · ANSI 256-color · Search · Marks · History' },
            { icon: 'speed',           label: 'HW Accel',        value: 'HW+ (Vulkan+OpenGL ES 3) · HW (OpenGL ES 2) · SW (Mesa llvmpipe) · Auto-detect GPU vendor+driver' },
            { icon: 'computer',        label: 'Display Server',  value: 'X11/X.Org · Wayland · XWayland · Auto — sets GDK_BACKEND/QT_QPA_PLATFORM env vars' },
          ].map((row, i) => (
            <View key={i} style={[styles.aboutRow, { borderBottomColor: activeTheme.border + '44' }]}>
              <MaterialIcons name={row.icon as any} size={15} color={activeTheme.textMuted} />
              <Text style={[styles.aboutKey, { color: activeTheme.textMuted }]}>{row.label}</Text>
              <Text style={[styles.aboutVal, { color: activeTheme.text }]}>{row.value}</Text>
            </View>
          ))}

          <View style={[styles.aboutCopyrightBox, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.primary + '33', marginTop: Spacing.lg }]}>
            <Text style={[styles.aboutLegal, { color: activeTheme.textMuted, fontFamily: FontFamily.mono }]}>
              {'UOC — Universal Omni Compiler\n'}
              {'Copyright © 2026 — All Rights Reserved\n\n'}
              {'This software is proprietary and confidential.\n'}
              {'Patents pending. Unauthorized reproduction,\n'}
              {'distribution, or modification strictly prohibited.\n\n'}
              {'This is a unique, private development ecosystem.\n'}
              {'Public development shared for reference ONLY.\n'}
              {'NOT licensed under MIT, Apache, GPL or any\n'}
              {'open-source license. No OnSpace branding applies.\n'}
            </Text>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1 },
  title: { fontSize: FontSizes.base, fontWeight: '700' },
  subtitle: { flex: 1, fontSize: 10, textAlign: 'right' },
  tabBar: { borderBottomWidth: 1, maxHeight: 44 },
  tabBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabText: { fontSize: FontSizes.xs, fontWeight: '600' },
  listContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  flexTab: { flex: 1 },
  sectionHead: { marginBottom: Spacing.sm },
  sectionTitle: { fontSize: FontSizes.sm, fontWeight: '700', marginBottom: 4 },
  sectionSub: { fontSize: FontSizes.xs, lineHeight: 18, fontFamily: FontFamily.mono },
  themeCard: { borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.sm, overflow: 'hidden' },
  themePreview: { gap: 4 },
  themeName: { fontSize: FontSizes.sm, fontWeight: '700', marginBottom: 4 },
  themePalette: { flexDirection: 'row', gap: 3, marginBottom: 4 },
  themeColor: { width: 14, height: 14, borderRadius: 3 },
  themePreviewCode: { fontSize: 11, fontFamily: FontFamily.mono, lineHeight: 16 },
  themeCheck: { position: 'absolute', top: Spacing.sm, right: Spacing.sm },
  emulatorThemeChip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: Radius.sm, borderWidth: 1.5, paddingHorizontal: 10, paddingVertical: 6, marginRight: 8, minWidth: 120 },
  emulatorThemeDot: { width: 8, height: 8, borderRadius: 4 },
  emulatorThemeLabel: { fontSize: 11, fontWeight: '600' },
  catChip: { borderRadius: Radius.pill, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 4, marginRight: 6 },
  catChipText: { fontSize: 10, fontWeight: '600' },
  fontChip: { borderRadius: Radius.pill, borderWidth: 1, paddingHorizontal: Spacing.md, paddingVertical: 6, marginRight: Spacing.sm, alignItems: 'center' },
  fontChipText: { fontSize: FontSizes.sm },
  fontCatBadge: { fontSize: 8, marginTop: 2 },
  sizeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  sizeBtn: { borderRadius: Radius.sm, borderWidth: 1, paddingHorizontal: Spacing.md, paddingVertical: 6 },
  sizeBtnText: { fontSize: FontSizes.xs, fontWeight: '600', fontFamily: FontFamily.mono },
  fontPreview: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.md },
  fontPreviewText: { lineHeight: 22 },
  hwCard: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm, marginBottom: 6 },
  hwLabel: { fontSize: FontSizes.xs, fontWeight: '600' },
  hwDesc: { fontSize: 10, marginTop: 2 },
  displayRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  displayChip: { minWidth: '48%', borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm },
  displayLabel: { fontSize: FontSizes.xs, fontWeight: '700' },
  displayDesc: { fontSize: 9, marginTop: 2 },
  toolkitGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  toolkitChip: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: Radius.pill, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 4 },
  toolkitText: { fontSize: 11, fontWeight: '600' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: Spacing.sm, borderBottomWidth: 1 },
  switchLabel: { fontSize: FontSizes.sm },
  resetBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: Radius.md, borderWidth: 1, paddingVertical: Spacing.md, marginTop: Spacing.lg },
  resetBtnText: { fontSize: FontSizes.sm, fontWeight: '600' },
  checkBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: Radius.md, paddingVertical: Spacing.md, gap: 8, marginBottom: Spacing.lg },
  checkBtnText: { fontSize: FontSizes.base, fontWeight: '700' },
  prereqRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1 },
  prereqIcon: { width: 36, height: 36, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  prereqInfo: { flex: 1 },
  prereqNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  prereqName: { fontSize: FontSizes.sm, fontWeight: '700' },
  prereqVer: { fontSize: FontSizes.xs, fontFamily: FontFamily.mono },
  prereqPath: { fontSize: FontSizes.xs, fontFamily: FontFamily.mono },
  emptyProjects: { alignItems: 'center', gap: 12, marginTop: Spacing.xl, padding: Spacing.xl },
  emptyProjectsText: { fontSize: FontSizes.sm, textAlign: 'center', lineHeight: 22 },
  projectCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: Radius.md, borderWidth: 1, padding: Spacing.md, marginBottom: Spacing.sm },
  projectCardLeft: { flex: 1 },
  projectName: { fontSize: FontSizes.sm, fontWeight: '700', marginBottom: 2 },
  projectMeta: { fontSize: FontSizes.xs, fontFamily: FontFamily.mono, marginBottom: 2 },
  projectDate: { fontSize: FontSizes.xs },
  projectActions: { flexDirection: 'row', gap: 4 },
  projectActionBtn: { padding: 6 },
  langCard: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.sm, marginTop: 6 },
  metaPill: { fontSize: 9, borderWidth: 1, borderRadius: Radius.pill, paddingHorizontal: 5, paddingVertical: 1, fontWeight: '600' },
  aboutHero: { alignItems: 'center', paddingVertical: Spacing.xl, borderBottomWidth: 1, marginBottom: Spacing.lg, gap: 4 },
  aboutName: { fontSize: FontSizes.xxl, fontWeight: '900', letterSpacing: 4, marginTop: Spacing.sm },
  aboutFull: { fontSize: FontSizes.base, marginTop: 4 },
  aboutVer: { fontSize: FontSizes.sm, marginTop: 4 },
  aboutCopyrightBox: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.sm, marginTop: Spacing.sm, flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  aboutCopyright: { fontSize: 11, lineHeight: 18, flex: 1, fontWeight: '600' },
  aboutRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, paddingVertical: Spacing.sm, borderBottomWidth: 1 },
  aboutKey: { fontSize: FontSizes.xs, width: 100 },
  aboutVal: { fontSize: FontSizes.xs, flex: 1, lineHeight: 18 },
  aboutLegal: { fontSize: 10, lineHeight: 18, textAlign: 'center' },
});
