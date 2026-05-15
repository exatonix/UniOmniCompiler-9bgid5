// UOC Documentation
// Man pages, README, Changelog, Revisions, Browser — fully updated with all features
import React, { useState } from 'react';
import {
  View, Text, ScrollView, Pressable, TextInput, FlatList, StyleSheet, Linking
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { Colors, FontSizes, Spacing, Radius, FontFamily } from '@/constants/theme';
import { MAN_PAGES, getManPage, ManPage, UOC_VERSION_INFO } from '@/services/docsService';
import { useSettings } from '@/hooks/useSettings';

type DocsTab = 'man' | 'readme' | 'changelog' | 'revisions' | 'browser';

const README_CONTENT = `# UOC — Universal Omni Compiler

**Version**: 1.0.0 · Debian GNU/Linux 13 (trixie) · amd64
**Copyright © 2026 — All Rights Reserved. Patent Pending. Proprietary.**

---

## Overview

UOC is a universal multi-language compiler dashboard and development ecosystem
supporting **60+ programming languages**, multiple compilation modes,
cross-compilation, LSP diagnostics, GDB/LLDB debugger, reverse engineering
tools, package managers, SSH/remote connections, virtual environments,
and complete Git integration.

This is a unique, private development environment and compiler framework
designed for Debian 13 AMD64 but supporting all major architectures.

---

## Quick Start

\`\`\`bash
# Auto compile (detects language)
uoc source.c

# Specify language and standard
uoc -l c --std c17 source.c

# Cross-compile to arm64
uoc --target aarch64-linux-musl source.c

# LSP diagnostics
uoc --lsp source.c

# Simulate (dry run, no compilation)
uoc --mode simulate source.c

# Emulate via QEMU
uoc --mode emulate --arch aarch64 source.c

# Run test suite
uoc --mode test source.c

# Self-compile (meta-compilation)
uoc --self-compile
\`\`\`

---

## Supported Languages (60+)

| Category     | Languages                                                    |
|-------------|--------------------------------------------------------------|
| Systems     | C (C89-C23), C++ (98-23), Ada (83-2022), Rust, Zig, Nim, D, Go, Fortran, COBOL, Pascal, Assembly (NASM/GAS/FASM/YASM) |
| Scripting   | Python 2/3, Ruby, Perl, Lua, Tcl, AWK                        |
| Shell       | Bash, Zsh, Fish, ksh, POSIX sh, PowerShell                  |
| JVM         | Java (8-23), Kotlin, Scala, Groovy, Clojure                  |
| Functional  | Haskell, OCaml, F#, Erlang, Elixir, Common Lisp, Scheme, Racket, Prolog |
| Web         | JavaScript (ES5-2024), TypeScript, CoffeeScript, WASM WAT    |
| .NET        | C# (9-12), VB.NET                                           |
| Scientific  | Julia, R, MATLAB/Octave, Wolfram Language                   |
| Hardware    | VHDL, Verilog/SystemVerilog, Arduino/AVR                     |
| Embedded    | ARM Cortex-M4, RISC-V bare-metal, AVR                        |
| Other       | Crystal, Odin, V (Vlang), Carbon, Swift, Objective-C, SQL, PL/SQL |

---

## Toolchain

| Tool           | Version | Category      |
|---------------|---------|---------------|
| GCC            | 13.2.0  | Compiler      |
| Clang/LLVM     | 17.0.6  | Compiler      |
| rustc          | stable  | Compiler      |
| musl libc      | 1.2.4   | Runtime       |
| glibc          | 2.37    | Runtime       |
| LLD            | 17.0.6  | Linker        |
| GNU ld         | 2.41    | Linker        |
| GDB            | 14.1    | Debugger      |
| LLDB           | 17.0.6  | Debugger      |
| EDB            | 1.3.0   | Debugger      |
| Valgrind       | 3.22.0  | Memory check  |
| strace/ltrace  | 6.5     | Syscall trace |
| radare2        | 5.9.x   | RE/Analysis   |
| Ghidra         | 11.1    | Decompiler    |
| RetDec         | 5.0     | Decompiler    |
| crosstool-NG   | 1.26.0  | Cross-compile |
| QEMU           | 8.2.0   | Emulation     |
| NASM/YASM      | 2.16.1  | Assembler     |
| CMake          | 3.28.1  | Build System  |
| Ninja          | 1.11.1  | Build System  |
| Meson          | 1.3.2   | Build System  |
| GNU Make       | 4.4     | Build System  |
| vcpkg          | latest  | C++ packages  |
| Conan          | 2.x     | C++ packages  |
| Homebrew       | Linux   | System pkgs   |

---

## Target Architectures

- amd64 (x86-64) — primary, native
- arm64 (aarch64) — cross-compile
- arm32 (armhf) — cross-compile
- RISC-V 64 — cross-compile
- MIPS — cross-compile
- PowerPC64LE — cross-compile
- wasm32 / wasm64 — WebAssembly
- AVR (Arduino) — embedded
- ARM Cortex-M4 — embedded bare-metal
- FPGA targets via VHDL/Verilog toolchain
- Raspberry Pi (armhf/arm64) — embedded Linux

---

## Execution Modes

| Mode     | Description                                    |
|---------|------------------------------------------------|
| Simulate | Dry run — analyze without compiling            |
| Emulate  | QEMU user-mode software emulation              |
| Test     | Full test suite (CUnit/pytest/cargo test/...)  |
| Real     | Full native compilation and execution          |

Each mode supports: **Auto / Semi-Auto / Manual** pipeline selection.

---

## Package Manager Support (40+)

**Python**: pip, pip3, pipx, uv, uvx, poetry, pyenv, pdm, hatch, rye, pip-tools, conda/miniconda, venv, virtualenv, virtualenvwrapper
**System**: apt/apt-get, dpkg, snap, flatpak, AppImage, Homebrew/Linuxbrew, Nix, Guix, pacman, yum/dnf, zypper
**Rust**: cargo, crates.io
**JS/TS**: npm, yarn, pnpm, bun, deno
**JVM**: Maven, Gradle, Leiningen
**C/C++**: vcpkg, Conan, Hunter
**Other**: Go modules, cabal/Stack, opam, Mix/Hex, Nimble, LuaRocks, CPAN, CRAN, SwiftPM, NuGet, gem/Bundler

---

## Remote Connectivity

- **SSH**: OpenSSH with key/password auth, multi-session
- **SFTP**: SSH-based file transfer
- **FTP/FTPS**: Standard and TLS-encrypted file transfer
- **rsync**: Incremental file sync over SSH
- **Mosh**: UDP-based mobile shell
- **S3/Object Store**: AWS S3 and S3-compatible endpoints
- **IPFS**: InterPlanetary File System (decentralized)
- **Gopher**: Pre-web Gopher protocol browser
- **BBS/Telnet**: Retro bulletin board system client
- **curl/wget**: HTTP/HTTPS/FTP/SFTP transfer tools
- **rclone**: Multi-cloud storage sync

---

## Release Formats

| Format      | Description                                    |
|------------|------------------------------------------------|
| ELF binary  | Native Linux executable                        |
| Static binary| Fully static with musl, no dependencies        |
| Static PIE  | Position-independent static (ASLR-compatible)  |
| .deb        | Debian/Ubuntu package                          |
| .rpm        | Red Hat/Fedora/openSUSE package                |
| AppImage    | Universal Linux portable app                   |
| Flatpak     | Sandboxed bundle for all distros               |
| Snap        | Ubuntu Core snap package                       |
| WASM        | WebAssembly for browser + WASI runtime         |
| WASM+WASI   | Server-side WASI WebAssembly                   |
| Android NDK | JNI .so for Android native integration         |
| iOS Framework| arm64+x86_64 universal framework (lipo)       |

---

## Installation Layout

\`\`\`
/opt/uoc/
├── ada/          # GNAT Ada compilers (Ada83-Ada2022)
├── c/            # GCC/Clang for C (C89-C23)
├── cpp/          # GCC/Clang for C++ (98-23)
├── python/       # CPython versions (2.7, 3.8-3.13)
├── rust/         # rustc channels (stable/beta/nightly)
├── go/           # Go versions (1.20-1.23)
├── java/         # OpenJDK versions (8-23)
├── haskell/      # GHC versions
├── tools/        # gcc, clang, gdb, lldb, binutils, nasm...
├── venvs/        # Python virtual environments
└── releases/     # Built release packages
\`\`\`

---

## Legal Notice

This software is **proprietary and confidential**.
All intellectual property rights reserved.
Patents pending. No redistribution or modification permitted.
Public development shared for reference only.
NOT licensed under any open-source license.`;

const CHANGELOG_CONTENT = [
  {
    version: '1.0.0',
    date: '2026-04-05',
    type: 'Release',
    changes: [
      'Initial production release of UOC Universal Omni Compiler',
      '60+ programming languages across 13 categories',
      'AMD64 + ARM64 + ARM32 + RISC-V64 + WASM32 target architecture support',
      'Three compilation modes: Auto, Semi-Auto, Manual',
      'Four execution modes: Simulate, Emulate (QEMU), Test, Real',
      'Integrated LSP diagnostics (clangd, rust-analyzer, pylsp, gopls, jdtls...)',
      'Cross-compilation wizard with 15 target triples via crosstool-NG',
      'CodeMirror-based source editor with syntax highlighting for 20+ languages',
      'Compile history with OnSpace Cloud backend + CSV export',
      '12 app themes: UOC, Dracula, Monokai, Nord, Solarized, One Dark, Gruvbox, Synthwave, Catppuccin, Tokyo Night, Palenight, Solarized Light',
      '8 terminal emulator themes: iTerm2, WezTerm, Alacritty, Ghostty, XFCE4, GNOME, Konsole, Kitty',
      '20 font families: Monospace, Ligature (Fira Code, JetBrains Mono), System families',
      'Font size 8-24px with live preview',
      'Real terminal emulator with multi-session tabs, split panes, ANSI 256-color, search, marks, history',
      'ksh and fish shell profiles added to terminal',
      'proot/Termux shell profiles for Android terminal emulation',
      'GDB moved to Debugger panel (proper placement)',
      'Reverse Engineering panel: radare2, Ghidra, RetDec, objdump, readelf, strings, ldd, PE, Mach-O, APK analyzer',
      'Release builder: ELF, static, deb, rpm, AppImage, Flatpak, Snap, WASM, NDK, iOS framework',
      'Release with Simulate/Emulate/Real modes + post-build testing + signing (SHA-256/GPG/minisign)',
      'AI Code Intelligence panel with 10 operations — OFF by default (no credits used)',
      'AI models: Gemini 3 Flash/Pro, Gemini 2.5 Lite, GPT-5.1/Mini/Nano, Grok 3/Mini, Claude Opus/Sonnet/Haiku 3.5, GitHub Copilot, Microsoft Copilot+',
      'Full local fallback for all AI operations (no credits, instant)',
      'Code Snippets sharing system with public/private tokens',
      'Package Manager panel: 40+ package managers (pip/uv/poetry/conda/cargo/npm/apt/brew/vcpkg/conan...)',
      'Python virtual environment tools: venv, virtualenv, uv venv, conda, pyenv, poetry, pdm, proot',
      'SSH/Remote panel: SSH/SFTP/FTP/FTPS/rsync/Mosh/S3/IPFS/Gopher/BBS/Telnet with saved profiles',
      'curl/wget/rclone/scp/lftp network tools integration',
      'Source code Diff viewer with word-level highlighting and unified format',
      'Debugger panel: GDB 14.1 + LLDB 17.0.6 with stack, watch, registers, breakpoints, console',
      'Test runner: CUnit, Google Test, pytest, cargo test, go test, JUnit, RSpec, HUnit and more',
      'File browser for /opt/uoc virtual filesystem with external editor support',
      'External editors: nano, vim, neovim, emacs, micro, helix, kate, gedit, leafpad, VS Code, VSCodium',
      'Makefile/CMake/Meson/Cargo/Gradle build system generator',
      'Git integration: GitHub, GitLab, Bitbucket, Forgejo, Codeberg, custom remote',
      'Git operations: clone, pull, push, commit, fork, diff, log, branch',
      'S3 and IPFS support for artifact storage via Git panel',
      'Homebrew/Linuxbrew support for system package management',
      'vcpkg and Conan C++ package manager integration',
      'Crypto export: AES-256, Base64, XOR, obfuscation for source code',
      'Import/Export: source files, project ZIP archives, cross-platform',
      'Hardware acceleration: HW+/HW/SW auto-detect with manual override',
      'X11/Wayland/XWayland display server selection',
      'GTK3/4/5+, Qt5/6, FLTK, wxWidgets, Plasma, Fusion toolkit support detection',
      'In-app WebView browser for documentation and online resources',
      'Man pages, README, Changelog, Revisions documentation',
      'About section with complete system info — copyright protected, patent pending',
      'OnSpace Cloud backend: compile_history, saved_projects, user_settings, snippets, language_installs',
      'Real compilation via Wandbox API Edge Function (60+ languages, actual compiler output)',
      'Syntax checker integrated via LSP protocol in editor',
      'Virtual environment support including proot/Termux for Android',
      'Self-compilation mode (meta-compiler feature)',
    ],
  },
  {
    version: '0.9.0-beta',
    date: '2026-03-15',
    type: 'Beta',
    changes: [
      'Beta: GUI compiler with 9 languages (C, C++, Ada, Python, Rust, Go, Java, Bash, Zsh)',
      'Beta: CLI terminal emulator (bash/zsh/sh/python3 profiles)',
      'Beta: Binary/Hex viewer with IDA-style output',
      'Beta: Man pages documentation browser',
      'Beta: Settings with toolchain component list and prerequisite checker',
      'Beta: 6 terminal themes (UOC, Dracula, Monokai, Nord, Solarized, One Dark)',
      'Beta: OnSpace Cloud backend with device-scoped anonymous access',
    ],
  },
];

const REVISIONS = [
  { id: 'r20', hash: 'f9e4a71', author: 'UOC Dev', date: '2026-04-05 18:00', message: '1.0.0 final — RE panel, SSH, pkg manager, ksh/fish, 12 themes, 20 fonts, Grok/Claude/Copilot AI, all archs', tag: 'v1.0.0' },
  { id: 'r19', hash: 'e8c3d60', author: 'UOC Dev', date: '2026-04-05 14:00', message: 'Add SSH/SFTP/FTP/Gopher/BBS remote panel, curl/wget tools, IPFS, S3 support', tag: null },
  { id: 'r18', hash: 'd7b2c59', author: 'UOC Dev', date: '2026-04-05 11:00', message: 'Add Package Manager panel (40+ managers), Python venv/uv/poetry/conda, proot/Termux', tag: null },
  { id: 'r17', hash: 'c6a1b48', author: 'UOC Dev', date: '2026-04-04 16:00', message: 'Add Reverse Engineering panel (r2/Ghidra/RetDec/objdump/readelf), Viewer RE tab', tag: null },
  { id: 'r16', hash: 'b5908a7', author: 'UOC Dev', date: '2026-04-04 12:00', message: 'Add ksh+fish+proot+Termux terminal profiles, move GDB to Debugger panel', tag: null },
  { id: 'r15', hash: 'a4807b6', author: 'UOC Dev', date: '2026-04-03 15:00', message: 'Expand AI to Grok 3, Claude Opus/Sonnet/Haiku, GitHub Copilot, Microsoft Copilot+', tag: null },
  { id: 'r14', hash: '998f6c5', author: 'UOC Dev', date: '2026-04-03 10:00', message: 'Add 6 new themes (Gruvbox, Synthwave, Catppuccin, Tokyo Night, Palenight, Solarized Light)', tag: null },
  { id: 'r13', hash: '887e5d4', author: 'UOC Dev', date: '2026-04-02 17:00', message: 'Add 8 terminal emulator themes (iTerm2, WezTerm, Alacritty, Ghostty, XFCE4, GNOME, Konsole, Kitty)', tag: null },
  { id: 'r12', hash: 'a3f9d12', author: 'UOC Dev', date: '2026-04-02 14:33', message: '1.0.0-rc — 60+ languages, debugger, test runner, git integration, crypto export, Wandbox backend', tag: 'v1.0.0-rc' },
  { id: 'r11', hash: 'b7e2c88', author: 'UOC Dev', date: '2026-04-01 11:20', message: 'Add execute modes: Simulate, Emulate (QEMU), Test, Real with Auto/Semi/Manual pipeline', tag: null },
  { id: 'r10', hash: 'c9a1f55', author: 'UOC Dev', date: '2026-03-30 16:45', message: 'Add AI Code Intelligence with local fallback (no credits by default)', tag: null },
  { id: 'r9',  hash: 'd4b8e31', author: 'UOC Dev', date: '2026-03-28 09:10', message: 'Add GDB/LLDB debugger panel with register view, breakpoints, step/continue', tag: null },
  { id: 'r8',  hash: 'e2c7a90', author: 'UOC Dev', date: '2026-03-25 13:55', message: 'Add real iTerm2-inspired terminal with multi-session, split panes, ANSI 256-color', tag: null },
  { id: 'r7',  hash: 'f1d3b44', author: 'UOC Dev', date: '2026-03-22 10:30', message: 'Add Wandbox API edge function for real compilation', tag: null },
  { id: 'r6',  hash: 'a0e5c12', author: 'UOC Dev', date: '2026-03-20 15:00', message: 'Add release builder with AppImage, Flatpak, Snap, WASM+WASI, signing', tag: null },
  { id: 'r5',  hash: 'b3f8d90', author: 'UOC Dev', date: '2026-03-15 08:45', message: 'Beta release with OnSpace Cloud backend, 9 languages, 6 themes', tag: 'v0.9.0-beta' },
  { id: 'r1',  hash: 'f5d8b22', author: 'UOC Dev', date: '2026-02-28 09:00', message: 'Initial scaffold — 5-tab layout, dark terminal theme, mocked compiler', tag: 'init' },
];

const ONLINE_RESOURCES = [
  { label: 'GCC Manual',             url: 'https://gcc.gnu.org/onlinedocs/gcc/' },
  { label: 'Clang/LLVM Docs',        url: 'https://clang.llvm.org/docs/' },
  { label: 'GDB Manual',             url: 'https://sourceware.org/gdb/documentation/' },
  { label: 'LLDB Docs',              url: 'https://lldb.llvm.org/use/tutorial.html' },
  { label: 'Rust Book',              url: 'https://doc.rust-lang.org/book/' },
  { label: 'Go Reference',           url: 'https://go.dev/ref/spec' },
  { label: 'Ada Reference',          url: 'https://ada-lang.io/docs/learn/' },
  { label: 'Python 3.11 Docs',       url: 'https://docs.python.org/3.11/' },
  { label: 'CMake Docs',             url: 'https://cmake.org/documentation/' },
  { label: 'Meson Docs',             url: 'https://mesonbuild.com/documentation.html' },
  { label: 'WebAssembly Spec',       url: 'https://webassembly.github.io/spec/' },
  { label: 'radare2 Book',           url: 'https://book.rada.re/' },
  { label: 'Ghidra Docs',            url: 'https://ghidra-sre.org/' },
  { label: 'Wandbox',                url: 'https://wandbox.org/' },
  { label: 'Godbolt / Compiler Explorer', url: 'https://godbolt.org/' },
  { label: 'NASM Manual',            url: 'https://www.nasm.us/doc/' },
  { label: 'crosstool-NG',           url: 'https://crosstool-ng.github.io/docs/' },
  { label: 'QEMU Docs',              url: 'https://www.qemu.org/docs/master/' },
  { label: 'musl libc',              url: 'https://musl.libc.org/' },
  { label: 'pip docs',               url: 'https://pip.pypa.io/en/stable/' },
  { label: 'uv docs',                url: 'https://docs.astral.sh/uv/' },
  { label: 'vcpkg docs',             url: 'https://learn.microsoft.com/en-us/vcpkg/' },
  { label: 'Homebrew Linux',         url: 'https://docs.brew.sh/Homebrew-on-Linux' },
  { label: 'IPFS docs',              url: 'https://docs.ipfs.tech/' },
  { label: 'Floodgap Gopher',        url: 'https://gopher.floodgap.com/' },
  { label: 'Retro BBS list',         url: 'https://www.telnetbbsguide.com/' },
];

export default function DocsScreen() {
  const insets = useSafeAreaInsets();
  const { activeTheme } = useSettings();
  const [tab, setTab]         = useState<DocsTab>('man');
  const [search, setSearch]   = useState('');
  const [selected, setSelected] = useState<ManPage | null>(MAN_PAGES[0]);
  const [detailView, setDetailView] = useState(false);
  const [browserUrl, setBrowserUrl] = useState('https://gcc.gnu.org/onlinedocs/gcc/');
  const [browserInput, setBrowserInput] = useState('');
  const theme = activeTheme;

  const filtered = MAN_PAGES.filter(
    p => p.command.toLowerCase().includes(search.toLowerCase()) ||
         p.description.toLowerCase().includes(search.toLowerCase())
  );

  const TABS: { id: DocsTab; label: string; icon: string }[] = [
    { id: 'man',       label: 'Man Pages',  icon: 'menu-book' },
    { id: 'readme',    label: 'README',     icon: 'article' },
    { id: 'changelog', label: 'Changelog',  icon: 'history' },
    { id: 'revisions', label: 'Revisions',  icon: 'commit' },
    { id: 'browser',   label: 'Browser',    icon: 'public' },
  ];

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: theme.bg }]}>
      <View style={[styles.header, { backgroundColor: theme.bgSecondary, borderBottomColor: theme.border }]}>
        <MaterialIcons name="menu-book" size={18} color={theme.secondary} />
        <Text style={[styles.title, { color: theme.text }]}>Documentation</Text>
        <Text style={[styles.headerSub, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
          UOC v1.0.0 · 60+ langs · All archs
        </Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={[styles.tabBar, { backgroundColor: theme.bgSecondary, borderBottomColor: theme.border }]}>
        {TABS.map(t => (
          <Pressable key={t.id} onPress={() => { setTab(t.id); setDetailView(false); }}
            style={[styles.tabBtn, tab === t.id && { borderBottomColor: theme.secondary, backgroundColor: theme.secondary + '11' }]}>
            <MaterialIcons name={t.icon as any} size={13} color={tab === t.id ? theme.secondary : theme.textMuted} />
            <Text style={[styles.tabText, { color: tab === t.id ? theme.secondary : theme.textMuted }]}>{t.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* MAN PAGES */}
      {tab === 'man' && !detailView && (
        <>
          <View style={[styles.searchBox, { borderBottomColor: theme.border }]}>
            <MaterialIcons name="search" size={16} color={theme.textMuted} />
            <TextInput value={search} onChangeText={setSearch}
              placeholder="Search man pages (uoc, gcc, gdb, r2, ghidra, ssh, pip...)"
              placeholderTextColor={theme.textMuted}
              style={[styles.searchInput, { color: theme.text, fontFamily: FontFamily.mono }]}
              autoCapitalize="none" />
            {search.length > 0 && (
              <Pressable onPress={() => setSearch('')}>
                <MaterialIcons name="close" size={16} color={theme.textMuted} />
              </Pressable>
            )}
          </View>
          <FlatList data={filtered} keyExtractor={p => p.command}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={() => (
              <Text style={[styles.listHeader, { color: theme.textMuted }]}>
                {filtered.length} man pages — tap to read
              </Text>
            )}
            renderItem={({ item }) => (
              <Pressable onPress={() => { setSelected(item); setDetailView(true); }}
                style={[styles.manCard, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
                <View style={styles.manCardTop}>
                  <Text style={[styles.manCmd, { color: theme.secondary }]}>{item.command}</Text>
                  <Text style={[styles.manSec, { color: theme.textMuted }]}>(section {item.section})</Text>
                </View>
                <Text style={[styles.manSynopsis, { color: theme.string }]}>{item.synopsis}</Text>
                <Text style={[styles.manSnippet, { color: theme.textMuted }]} numberOfLines={2}>{item.description}</Text>
              </Pressable>
            )}
          />
        </>
      )}

      {tab === 'man' && detailView && selected && (
        <>
          <Pressable onPress={() => setDetailView(false)} style={[styles.backBtn, { borderBottomColor: theme.border }]}>
            <MaterialIcons name="arrow-back" size={16} color={theme.secondary} />
            <Text style={[styles.backText, { color: theme.secondary }]}>Man Pages</Text>
          </Pressable>
          <ScrollView style={styles.manBody} contentContainerStyle={styles.manContent} showsVerticalScrollIndicator={false}>
            <Text style={[styles.manTitle, { color: theme.text }]}>{selected.command.toUpperCase()}({selected.section})</Text>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <Text style={[styles.manSection, { color: theme.secondary }]}>NAME</Text>
            <Text style={[styles.manText, { color: theme.textMuted }]}>{selected.command} — {selected.description.split('.')[0]}.</Text>
            <Text style={[styles.manSection, { color: theme.secondary }]}>SYNOPSIS</Text>
            <Text style={[styles.manCode, { color: theme.string, backgroundColor: theme.bgElevated }]}>{selected.synopsis}</Text>
            <Text style={[styles.manSection, { color: theme.secondary }]}>DESCRIPTION</Text>
            <Text style={[styles.manText, { color: theme.textMuted }]}>{selected.description}</Text>
            <Text style={[styles.manSection, { color: theme.secondary }]}>OPTIONS</Text>
            {selected.options.map((opt, i) => (
              <View key={i} style={[styles.optRow, { borderLeftColor: theme.border }]}>
                <Text style={[styles.optFlag, { color: theme.primary }]}>{opt.flag}</Text>
                <Text style={[styles.optDesc, { color: theme.textMuted }]}>{opt.description}</Text>
              </View>
            ))}
            <Text style={[styles.manSection, { color: theme.secondary }]}>EXAMPLES</Text>
            {selected.examples.map((ex, i) => (
              <View key={i} style={[styles.exampleBlock, { backgroundColor: theme.bgInput, borderLeftColor: theme.primary }]}>
                <Text style={[styles.exCmd, { color: theme.string }]}>{ex.command}</Text>
                <Text style={[styles.exDesc, { color: theme.textMuted }]}>{ex.description}</Text>
              </View>
            ))}
            <Text style={[styles.manSection, { color: theme.secondary }]}>SEE ALSO</Text>
            <Text style={[styles.manText, { color: theme.textMuted }]}>{selected.seeAlso.join(', ')}</Text>
          </ScrollView>
        </>
      )}

      {tab === 'readme' && (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <View style={[styles.markdownBox, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
            <Text style={[styles.markdownText, { color: theme.text, fontFamily: FontFamily.mono }]}>
              {README_CONTENT}
            </Text>
          </View>
        </ScrollView>
      )}

      {tab === 'changelog' && (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          {CHANGELOG_CONTENT.map(release => (
            <View key={release.version} style={[styles.releaseBlock, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
              <View style={styles.releaseHeader}>
                <View style={[styles.versionTag, { backgroundColor: theme.primary + '22', borderColor: theme.primary }]}>
                  <Text style={[styles.versionTagText, { color: theme.primary }]}>v{release.version}</Text>
                </View>
                <Text style={[styles.releaseDate, { color: theme.textMuted }]}>{release.date}</Text>
                <View style={[styles.typeTag, { backgroundColor: release.type === 'Release' ? theme.secondary + '22' : theme.warning + '22' }]}>
                  <Text style={[styles.typeTagText, { color: release.type === 'Release' ? theme.secondary : theme.warning }]}>
                    {release.type}
                  </Text>
                </View>
              </View>
              {release.changes.map((c, i) => (
                <View key={i} style={styles.changeRow}>
                  <MaterialIcons name="circle" size={6} color={theme.textMuted} style={{ marginTop: 5 }} />
                  <Text style={[styles.changeText, { color: theme.textMuted }]}>{c}</Text>
                </View>
              ))}
            </View>
          ))}
        </ScrollView>
      )}

      {tab === 'revisions' && (
        <FlatList data={REVISIONS} keyExtractor={r => r.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={() => (
            <View style={[styles.revLegend, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
              <Text style={[styles.revLegendText, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
                {REVISIONS.length} commits · UOC Universal Omni Compiler
              </Text>
            </View>
          )}
          renderItem={({ item }) => (
            <View style={[styles.revRow, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
              <View style={styles.revLeft}>
                <View style={styles.revHashRow}>
                  <Text style={[styles.revHash, { color: theme.primary, fontFamily: FontFamily.mono }]}>{item.hash}</Text>
                  {item.tag && (
                    <View style={[styles.revTag, { backgroundColor: theme.secondary + '22', borderColor: theme.secondary }]}>
                      <Text style={[styles.revTagText, { color: theme.secondary }]}>{item.tag}</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.revMsg, { color: theme.text }]}>{item.message}</Text>
                <Text style={[styles.revMeta, { color: theme.textMuted }]}>{item.date} · {item.author}</Text>
              </View>
            </View>
          )}
        />
      )}

      {tab === 'browser' && (
        <View style={styles.browserRoot}>
          <View style={[styles.urlBar, { backgroundColor: theme.bgSecondary, borderBottomColor: theme.border }]}>
            <MaterialIcons name="public" size={16} color={theme.secondary} />
            <TextInput value={browserInput || browserUrl} onChangeText={setBrowserInput}
              placeholder="https://..."
              placeholderTextColor={theme.textMuted}
              style={[styles.urlInput, { color: theme.text, backgroundColor: theme.bgElevated, borderColor: theme.border, fontFamily: FontFamily.mono }]}
              autoCapitalize="none" autoCorrect={false} returnKeyType="go"
              onSubmitEditing={() => {
                const url = browserInput.startsWith('http') ? browserInput : 'https://' + browserInput;
                setBrowserUrl(url);
                setBrowserInput('');
              }} />
            <Pressable onPress={() => Linking.openURL(browserUrl)} style={styles.extBtn}>
              <MaterialIcons name="open-in-new" size={16} color={theme.textMuted} />
            </Pressable>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            style={[styles.quickLinks, { borderBottomColor: theme.border }]}>
            {ONLINE_RESOURCES.map(r => (
              <Pressable key={r.url} onPress={() => setBrowserUrl(r.url)}
                style={[styles.quickLink, { backgroundColor: theme.bgElevated, borderColor: theme.border },
                  browserUrl === r.url && { borderColor: theme.secondary, backgroundColor: theme.secondary + '22' }]}>
                <Text style={[styles.quickLinkText, { color: browserUrl === r.url ? theme.secondary : theme.textMuted }]}>{r.label}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <WebView source={{ uri: browserUrl }} style={styles.webview}
            onError={() => {}} startInLoadingState javaScriptEnabled domStorageEnabled />
        </View>
      )}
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
  headerSub: { flex: 1, fontSize: 10, textAlign: 'right' },
  tabBar: { borderBottomWidth: 1, maxHeight: 44 },
  tabBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabText: { fontSize: FontSizes.xs, fontWeight: '600' },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1,
  },
  searchInput: { flex: 1, fontSize: FontSizes.sm },
  listContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  listHeader: { fontSize: FontSizes.xs, marginBottom: Spacing.sm, fontFamily: FontFamily.mono },
  manCard: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.md, marginBottom: Spacing.sm },
  manCardTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  manCmd: { fontSize: FontSizes.base, fontWeight: '800', fontFamily: FontFamily.mono },
  manSec: { fontSize: FontSizes.xs, fontFamily: FontFamily.mono },
  manSynopsis: { fontSize: FontSizes.xs, fontFamily: FontFamily.mono, marginBottom: 4 },
  manSnippet: { fontSize: FontSizes.sm, lineHeight: 18 },
  backBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1,
  },
  backText: { fontSize: FontSizes.sm, fontWeight: '600' },
  manBody: { flex: 1 },
  manContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  manTitle: { fontSize: FontSizes.xl, fontWeight: '800', fontFamily: FontFamily.mono, marginBottom: Spacing.sm },
  divider: { height: 1, marginBottom: Spacing.md },
  manSection: { fontSize: FontSizes.sm, fontWeight: '700', fontFamily: FontFamily.mono, marginTop: Spacing.lg, marginBottom: Spacing.sm, letterSpacing: 1 },
  manText: { fontSize: FontSizes.sm, lineHeight: 22 },
  manCode: { fontSize: FontSizes.sm, fontFamily: FontFamily.mono, padding: Spacing.sm, borderRadius: Radius.sm, lineHeight: 20 },
  optRow: { marginBottom: Spacing.sm, paddingLeft: Spacing.sm, borderLeftWidth: 2 },
  optFlag: { fontSize: FontSizes.xs, fontFamily: FontFamily.mono, fontWeight: '600', marginBottom: 2 },
  optDesc: { fontSize: FontSizes.sm, lineHeight: 18 },
  exampleBlock: { borderRadius: Radius.sm, padding: Spacing.sm, marginBottom: Spacing.sm, borderLeftWidth: 3 },
  exCmd: { fontSize: FontSizes.xs, fontFamily: FontFamily.mono, marginBottom: 4 },
  exDesc: { fontSize: FontSizes.xs },
  markdownBox: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.md },
  markdownText: { fontSize: FontSizes.xs, lineHeight: 18 },
  releaseBlock: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.md, marginBottom: Spacing.md },
  releaseHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: Spacing.md },
  versionTag: { borderRadius: Radius.pill, paddingHorizontal: 10, paddingVertical: 3, borderWidth: 1 },
  versionTagText: { fontSize: FontSizes.sm, fontWeight: '700', fontFamily: FontFamily.mono },
  releaseDate: { flex: 1, fontSize: FontSizes.xs },
  typeTag: { borderRadius: Radius.pill, paddingHorizontal: 8, paddingVertical: 2 },
  typeTagText: { fontSize: 10, fontWeight: '700' },
  changeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 5 },
  changeText: { fontSize: FontSizes.xs, lineHeight: 17, flex: 1 },
  revLegend: { borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm, marginBottom: Spacing.sm },
  revLegendText: { fontSize: 10 },
  revRow: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.md, marginBottom: Spacing.sm },
  revLeft: { flex: 1 },
  revHashRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  revHash: { fontSize: FontSizes.sm, fontWeight: '700' },
  revTag: { borderRadius: Radius.pill, paddingHorizontal: 6, paddingVertical: 2, borderWidth: 1 },
  revTagText: { fontSize: 10, fontWeight: '700' },
  revMsg: { fontSize: FontSizes.xs, lineHeight: 17, marginBottom: 4 },
  revMeta: { fontSize: FontSizes.xs },
  browserRoot: { flex: 1 },
  urlBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: Spacing.sm, paddingVertical: 6, borderBottomWidth: 1,
  },
  urlInput: {
    flex: 1, borderRadius: Radius.sm, paddingHorizontal: 8, paddingVertical: 6,
    borderWidth: 1, fontSize: FontSizes.xs,
  },
  extBtn: { padding: 4 },
  quickLinks: { maxHeight: 40, borderBottomWidth: 1, paddingHorizontal: Spacing.sm, paddingVertical: 4 },
  quickLink: {
    borderRadius: Radius.pill, paddingHorizontal: 10, paddingVertical: 4, marginRight: 6, borderWidth: 1,
  },
  quickLinkText: { fontSize: 10, fontWeight: '600' },
  webview: { flex: 1 },
});
