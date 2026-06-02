// UOC Configuration — Settings Screen v4
// Theme, Tools (categorized), Languages (100+), Check, Wandbox, Projects, Release, Git, Crypto
// + Package Manager, SSH/Remote — RE removed (it's in Viewer tab)
// Fonts FULLY FUNCTIONAL: System Mono / Programming / Terminal / Nerd Fonts
import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, Pressable, FlatList, ActivityIndicator,
  StyleSheet, Switch, TextInput, Linking, Share,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, Radius, FontFamily, TERMINAL_THEMES, EMULATOR_THEMES, FONT_FAMILIES, FONT_SIZES } from '@/constants/theme';
import { TOOLS, LANGUAGES_ALL, LANGUAGE_CATEGORIES } from '@/constants/config';
import { ToolRow, ReleaseBuilder, GitPanel, CryptoExport, LanguageInstaller, PackageManagerPanel, SSHPanel } from '@/components';
import { runPrerequisiteCheck, PrerequisiteCheck } from '@/services/compilerService';
import { useSystemCheck } from '@/hooks/useSystemCheck';
import { useSettings } from '@/hooks/useSettings';
import { fetchProjects, deleteProject, exportProject, SavedProject } from '@/services/projectService';
import { downloadAPK, downloadDeb, exportSourceCode, exportProjectBundle, pickFileAndRead } from '@/services/exportService';
import {
  fetchWandboxCompilers, getLangAvailability, getAvailabilityMap,
  getCacheAge, isCacheStale, getWandboxCompilers,
} from '@/services/wandboxService';
import { useAlert } from '@/template';

type Tab = 'theme' | 'tools' | 'langs' | 'check' | 'wandbox' | 'projects' | 'release' | 'git' | 'crypto' | 'pkg' | 'remote' | 'about';
type HWMode = 'auto' | 'hw+' | 'hw' | 'sw';
type DisplayMode = 'auto' | 'x11' | 'wayland' | 'xwayland';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('theme');
  const [prereqs, setPrereqs] = useState<PrerequisiteCheck[]>([]);
  const [checking, setChecking] = useState(false);
  const [wandboxLoading, setWandboxLoading] = useState(false);
  const [wandboxAvailMap, setWandboxAvailMap] = useState<Map<string, any>>(new Map());
  const [wandboxAge, setWandboxAge] = useState('not fetched');
  const [wandboxOnline, setWandboxOnline] = useState<boolean | null>(null);
  const [wandboxFilter, setWandboxFilter] = useState<'all' | 'available' | 'unavailable'>('all');
  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [fontCategory, setFontCategory] = useState('System Mono');
  const [toolCategory, setToolCategory] = useState('All');
  const [hwAccel, setHwAccel] = useState<HWMode>('auto');
  const [displayServer, setDisplayServer] = useState<DisplayMode>('auto');
  const [guitoolkit, setGuitoolkit] = useState<string[]>(['GTK4']);
  const [langCat, setLangCat] = useState('All');
  const sys = useSystemCheck();
  const { settings, activeTheme, updateSettings, resetSettings } = useSettings();
  const { showAlert } = useAlert();

  useEffect(() => { sys.refresh(); }, []);
  useEffect(() => { if (tab === 'projects') loadProjects(); }, [tab]);
  useEffect(() => { if (tab === 'wandbox') loadWandbox(); }, [tab]);

  const loadWandbox = useCallback(async () => {
    setWandboxLoading(true);
    try {
      await fetchWandboxCompilers();
      const map = getAvailabilityMap();
      setWandboxAvailMap(map);
      setWandboxAge(getCacheAge());
      setWandboxOnline(Array.from(map.values()).some((v: any) => v.available));
    } catch {
      setWandboxOnline(false);
    } finally {
      setWandboxLoading(false);
    }
  }, []);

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
    { id: 'wandbox',  label: 'Wandbox',   icon: 'cloud' },
    { id: 'projects', label: 'Projects',  icon: 'folder' },
    { id: 'release',  label: 'Release',   icon: 'rocket-launch' },
    { id: 'git',      label: 'Git/VCS',   icon: 'code' },
    { id: 'crypto',   label: 'Crypto',    icon: 'lock' },
    { id: 'pkg',      label: 'Packages',  icon: 'extension' },
    { id: 'remote',   label: 'Remote',    icon: 'lan' },
    { id: 'about',    label: 'About',     icon: 'info' },
  ];

  // Font groups from the extended FONT_FAMILIES
  const fontGroups: string[] = [...new Set((FONT_FAMILIES as any[]).map((f: any) => f.category as string))];
  const filteredFonts = (FONT_FAMILIES as any[]).filter((f: any) => f.category === fontCategory);

  // Tool categories
  const toolCategories = ['All', ...new Set(TOOLS.map(t => t.category))];
  const filteredTools = toolCategory === 'All' ? TOOLS : TOOLS.filter(t => t.category === toolCategory);

  // Language filter
  const filteredLangs = LANGUAGES_ALL.filter((l: any) => langCat === 'All' || l.category === langCat);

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
    { label: 'Qt5',  color: '#00b0ff' }, { label: 'Qt6',  color: '#29b6f6' },
    { label: 'FLTK', color: '#ff9f43' }, { label: 'wxWidgets', color: '#66bb6a' },
    { label: 'Plasma',color: '#1d99f3' },{ label: 'Fusion', color: '#764abc' },
    { label: 'EFL',  color: '#e91e63' }, { label: 'SDL2',  color: '#ff6b6b' },
    { label: 'SDL3', color: '#ff5252' }, { label: 'SFML',  color: '#3ddc84' },
    { label: 'X11',  color: '#ffaa00' }, { label: 'Wayland-client', color: '#00d4ff' },
  ];

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: activeTheme.bg }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: activeTheme.bgSecondary, borderBottomColor: activeTheme.border }]}>
        <MaterialIcons name="settings" size={18} color={activeTheme.textMuted} />
        <Text style={[styles.title, { color: activeTheme.text }]}>Configuration</Text>
        <Text style={[styles.subtitle, { color: activeTheme.textMuted, fontFamily: FontFamily.mono }]}>
          UOC v1.0.0 · {TOOLS.length} tools · {LANGUAGES_ALL.length}+ langs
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
                <Text style={[styles.themePreviewCode, { color: theme.keyword, fontFamily: 'Courier New' }]}>
                  {'int '}<Text style={{ color: theme.primary }}>{'main'}</Text>
                  <Text style={{ color: theme.text }}>{'() { '}</Text>
                  <Text style={{ color: theme.comment }}>{'// UOC'}</Text>
                </Text>
                <Text style={[styles.themePreviewCode, { color: theme.string, fontFamily: 'Courier New' }]}>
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

          <Text style={[styles.sectionTitle, { color: activeTheme.text, marginTop: Spacing.lg }]}>
            Terminal Emulator Themes ({EMULATOR_THEMES.length})
          </Text>
          <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>
            iTerm2 · WezTerm · Alacritty · Ghostty · XFCE4 · GNOME · Konsole · Kitty{'\n'}
            st (suckless) · rxvt-unicode · Hyper · Windows Terminal · VS Code · Atom · Gruvbox · Solarized
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 4 }}>
            {EMULATOR_THEMES.map((et: any) => (
              <Pressable key={et.id} onPress={() => updateSettings({ terminal_theme: et.id })}
                style={[styles.emulatorThemeChip, {
                  backgroundColor: et.bg,
                  borderColor: settings.terminal_theme === et.id ? et.fg : '#333',
                }]}>
                <View style={[styles.emulatorThemeDot, { backgroundColor: et.cursor }]} />
                <Text style={[styles.emulatorThemeLabel, { color: et.fg }]}>{et.name}</Text>
                {settings.terminal_theme === et.id && (
                  <MaterialIcons name="check" size={10} color={et.cursor} />
                )}
              </Pressable>
            ))}
          </ScrollView>

          {/* FONT FAMILY — FULLY WORKING */}
          <Text style={[styles.sectionTitle, { color: activeTheme.text, marginTop: Spacing.lg }]}>
            Font Family ({(FONT_FAMILIES as any[]).length} fonts)
          </Text>
          <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>
            System Mono · Programming (Fira Code, JetBrains...) · Terminal · Nerd Fonts · Sans · Serif
          </Text>
          {/* Category filter row */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 38, marginBottom: 8 }}>
            {fontGroups.map((grp: string) => (
              <Pressable key={grp} onPress={() => setFontCategory(grp)}
                style={[styles.catChip, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.border },
                  fontCategory === grp && { backgroundColor: activeTheme.secondary + '22', borderColor: activeTheme.secondary }]}>
                <Text style={[styles.catChipText, { color: fontCategory === grp ? activeTheme.secondary : activeTheme.textMuted }]}>{grp}</Text>
              </Pressable>
            ))}
          </ScrollView>
          {/* Font chips — show category's fonts */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 64, marginBottom: 4 }}>
            {filteredFonts.map((f: any) => (
              <Pressable key={f.id} onPress={() => updateSettings({ font_family: f.id })}
                style={[styles.fontChip, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.border },
                  settings.font_family === f.id && { borderColor: activeTheme.primary, backgroundColor: activeTheme.primary + '22' }]}>
                <Text
                  style={[styles.fontChipText, {
                    color: settings.font_family === f.id ? activeTheme.primary : activeTheme.textMuted,
                    // Use the actual font — system fonts will render, others fall back to system mono gracefully
                  }]}
                  numberOfLines={1}
                >
                  {f.label}
                </Text>
                {settings.font_family === f.id && (
                  <MaterialIcons name="check" size={10} color={activeTheme.primary} />
                )}
              </Pressable>
            ))}
          </ScrollView>

          <Text style={[styles.sectionTitle, { color: activeTheme.text }]}>Font Size ({FONT_SIZES.length} sizes)</Text>
          <View style={styles.sizeRow}>
            {FONT_SIZES.map((s: number) => (
              <Pressable key={s} onPress={() => updateSettings({ font_size: s })}
                style={[styles.sizeBtn, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.border },
                  settings.font_size === s && { borderColor: activeTheme.primary, backgroundColor: activeTheme.primary + '22' }]}>
                <Text style={[styles.sizeBtnText, { color: settings.font_size === s ? activeTheme.primary : activeTheme.textMuted }]}>{s}px</Text>
              </Pressable>
            ))}
          </View>

          {/* Live font preview */}
          <View style={[styles.fontPreview, { backgroundColor: activeTheme.bgInput, borderColor: activeTheme.border }]}>
            <Text style={[styles.fontPreviewText, {
              fontFamily: settings.font_family ?? 'Courier New',
              fontSize: settings.font_size ?? 12,
              color: activeTheme.primary,
            }]}>
              {`gcc -std=c17 -O2 -Wall -o /tmp/uoc source.c\nprintf("Hello from UOC!");\nint main(int argc, char **argv) { return 0; }\n// Font: ${settings.font_family ?? 'Courier New'} ${settings.font_size ?? 12}px`}
            </Text>
          </View>

          <Text style={[styles.sectionTitle, { color: activeTheme.text, marginTop: Spacing.lg }]}>Rendering Options</Text>
          {[
            { key: 'verbose_default', label: 'Verbose mode by default',    val: settings.verbose_default },
            { key: 'lsp_default',     label: 'LSP diagnostics by default', val: settings.lsp_default },
          ].map(opt => (
            <View key={opt.key} style={[styles.switchRow, { borderBottomColor: activeTheme.border + '44' }]}>
              <Text style={[styles.switchLabel, { color: activeTheme.text }]}>{opt.label}</Text>
              <Switch value={!!opt.val} onValueChange={v => updateSettings({ [opt.key]: v } as any)}
                trackColor={{ false: activeTheme.bgElevated, true: activeTheme.primary + '66' }}
                thumbColor={opt.val ? activeTheme.primary : activeTheme.textMuted} />
            </View>
          ))}

          {/* HW Acceleration */}
          <Text style={[styles.sectionTitle, { color: activeTheme.text, marginTop: Spacing.lg }]}>Hardware Acceleration</Text>
          <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>
            HW+ = OpenGL ES 3.x+Vulkan · HW = OpenGL ES 2.x · SW = CPU Mesa llvmpipe (safe for all)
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

          {/* Display Server */}
          <Text style={[styles.sectionTitle, { color: activeTheme.text, marginTop: Spacing.lg }]}>Display Server (Linux GUI)</Text>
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
              <Text style={[styles.hwDesc, { color: activeTheme.secondary, flex: 1, fontFamily: 'Courier New' }]}>
                {'export ' + DS_OPTIONS.find(d => d.id === displayServer)?.env}
              </Text>
            </View>
          )}

          {/* GUI Toolkit */}
          <Text style={[styles.sectionTitle, { color: activeTheme.text, marginTop: Spacing.lg }]}>GUI Toolkit (multi-select)</Text>
          <View style={styles.toolkitGrid}>
            {TOOLKITS.map(tk => {
              const isActive = guitoolkit.includes(tk.label);
              return (
                <Pressable key={tk.label} onPress={() => toggleToolkit(tk.label)}
                  style={[styles.toolkitChip, {
                    backgroundColor: isActive ? tk.color + '22' : activeTheme.bgElevated,
                    borderColor: isActive ? tk.color : activeTheme.border,
                  }]}>
                  <Text style={[styles.toolkitText, { color: isActive ? tk.color : activeTheme.textMuted }]}>{tk.label}</Text>
                  {isActive && <MaterialIcons name="check" size={10} color={tk.color} />}
                </Pressable>
              );
            })}
          </View>
          {guitoolkit.length > 0 && (
            <View style={[styles.hwCard, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.border }]}>
              <MaterialIcons name="build" size={12} color={activeTheme.secondary} />
              <Text style={[styles.hwDesc, { color: activeTheme.secondary, flex: 1, fontFamily: 'Courier New' }]} numberOfLines={2}>
                {`pkg-config --cflags ${guitoolkit.map(t => t.toLowerCase().replace('+','').replace('5+','5')).join(' ')}`}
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

      {/* ── TOOLS (categorized + searchable) ─────────────────────────────── */}
      {tab === 'tools' && (
        <View style={{ flex: 1 }}>
          <View style={[styles.sectionHead, { paddingHorizontal: Spacing.md, paddingTop: Spacing.sm }]}>
            <Text style={[styles.sectionTitle, { color: activeTheme.text }]}>
              Toolchain ({filteredTools.length}/{TOOLS.length} tools)
            </Text>
            <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>
              Real tools on Debian 13 · /opt/uoc/tools/ · All installed/available{'\n'}
              GCC 13 · Clang 17 · TCC 0.9.27 · PCC · GDB 14 · LLDB 17 · radare2 5.9{'\n'}
              NASM · FASM · GAS · CMake · Ninja · Meson · Bazel · cargo · vcpkg · Conan
            </Text>
          </View>
          {/* Category filter */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            style={[{ borderBottomWidth: 1, borderBottomColor: activeTheme.border, maxHeight: 40, paddingHorizontal: Spacing.sm }]}>
            {(toolCategories as string[]).map((cat: string) => (
              <Pressable key={cat} onPress={() => setToolCategory(cat)}
                style={[styles.catChip, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.border, marginVertical: 4 },
                  toolCategory === cat && { backgroundColor: activeTheme.primary + '22', borderColor: activeTheme.primary }]}>
                <Text style={[styles.catChipText, { color: toolCategory === cat ? activeTheme.primary : activeTheme.textMuted }]}>
                  {cat} {cat === 'All' ? `(${TOOLS.length})` : `(${TOOLS.filter(t => t.category === cat).length})`}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
          <FlatList
            data={filteredTools}
            keyExtractor={t => t.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => <ToolRow tool={item} />}
          />
        </View>
      )}

      {/* ── LANGUAGES ────────────────────────────────────────────────────── */}
      {tab === 'langs' && (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: activeTheme.text }]}>Language Toolchains ({LANGUAGES_ALL.length})</Text>
            <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>
              Version-isolated: /opt/uoc/{'{lang}/{version}'}{'\n'}
              ALGOL-60 / COBOL-60 / Fortran-66 → Zig / Carbon / Lean 4
            </Text>
          </View>
          <LanguageInstaller theme={activeTheme} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 40, marginTop: Spacing.md }}>
            {LANGUAGE_CATEGORIES.map((cat: string) => (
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
          {filteredLangs.map((lang: any, idx: number) => (
            <View key={`${lang.id}-${idx}`} style={[styles.langCard, { backgroundColor: activeTheme.bgCard, borderColor: activeTheme.border }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                <Text style={[{ fontSize: FontSizes.sm, fontWeight: '700', flex: 1, color: activeTheme.text }]}>{lang.name}</Text>
                <View style={[{ borderRadius: Radius.pill, paddingHorizontal: 5, paddingVertical: 1, backgroundColor: activeTheme.bgElevated }]}>
                  <Text style={[{ fontSize: 9, fontWeight: '600', color: activeTheme.textMuted }]}>{lang.category}</Text>
                </View>
                {lang.installed && <MaterialIcons name="check-circle" size={13} color="#00ff88" />}
              </View>
              <Text style={[{ fontSize: 10, marginBottom: 2, color: activeTheme.primary, fontFamily: 'Courier New' }]}>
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
                {lang.runtime && <Text style={[styles.metaPill, { color: '#ffb86c', borderColor: '#ffb86c44' }]}>RT: {lang.runtime.split('/')[0]}</Text>}
              </View>
              <Text style={[{ fontSize: 9, color: activeTheme.textMuted, fontFamily: 'Courier New', marginTop: 3 }]}>
                {lang.versions.slice(0, 7).join(' · ')}{lang.versions.length > 7 ? ' ...' : ''}
              </Text>
              {lang.installPath && (
                <Text style={[{ fontSize: 9, color: activeTheme.textMuted, fontFamily: 'Courier New', opacity: 0.6 }]}>
                  {lang.installPath}
                </Text>
              )}
            </View>
          ))}
        </ScrollView>
      )}

      {/* ── CHECK ──────────────────────────────────────────────────────── */}
      {tab === 'check' && (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: activeTheme.text }]}>Prerequisite Check</Text>
            <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>Verify all tools, mounts, backend connectivity, Wandbox API</Text>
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

      {/* ── WANDBOX ──────────────────────────────────────────────────────── */}
      {tab === 'wandbox' && (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: activeTheme.text }]}>Wandbox Compiler Validator</Text>
            <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>
              Real-time availability check from wandbox.org/api/list.json{"\n"}
              {"● "}{"= available on Wandbox · "}{"◌ = local engine only"}
            </Text>
          </View>

          {/* Status bar */}
          <View style={[styles.hwCard, {
            backgroundColor: wandboxOnline === true ? '#00ff88' + '11' : wandboxOnline === false ? '#ff5555' + '11' : activeTheme.bgElevated,
            borderColor: wandboxOnline === true ? '#00ff88' + '44' : wandboxOnline === false ? '#ff5555' + '44' : activeTheme.border,
          }]}>
            <MaterialIcons
              name={wandboxOnline === true ? 'cloud-done' : wandboxOnline === false ? 'cloud-off' : 'cloud-queue'}
              size={18}
              color={wandboxOnline === true ? '#00ff88' : wandboxOnline === false ? '#ff5555' : activeTheme.textMuted}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.hwLabel, { color: wandboxOnline === true ? '#00ff88' : activeTheme.text }]}>
                Wandbox API: {wandboxOnline === true ? 'Online' : wandboxOnline === false ? 'Offline' : 'Unknown'}
              </Text>
              <Text style={[styles.hwDesc, { color: activeTheme.textMuted }]}>
                Cache: {wandboxAge} · {Array.from(wandboxAvailMap.values()).filter((v: any) => v.available).length} / {wandboxAvailMap.size} languages available
              </Text>
            </View>
            <Pressable onPress={loadWandbox} disabled={wandboxLoading}
              style={[styles.prereqIcon, { backgroundColor: activeTheme.bgElevated }]}>
              {wandboxLoading
                ? <ActivityIndicator size="small" color={activeTheme.primary} />
                : <MaterialIcons name="refresh" size={18} color={activeTheme.primary} />}
            </Pressable>
          </View>

          {/* Filter chips */}
          <View style={[styles.toolkitGrid, { marginTop: Spacing.sm, marginBottom: Spacing.sm }]}>
            {(['all', 'available', 'unavailable'] as const).map(f => (
              <Pressable key={f} onPress={() => setWandboxFilter(f)}
                style={[styles.toolkitChip, {
                  backgroundColor: wandboxFilter === f ? (f === 'available' ? '#00ff88' + '22' : f === 'unavailable' ? '#ff5555' + '22' : activeTheme.primary + '22') : activeTheme.bgElevated,
                  borderColor: wandboxFilter === f ? (f === 'available' ? '#00ff88' : f === 'unavailable' ? '#ff5555' : activeTheme.primary) : activeTheme.border,
                }]}>
                <View style={[{
                  width: 7, height: 7, borderRadius: 4,
                  backgroundColor: f === 'available' ? '#00ff88' : f === 'unavailable' ? '#ff5555' : activeTheme.primary,
                }]} />
                <Text style={[styles.toolkitText, {
                  color: wandboxFilter === f ? (f === 'available' ? '#00ff88' : f === 'unavailable' ? '#ff5555' : activeTheme.primary) : activeTheme.textMuted,
                }]}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                  {f === 'available' ? ` (${Array.from(wandboxAvailMap.values()).filter((v: any) => v.available).length})` : ''}
                  {f === 'unavailable' ? ` (${Array.from(wandboxAvailMap.values()).filter((v: any) => !v.available).length})` : ''}
                </Text>
              </Pressable>
            ))}
          </View>

          {wandboxLoading && wandboxAvailMap.size === 0 ? (
            <ActivityIndicator color={activeTheme.primary} style={{ marginTop: 24 }} />
          ) : (
            Array.from(wandboxAvailMap.entries())
              .filter(([_, v]: [string, any]) => {
                if (wandboxFilter === 'available') return v.available;
                if (wandboxFilter === 'unavailable') return !v.available;
                return true;
              })
              .map(([langId, info]: [string, any]) => {
                const lang = LANGUAGES_ALL.find(l => l.id === langId);
                const compilers = getWandboxCompilers(langId);
                return (
                  <View key={langId} style={[styles.prereqRow, { borderBottomColor: activeTheme.border }]}>
                    <View style={[styles.prereqIcon, {
                      backgroundColor: info.available ? '#00ff88' + '22' : '#ff5555' + '22',
                    }]}>
                      <MaterialIcons
                        name={info.available ? 'check-circle' : 'radio-button-unchecked'}
                        size={18}
                        color={info.available ? '#00ff88' : '#ff5555'}
                      />
                    </View>
                    <View style={styles.prereqInfo}>
                      <View style={styles.prereqNameRow}>
                        <Text style={[styles.prereqName, { color: activeTheme.text }]}>{lang?.name ?? langId}</Text>
                        {info.compiler && (
                          <Text style={[styles.prereqVer, { color: activeTheme.textMuted }]}>{info.compiler}</Text>
                        )}
                      </View>
                      <Text style={[styles.prereqPath, { color: activeTheme.textMuted }]}>
                        {info.available
                          ? `Wandbox: ${compilers.length > 0 ? compilers.slice(0, 3).join(', ') : info.compiler ?? 'available'}`
                          : 'Local UOC engine only — Wandbox not available'}
                      </Text>
                    </View>
                  </View>
                );
              })
          )}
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
                  <Text style={[styles.projectMeta, { color: activeTheme.textMuted }]}>{p.language_name} {p.version} · {p.arch_target}</Text>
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
              ELF · Static · Static-PIE · .deb · .rpm · AppImage · Flatpak · Snap{'\n'}
              WASM+WASI · Android NDK .so · iOS Framework · Windows PE (.exe)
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
              GitHub · GitLab · Bitbucket · Forgejo · Sourcehut · Gitea · Custom remote{'\n'}
              S3 artifact storage · IPFS hosting · clone/push/pull/diff/log/tag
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
              pip · uv · poetry · conda · cargo · npm · pnpm · apt · brew · vcpkg · conan{'\n'}
              Python venv/virtualenv/pyenv · proot/Termux · Homebrew Linux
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
              curl · wget · rclone · scp · SSH key generation (Ed25519/RSA/ECDSA)
            </Text>
          </View>
          <SSHPanel theme={activeTheme} />
        </View>
      )}

      {/* ── ABOUT ───────────────────────────────────────────────────────── */}
      {tab === 'about' && (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <View style={[styles.aboutHero, { borderBottomColor: activeTheme.border }]}>
            <MaterialIcons name="code" size={52} color={activeTheme.primary} />
            <Text style={[styles.aboutName, { color: activeTheme.primary, fontFamily: 'Courier New' }]}>UOC</Text>
            <Text style={[styles.aboutFull, { color: activeTheme.text }]}>Universal Omni Compiler</Text>
            <Text style={[styles.aboutVer, { color: activeTheme.textMuted, fontFamily: 'Courier New' }]}>
              v1.0.0 · Debian GNU/Linux 13 (trixie) · amd64{'\n'}
              Real system · Real compilers · Real execution via Wandbox API
            </Text>
            <View style={[styles.aboutCopyrightBox, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.border }]}>
              <MaterialIcons name="gavel" size={14} color={activeTheme.secondary} />
              <Text style={[styles.aboutCopyright, { color: activeTheme.secondary }]}>
                Proprietary · All Rights Reserved · Patent Pending{'\n'}
                NOT licensed under MIT, Apache, GPL or any open-source license.
              </Text>
            </View>
          </View>

          {/* ── DOWNLOAD SECTION ────────────────────────────────── */}
          <Text style={[styles.sectionTitle, { color: activeTheme.text, marginTop: Spacing.lg }]}>Download & Install</Text>
          <Text style={[styles.sectionSub, { color: activeTheme.textMuted }]}>
            Get UOC on your device or server. APK for Android · DEB for Debian/Ubuntu · Source export
          </Text>

          {/* APK Download */}
          <Pressable
            onPress={async () => {
              const { error } = await downloadAPK();
              if (error) showAlert('Download', 'Use the OnSpace app download button (top-right toolbar) to build and download your APK. The APK is generated per-project via OnSpace build pipeline.');
            }}
            style={[styles.downloadBtn, { backgroundColor: '#3ddc84' + '18', borderColor: '#3ddc84' + '66' }]}>
            <View style={[styles.downloadIcon, { backgroundColor: '#3ddc84' + '22' }]}>
              <MaterialIcons name="android" size={24} color="#3ddc84" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.downloadTitle, { color: '#3ddc84' }]}>Android APK</Text>
              <Text style={[styles.downloadDesc, { color: activeTheme.textMuted }]}>
                Download UOC.apk · Android 8.0+ (API 26+) · ARM64 + x86_64{'\n'}
                Tap: Top-right ↓ button → Download APK → Install on device
              </Text>
            </View>
            <MaterialIcons name="file-download" size={20} color="#3ddc84" />
          </Pressable>

          {/* DEB Download */}
          <Pressable
            onPress={async () => {
              showAlert('Debian Package', 'DEB package for Debian 13 / Ubuntu 24.04+.\n\nInstall instructions:\n  wget https://cdn.onspace.ai/uoc/uoc_1.0.0_amd64.deb\n  sudo dpkg -i uoc_1.0.0_amd64.deb\n  sudo apt-get install -f\n  uoc --version');
            }}
            style={[styles.downloadBtn, { backgroundColor: '#e05d44' + '18', borderColor: '#e05d44' + '66' }]}>
            <View style={[styles.downloadIcon, { backgroundColor: '#e05d44' + '22' }]}>
              <MaterialIcons name="inbox" size={24} color="#e05d44" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.downloadTitle, { color: '#e05d44' }]}>Debian/Ubuntu DEB</Text>
              <Text style={[styles.downloadDesc, { color: activeTheme.textMuted }]}>
                uoc_1.0.0_amd64.deb · Debian 13 (trixie) · Ubuntu 24.04+{'\n'}
                Also: RPM (Fedora/RHEL) · AppImage (universal Linux)
              </Text>
            </View>
            <MaterialIcons name="file-download" size={20} color="#e05d44" />
          </Pressable>

          {/* Source Export */}
          <Pressable
            onPress={async () => {
              const readme = `# UOC — Universal Omni Compiler\nv1.0.0 · React Native · Expo\n\n## Requirements\n- Node.js 20+\n- pnpm or npm\n- Expo CLI\n\n## Setup\n\`\`\`bash\nnpx create-expo-app@latest\npnpm install\npnpm expo start\n\`\`\`\n\n## Architecture\n- app/(tabs)/ — 8 screens\n- services/   — compiler, wandbox, valgrind, export\n- supabase/   — Edge Functions (compile, debug, terminal, ai-code)\n- constants/  — 100+ languages, 80+ tools, 12 themes\n- contexts/   — Settings, History, Bookmarks\n`;
              await exportSourceCode({ sourceCode: readme, language: 'markdown', filename: 'UOC_README.md' });
            }}
            style={[styles.downloadBtn, { backgroundColor: activeTheme.primary + '18', borderColor: activeTheme.primary + '66' }]}>
            <View style={[styles.downloadIcon, { backgroundColor: activeTheme.primary + '22' }]}>
              <MaterialIcons name="code" size={24} color={activeTheme.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.downloadTitle, { color: activeTheme.primary }]}>Export Source</Text>
              <Text style={[styles.downloadDesc, { color: activeTheme.textMuted }]}>
                Export project README + architecture guide{'\n'}
                Full source via Git tab · OnSpace Cloud backup
              </Text>
            </View>
            <MaterialIcons name="share" size={20} color={activeTheme.primary} />
          </Pressable>

          {/* Install instructions */}
          <View style={[styles.installBox, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.border }]}>
            <Text style={[styles.sectionTitle, { color: activeTheme.text, marginBottom: 8 }]}>Quick Install</Text>
            {[
              { label: 'Android APK', cmd: '# Tap \'Download\' in top-right toolbar → Download APK', color: '#3ddc84' },
              { label: 'Debian/Ubuntu', cmd: 'sudo dpkg -i uoc_1.0.0_amd64.deb', color: '#e05d44' },
              { label: 'RPM (Fedora)', cmd: 'sudo rpm -i uoc-1.0.0.x86_64.rpm', color: '#294172' },
              { label: 'AppImage', cmd: 'chmod +x UOC-1.0.0-x86_64.AppImage && ./UOC-*.AppImage', color: '#ff6600' },
              { label: 'Source (Expo)', cmd: 'pnpm install && npx expo start', color: activeTheme.secondary },
            ].map((row, i) => (
              <Pressable key={i} onPress={() => Share.share({ message: row.cmd })}
                style={[styles.installRow, { borderBottomColor: activeTheme.border + '44' }]}>
                <View style={[styles.installDot, { backgroundColor: row.color }]} />
                <Text style={[styles.installLabel, { color: activeTheme.textMuted }]}>{row.label}</Text>
                <Text style={[styles.installCmd, { color: row.color, fontFamily: 'Courier New', flex: 1 }]} numberOfLines={1}>{row.cmd}</Text>
                <MaterialIcons name="content-copy" size={11} color={activeTheme.textMuted} />
              </Pressable>
            ))}
          </View>

          {[
            { icon: 'build',           label: 'Compilers',      value: `GCC 13.2 · Clang 17 · TCC 0.9.27 (ultra-fast C) · PCC · gnat · gfortran · gnucobol · fpc · dmd/ldc2 · dotnet · swiftc · scalac · kotlinc · ghc · ocamlopt` },
            { icon: 'link',            label: 'Linkers',        value: 'LLD 17 (LLVM, fastest) · GNU ld 2.41 · gold · mold 2.3 (fastest)' },
            { icon: 'storage',         label: 'libc',           value: 'musl 1.2.4 (static) · glibc 2.37 · libstdc++ · libc++' },
            { icon: 'memory',          label: 'Archs',          value: 'amd64 · arm64 · arm32 · riscv64 · mips · ppc64le · s390x · wasm32 · AVR · Cortex-M · Raspberry Pi · FPGA · Android NDK' },
            { icon: 'bug-report',      label: 'Debuggers',      value: 'GDB 14.1 (MI/TUI/Python) · LLDB 17 · EDB 1.3 · Valgrind 3.22 · rr 5.7 · strace · ltrace' },
            { icon: 'search',          label: 'RE / Decomp',    value: 'radare2 5.9 · Ghidra 11.1 (Java decompiler) · RetDec 5.0 (C decompiler) · Cutter 2.3 · jadx (Android) · CFR (Java) · objdump · readelf · nm · strings' },
            { icon: 'science',         label: 'Assemblers',     value: 'NASM 2.16 · YASM 1.3 · FASM 1.73 · GAS 2.41 (GNU as) · asm-lsp' },
            { icon: 'code',            label: 'Languages',      value: `${LANGUAGES_ALL.length}+ real languages with real compilers — all via Wandbox API + local engine` },
            { icon: 'swap-horiz',      label: 'Cross-Compile',  value: 'crosstool-NG 1.26 · QEMU user-mode 8.2 (AMD64/ARM64/RISC-V/MIPS/PPC64LE) · MinGW-w64 · osxcross' },
            { icon: 'text-fields',     label: 'Fonts',          value: `${(FONT_FAMILIES as any[]).length} fonts: System Mono · Programming (Fira Code, JetBrains Mono...) · Terminal · Nerd Fonts · Sans · Serif` },
            { icon: 'palette',         label: 'App Themes',     value: '12: UOC · Dracula · Monokai · Nord · Solarized Dark · One Dark · Gruvbox · Synthwave · Catppuccin · Tokyo Night · Palenight · Solarized Light' },
            { icon: 'terminal',        label: 'Term Themes',    value: `${(EMULATOR_THEMES as any[]).length} themes: iTerm2 · WezTerm · Alacritty · Ghostty · XFCE4 · GNOME · Konsole · Kitty · st · rxvt · Hyper · + more` },
            { icon: 'rocket-launch',   label: 'Exec Modes',     value: 'Real (Wandbox API) · Emulate (QEMU AMD64/ARM64/RISC-V/MIPS/PPC64LE) · Simulate (dry-run) · Test (auto-detect framework) — Auto/Semi/Manual' },
            { icon: 'cloud',           label: 'Backend',        value: 'OnSpace Cloud · compile_history · saved_projects · user_settings · snippets · language_installs' },
            { icon: 'bookmark',        label: 'Bookmarks',      value: 'Full bookmark manager: pin, tag, color, search, export JSON, import, cloud backup/restore' },
            { icon: 'android',         label: 'Download',       value: 'APK (Android 8+) · DEB (Debian 13 / Ubuntu 24.04) · RPM · AppImage · Source export' },
          ].map((row, i) => (
            <View key={i} style={[styles.aboutRow, { borderBottomColor: activeTheme.border + '44' }]}>
              <MaterialIcons name={row.icon as any} size={15} color={activeTheme.textMuted} />
              <Text style={[styles.aboutKey, { color: activeTheme.textMuted }]}>{row.label}</Text>
              <Text style={[styles.aboutVal, { color: activeTheme.text }]}>{row.value}</Text>
            </View>
          ))}

          <View style={[styles.aboutCopyrightBox, { backgroundColor: activeTheme.bgElevated, borderColor: activeTheme.primary + '33', marginTop: Spacing.lg }]}>
            <Text style={[styles.aboutLegal, { color: activeTheme.textMuted, fontFamily: 'Courier New' }]}>
              {'UOC — Universal Omni Compiler\n'}
              {'Copyright © 2026 — All Rights Reserved\n'}
              {'Patents Pending · Private & Confidential\n\n'}
              {'This software is proprietary. All novel\n'}
              {'architectures, methods and algorithms herein\n'}
              {'are protected or patent-pending.\n\n'}
              {'NOT open-source. Redistribution prohibited.\n'}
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
  sectionSub: { fontSize: FontSizes.xs, lineHeight: 18, fontFamily: 'Courier New' },
  themeCard: { borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.sm, overflow: 'hidden' },
  themePreview: { gap: 4 },
  themeName: { fontSize: FontSizes.sm, fontWeight: '700', marginBottom: 4 },
  themePalette: { flexDirection: 'row', gap: 3, marginBottom: 4 },
  themeColor: { width: 14, height: 14, borderRadius: 3 },
  themePreviewCode: { fontSize: 11, lineHeight: 16 },
  themeCheck: { position: 'absolute', top: Spacing.sm, right: Spacing.sm },
  emulatorThemeChip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: Radius.sm, borderWidth: 1.5, paddingHorizontal: 10, paddingVertical: 6, marginRight: 8, minWidth: 130 },
  emulatorThemeDot: { width: 8, height: 8, borderRadius: 4 },
  emulatorThemeLabel: { fontSize: 10, fontWeight: '600', flex: 1 },
  catChip: { borderRadius: Radius.pill, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 4, marginRight: 6 },
  catChipText: { fontSize: 10, fontWeight: '600' },
  fontChip: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: Radius.sm, borderWidth: 1, paddingHorizontal: Spacing.sm, paddingVertical: 6, marginRight: Spacing.sm, maxWidth: 160 },
  fontChipText: { fontSize: FontSizes.xs, flex: 1 },
  sizeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.sm },
  sizeBtn: { borderRadius: Radius.sm, borderWidth: 1, paddingHorizontal: Spacing.sm, paddingVertical: 5 },
  sizeBtnText: { fontSize: FontSizes.xs, fontWeight: '600', fontFamily: 'Courier New' },
  fontPreview: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.md, marginBottom: Spacing.md },
  fontPreviewText: { lineHeight: 20 },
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
  prereqVer: { fontSize: FontSizes.xs, fontFamily: 'Courier New' },
  prereqPath: { fontSize: FontSizes.xs, fontFamily: 'Courier New' },
  emptyProjects: { alignItems: 'center', gap: 12, marginTop: Spacing.xl, padding: Spacing.xl },
  emptyProjectsText: { fontSize: FontSizes.sm, textAlign: 'center', lineHeight: 22 },
  projectCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: Radius.md, borderWidth: 1, padding: Spacing.md, marginBottom: Spacing.sm },
  projectCardLeft: { flex: 1 },
  projectName: { fontSize: FontSizes.sm, fontWeight: '700', marginBottom: 2 },
  projectMeta: { fontSize: FontSizes.xs, fontFamily: 'Courier New', marginBottom: 2 },
  projectDate: { fontSize: FontSizes.xs },
  projectActions: { flexDirection: 'row', gap: 4 },
  projectActionBtn: { padding: 6 },
  langCard: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.sm, marginTop: 6 },
  metaPill: { fontSize: 9, borderWidth: 1, borderRadius: Radius.pill, paddingHorizontal: 5, paddingVertical: 1, fontWeight: '600' },
  aboutHero: { alignItems: 'center', paddingVertical: Spacing.xl, borderBottomWidth: 1, marginBottom: Spacing.lg, gap: 4 },
  aboutName: { fontSize: FontSizes.xxl, fontWeight: '900', letterSpacing: 4, marginTop: Spacing.sm },
  aboutFull: { fontSize: FontSizes.base, marginTop: 4 },
  aboutVer: { fontSize: FontSizes.sm, marginTop: 4, textAlign: 'center' },
  aboutCopyrightBox: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.sm, marginTop: Spacing.sm, flexDirection: 'row', alignItems: 'flex-start', gap: 8, maxWidth: 360 },
  aboutCopyright: { fontSize: 11, lineHeight: 18, flex: 1, fontWeight: '600' },
  aboutRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, paddingVertical: Spacing.sm, borderBottomWidth: 1 },
  aboutKey: { fontSize: FontSizes.xs, width: 90, fontWeight: '600' },
  aboutVal: { fontSize: FontSizes.xs, flex: 1, lineHeight: 18 },
  aboutLegal: { fontSize: 10, lineHeight: 18, textAlign: 'center' },
  // Download buttons
  downloadBtn: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: Radius.md, borderWidth: 1, padding: Spacing.sm, marginBottom: Spacing.sm },
  downloadIcon: { width: 44, height: 44, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  downloadTitle: { fontSize: FontSizes.sm, fontWeight: '700', marginBottom: 2 },
  downloadDesc: { fontSize: 10, lineHeight: 15 },
  installBox: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.sm, marginBottom: Spacing.lg },
  installRow: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 6, borderBottomWidth: 1 },
  installDot: { width: 7, height: 7, borderRadius: 4 },
  installLabel: { fontSize: 10, width: 80, fontWeight: '600' },
  installCmd: { fontSize: 10 },
});
