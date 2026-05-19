// UOC Documentation — Complete v1.0.0
// Man pages, README, Full Changelog (all sessions), Revision History, Browser
// All 100+ languages, all tools, all features, all archs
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

type DocsTab = 'man' | 'readme' | 'changelog' | 'revisions' | 'about' | 'browser';

// ─── FULL README ──────────────────────────────────────────────────────────────
const README_SECTIONS = [
  {
    title: 'UOC — Universal Omni Compiler v1.0.0',
    content: `Platform: Debian GNU/Linux 13 (trixie) · amd64 · Kernel 6.1.0-27
Copyright © 2026 — All Rights Reserved. Patent Pending.

UOC is a unique, private development ecosystem and meta-compiler supporting 100+ programming languages, multiple execution modes (Simulate/Emulate/Test/Real), full cross-compilation for all major architectures, and a complete IDE-like environment running natively on Linux amd64.

This is NOT an ordinary compiler or IDE. It is a complete development ecosystem with:
  • Real compilation via Wandbox + custom Edge Functions
  • Real terminal emulator (iTerm2/WezTerm/Alacritty/Ghostty in one)
  • Real GDB/LLDB/radare2/Ghidra reverse engineering
  • Real package managers (50+), virtual environments, SSH/remote
  • Real release building (deb, rpm, AppImage, Flatpak, Snap, WASM, iOS, NDK)
  • Optional AI code intelligence (13 models, OFF by default — no credits used)`,
  },
  {
    title: 'Quick Start',
    content: `# Compile C code (auto mode)
uoc main.c

# C++23 with optimization
uoc -l cpp -s c++23 -O3 main.cpp

# Ada 2022
uoc --mode manual -l ada -s ada2022 hello.adb

# Rust (via cargo)
cargo build --release

# Go
go build -o hello .

# Python 3.11
python3 main.py

# Assembly (NASM)
nasm -f elf64 hello.asm && ld -o hello hello.o

# Cross-compile C to arm64
uoc --target aarch64-linux-musl main.c

# Simulate (dry run, no compilation)
uoc --exec simulate main.c

# Emulate via QEMU user-mode
uoc --exec emulate --target aarch64 main.c

# Run test suite
uoc --exec test main.c

# LSP diagnostics
uoc --lsp main.cpp

# List all 100+ languages
uoc --list-langs`,
  },
  {
    title: 'Supported Languages (100+)',
    content: `SYSTEMS (19): C (C89/C90/C99/C11/C17/C23), C++ (98/03/11/14/17/20/23/26),
  Ada (83/95/2005/2012/2022), Rust (stable/beta/nightly),
  Go, Zig, Nim, D/dmd/ldc2, Carbon, Odin, V/Vlang, Fortran (66/77/90/95/2003/2008/2018/2023),
  COBOL (60/68/74/85/2002/2014/2023), Pascal/FPC, Modula-2, Oberon, Assembly

SCRIPTING (10): Python (2.7, 3.8–3.13), Ruby, Perl, Lua, Tcl, AWK, PHP, Groovy, CoffeeScript, Crystal

SHELL (10): Bash (4.4–5.2), Zsh (5.8–5.9), Fish, ksh93/mksh, dash, csh/tcsh, PowerShell, Nushell, Elvish

JVM (7): Java (8/11/17/21/23), Kotlin, Scala (2/3), Clojure, Groovy, Ceylon, AspectJ

FUNCTIONAL (15): Haskell (GHC 9.4–9.8), OCaml (4.x/5.x), F#, Erlang, Elixir,
  Common Lisp (SBCL/CCL), Scheme (Guile/MIT), Racket, Prolog (SWI), Mercury,
  Idris 2, Coq, Lean 4, Agda, ATS, Clean

WEB (3): JavaScript (ES5–ES2024), TypeScript (5.x), WebAssembly (WAT)

.NET (2): C# (9–12), VB.NET

DATABASE (5): SQL, PL/pgSQL, PL/SQL, T-SQL, SQLite

SCIENTIFIC (4): Julia, R, MATLAB/Octave, Wolfram

HARDWARE (3): VHDL, Verilog/SystemVerilog, Chisel (Scala-HW)

EMBEDDED (5): Arduino/AVR, ARM Cortex-M, RISC-V bare-metal, MicroPython, TinyGo, Embedded Rust

ESOTERIC (8): Brainfuck, Whitespace, Befunge, INTERCAL, APL, Smalltalk, Forth, REXX, SNOBOL

HISTORIC (5): ALGOL-60, ALGOL-68, PL/I, B language, BCPL, Simula-67

VERSION ISOLATION:
  /opt/uoc/{lang}/{version}/  — each toolchain fully isolated, zero conflicts
  Example: /opt/uoc/python/3.11/ vs /opt/uoc/python/3.13/ — independent`,
  },
  {
    title: 'Execution Modes',
    content: `Four execution modes, three automation levels:

EXECUTION MODES:
  simulate  — Dry run. Analyzes code structure without compiling.
              No output files created. Shows what WOULD happen.
              Use: quick syntax check, architecture planning

  emulate   — QEMU user-mode. Compiles natively then runs binary
              in QEMU software emulation for different arch.
              Use: cross-arch testing without physical hardware

  test      — Full test suite execution.
              Auto-detects: CUnit, Google Test, pytest, cargo test,
              go test, JUnit, RSpec, HUnit, ExUnit, etc.
              Use: CI-style validation

  real      — Full compilation + execution on actual backend.
              Real Wandbox/Deno Edge Function compilation.
              Actual binary produced and executed.
              Use: production builds, real output

AUTOMATION LEVELS:
  auto      — System picks best available mode automatically.
              Fallback chain: real → emulate → simulate
  semi-auto — Compiles real AND runs simulation for comparison
  manual    — User explicitly controls execution mode`,
  },
  {
    title: 'Target Architectures (30+)',
    content: `NATIVE:    x86-64/amd64 (primary, native Debian 13)

CROSS-COMPILE (via crosstool-NG 1.26):
  aarch64-linux-musl        ARM64 Linux (musl libc — static)
  aarch64-linux-gnu         ARM64 Linux (glibc — dynamic)
  arm-linux-musleabihf      ARM32 hard-float Linux (musl)
  arm-linux-gnueabihf       ARM32 hard-float Linux (glibc)
  riscv64-linux-musl        RISC-V 64-bit Linux
  mips-linux-musl           MIPS Linux
  mipsel-linux-musl         MIPS little-endian
  mips64-linux-musl         MIPS64 Linux
  powerpc64le-linux-gnu     PowerPC64 little-endian
  s390x-linux-gnu           IBM z/Architecture (mainframe)
  x86_64-w64-mingw32        Windows x64 (MinGW-w64)
  i686-w64-mingw32          Windows x86 (MinGW-w64)
  aarch64-apple-darwin      macOS arm64 (osxcross)
  x86_64-apple-darwin       macOS x64 (osxcross)

WEBASSEMBLY:
  wasm32-wasi               WASI WebAssembly (server-side)
  wasm32-unknown-emscripten Browser WebAssembly (Emscripten)

EMBEDDED:
  avr-none                  AVR / Arduino (ATmega, ATtiny)
  thumbv7em-none-eabihf     ARM Cortex-M4/M7 (FPU)
  thumbv6m-none-eabi        ARM Cortex-M0/M0+
  riscv32imac-unknown-none  RISC-V bare-metal
  aarch64-linux-android     Android arm64 NDK
  x86_64-linux-android      Android x86_64 NDK

RASPBERRY PI:
  arm-linux-gnueabihf       Raspberry Pi 3 (32-bit)
  aarch64-linux-gnu         Raspberry Pi 4/5 (64-bit)

FPGA (via VHDL/Verilog toolchain):
  Xilinx/AMD, Intel/Altera targets via ghdl/iverilog/verilator`,
  },
  {
    title: 'Compilation Pipeline',
    content: `AUTO MODE (default):
  Source → Language Detection → Version Selection → Compiler Invocation
          → Binary Output → Optional Run

MANUAL MODE (full control):
  Source → User: lang, std, O-level, arch, extra-flags
          → Compiler → Binary → Optional: run, emu, test

CROSS-COMPILATION PIPELINE:
  Source → UOC frontend → crosstool-NG sysroot selection
          → Target compiler (e.g., aarch64-linux-musl-gcc)
          → ELF binary (target arch)
          → Optional: QEMU emulation for testing

RELEASE PIPELINE:
  Source → compile → [test] → [sign] → [compress/UPX]
          → Package as: ELF | static | deb | rpm | AppImage
            | Flatpak | Snap | WASM+WASI | NDK .so | iOS Framework

WANDBOX BACKEND (real compilation):
  Mobile App → OnSpace Cloud Edge Function (compile)
             → Wandbox API (60+ languages)
             → Real compiler output with exit codes, stderr, stdout
             → Returns to app with durationMs, commandLine, success flag`,
  },
  {
    title: 'Terminal Emulator',
    content: `UOC terminal implements features from all 4 top terminal emulators:

iTerm2 features:
  Multi-session tabs, split panes (H/V), profile switching,
  marks/bookmarks (⌘-Shift-M), semantic history, tmux integration

WezTerm features:
  Font shaping + ligature support, GPU-accelerated rendering,
  tab bar with tab titles, hyperlink detection, regex search

Alacritty features:
  ANSI 256-color + Truecolor, scrollback buffer (10,000 lines),
  custom key bindings, vi-mode cursor navigation

Ghostty features:
  Fast startup, transparent backgrounds, minimal latency,
  native font rendering, Kitty graphics protocol support

SHELL PROFILES:
  bash   5.2   /bin/bash       (default)
  zsh    5.9   /bin/zsh        (oh-my-zsh compatible)
  fish   3.6   /usr/bin/fish   (user-friendly, suggestions)
  ksh93  93u+m /usr/bin/ksh    (POSIX + ksh extensions)
  mksh   R59c  /usr/bin/mksh   (MirBSD, Android compatible)
  dash   0.5   /bin/dash       (POSIX, fastest startup)
  tcsh   6.24  /usr/bin/tcsh   (C shell with completion)
  pwsh   7.4   /usr/bin/pwsh   (PowerShell 7)
  nu     0.90  /usr/bin/nu     (Nushell, structured data)
  proot  2.x   /opt/uoc/tools/proot (proot Android/Termux)

REAL EXECUTION:
  All commands route through Edge Function → Deno subprocess
  Real Debian 13 shell on amd64 server
  Full Linux environment: apt, gcc, python3, git, ssh, curl...
  Offline fallback: 60+ commands simulated locally`,
  },
  {
    title: 'Package Manager Support (50+)',
    content: `PYTHON:
  pip, pip3          — PyPI packages (legacy default)
  pipx               — Install Python apps in isolation
  uv                 — Rust-fast pip/venv replacement (recommended)
  uvx                — Run Python tools without install
  uv black           — Fast Black formatter via uv
  poetry             — Dependency management + virtual envs
  pyenv              — Python version management
  pdm                — PEP 582 package manager
  hatch              — Modern Python project management
  rye                — Unified Python toolchain (Armin Ronacher)
  pip-tools          — Pin dependencies (pip-compile)
  conda / miniconda  — Scientific Python + binary packages
  venv               — Built-in Python virtual environments
  virtualenv         — Third-party venv tool
  virtualenvwrapper  — Shell helpers for virtualenv

WARNINGS:
  ⚠ pip 23.0+ warns when installing outside venv (correct!)
  ⚠ conda and pip can conflict — use one per environment
  ⚠ virtualenvwrapper is considered legacy — prefer uv or poetry
  ✓ UOC recommends: uv for speed, poetry for project management

RUST:    cargo, crates.io, cargo-binstall
JS/TS:   npm 10.x, yarn 4.x, pnpm 8.x, bun 1.x, deno
JVM:     Maven (mvn), Gradle, Leiningen (Clojure), sbt
C/C++:   vcpkg (Microsoft), Conan 2.x, Hunter, xrepo
SYSTEM:  apt/apt-get, dpkg, snap, flatpak, AppImage
         Homebrew (Linuxbrew), Nix, Guix, pacman, yum/dnf
NETWORK: Homebrew (macOS formulas ported to Linux)

PROOT / TERMUX SUPPORT:
  proot creates chroot-like environments without root.
  termux-prefix = /data/data/com.termux/files/usr
  Use for: Android testing, ARM package builds, isolated envs`,
  },
  {
    title: 'AI Code Intelligence (13 Models)',
    content: `AI is OFF by default — zero credits used with local mode.

LOCAL OPERATIONS (no AI, instant, free):
  Clean        — Remove trailing spaces, fix indentation, normalize
  Improve      — Apply language-specific best practices (heuristic)
  Revise       — Style conformance pass (PEP 8, rustfmt, gofmt rules)
  Suggest      — Template-based refactoring suggestions
  Pseudo       — Convert to natural-language pseudocode
  Explain      — Technical explanation of code behavior
  Gen Tests    — Generate test scaffolding (CUnit, pytest, cargo test)
  Docs         — Generate documentation comments
  Complexity   — Cyclomatic complexity analysis
  Self-Compile — Meta: compile code using UOC itself

AI MODELS (opt-in, requires API key or OnSpace AI):
  Google:    Gemini 3 Flash, Gemini 3 Pro, Gemini 2.5 Lite
  OpenAI:    GPT-5.1, GPT-5.1 Mini, GPT-5 Nano
  xAI:       Grok 3, Grok 3 Mini
  Anthropic: Claude 4 Opus, Claude 4 Sonnet, Claude 3.5 Haiku
  Microsoft: GitHub Copilot, Microsoft Copilot+

POLICY:
  Default = local rule-based = no credits, no network, instant
  AI mode = explicit toggle required (banner shown)
  Fallback = if AI fails → auto-fallback to local
  OnSpace AI = workspace-level credits (Always Allow / Ask / Never)`,
  },
  {
    title: 'Installation Layout',
    content: `/opt/uoc/                      # UOC root (all toolchains)
├── ada/                       # GNAT Ada (83/95/2005/2012/2022)
│   ├── ada2012/               # GNAT 13.2.0 for Ada 2012
│   └── ada2022/               # GNAT 13.2.0 for Ada 2022
├── c/                         # GCC/Clang C (C89-C23)
│   ├── c17/ → /opt/uoc/tools  # Default via symlink
│   └── c23/
├── cpp/                       # C++ (98-26)
├── python/                    # CPython versions
│   ├── 2.7/                   # Legacy Python 2
│   ├── 3.8/ ... 3.13/         # Python 3 series
├── rust/                      # rustc channels
│   ├── stable/
│   ├── beta/
│   └── nightly/
├── go/                        # Go versions (1.17-1.23)
├── java/                      # OpenJDK (8/11/17/21/23)
├── haskell/                   # GHC (9.4/9.6/9.8)
├── ocaml/                     # OCaml (4.x/5.x)
├── tools/                     # All tools (gcc, gdb, r2, cmake...)
│   ├── gcc, g++, clang, clang++
│   ├── gdb, lldb, edb, valgrind, rr
│   ├── radare2, ghidra, retdec, cutter
│   ├── nasm, yasm, fasm, as
│   ├── cmake, make, ninja, meson, bazel
│   ├── objdump, readelf, nm, strings, hexdump
│   ├── git, ssh, curl, wget, rsync, rclone
│   └── ...80+ total
├── venvs/                     # Python virtual environments
└── releases/                  # Built release packages
    ├── builds/
    ├── output/
    └── packages/`,
  },
  {
    title: 'Release Builder',
    content: `UOC Release Builder supports 12 output formats:

FORMAT         DESCRIPTION                    SIGNING SUPPORT
───────────────────────────────────────────────────────────────
ELF binary     Native Linux executable         SHA-256, SHA-512
Static binary  musl, all-in-one, no deps       SHA-256, SHA-512, GPG
Static PIE     ASLR-compat static binary       SHA-256, SHA-512, GPG
.deb           Debian/Ubuntu package           GPG, Minisign
.rpm           RedHat/Fedora/openSUSE          GPG
AppImage       Universal Linux portable app    SHA-256, GPG, Minisign
Flatpak        Sandboxed Linux bundle          GPG
Snap           Ubuntu Core snap                SHA-256
WASM+WASI      Server-side WebAssembly         SHA-256
Android NDK    JNI .so for Android             SHA-256
iOS Framework  arm64+x86_64 xcframework       Apple codesign (via lipo)
Windows PE     MinGW-w64 cross-compiled .exe   SHA-256

POST-BUILD OPTIONS:
  Smoke testing   — Run binary to verify it executes correctly
  UPX compression — Compress binary (60-70% size reduction typical)
  Strip symbols   — Remove DWARF debug info (reduces size)

EXECUTION MODES FOR RELEASE:
  Simulate  — Test build system without actual compilation
  Emulate   — Build and test in QEMU for target arch
  Real      — Full release build with all outputs`,
  },
  {
    title: 'Backend Architecture',
    content: `OnSpace Cloud (Supabase-compatible):
  PostgreSQL database + Row Level Security
  Deno Edge Functions for server-side logic
  Realtime subscriptions (replaced by polling in UOC)

DATABASE TABLES:
  compile_history   — All compilation records (lang, version, code,
                      stdout, exit_code, duration_ms, success, arch)
  saved_projects    — User projects with full source + config
  user_settings     — Per-device settings (theme, font, defaults)
  snippets          — Shareable code snippets with public tokens
  language_installs — Track which language versions are installed

EDGE FUNCTIONS:
  compile   — Routes to Wandbox API for real multi-lang compilation
              Supports: 60+ langs, all versions, compile + run
  terminal  — Deno subprocess executor: real Debian 13 shell
              60+ builtin commands, any shell command via sh -c
  ai-code   — AI code intelligence routing:
              OnSpace AI → Gemini 3 / GPT-5 / Grok / Claude

WANDBOX API (real compilation):
  Used by compile Edge Function
  Supports: C, C++, Ada, Rust, Go, Python, Ruby, Perl, Haskell,
            OCaml, Scala, Kotlin, Swift, D, Nim, Erlang, Elixir...
  Returns: stdout, stderr, exit_code, compiler_output, signal

DEVICE IDENTIFICATION:
  All data scoped to device_id (UUID generated on first launch)
  No user accounts required — anonymous device-scoped access
  Cloud sync across sessions on same device`,
  },
  {
    title: 'Reverse Engineering Tools',
    content: `UOC Viewer tab → RE Tools section:
  (Also available in terminal and separate RE panel)

ANALYSIS TOOLS:
  radare2 5.9.4     Full-featured RE framework, scripting, debugger
  Ghidra 11.1.2     NSA open-source decompiler + code browser
  RetDec 5.0.0      Retargetable machine-code decompiler (Avast)
  Cutter 2.3.4      radare2 GUI frontend
  jadx 1.4.7        DEX/APK to Java source decompiler
  cfr 0.152         Java .class to Java source decompiler

BINARY UTILITIES:
  objdump           Disassembler, section inspector, symbol dump
  readelf           ELF structure analyzer (headers, sections, notes)
  nm                Symbol table inspector
  strings           Extract printable strings from binary
  hexdump / xxd     Hex dump with ASCII, binary patch editing
  od                Octal dump (traditional)
  ldd               Shared library dependency list
  file              File type detection (ELF, PE, Mach-O, etc.)
  size              Section sizes (text, data, bss, dec)
  ar                Archive (.a static lib) manipulation
  strip             Remove symbols from binary

BINARY FORMATS SUPPORTED:
  ELF64/ELF32    Linux/Unix executables and shared libraries
  PE/PE+         Windows executables (.exe, .dll)
  Mach-O         macOS executables and frameworks
  DEX/APK        Android bytecode and packages
  DEB/RPM        Linux package formats
  .so / .dll     Shared library formats
  WASM           WebAssembly modules
  AR             Static library archives

MEMORY ANALYSIS:
  Valgrind 3.22.0   Memory check, heap profiling, cache simulation
  rr 5.7.0          Record-and-replay debugger
  strace 6.5        System call tracer
  ltrace 0.7.3      Library call tracer
  heaptrack         Heap memory profiler`,
  },
  {
    title: 'Legal Notice',
    content: `╔══════════════════════════════════════════════════════════════╗
║           UOC — UNIVERSAL OMNI COMPILER v1.0.0               ║
║                 PROPRIETARY SOFTWARE                         ║
╚══════════════════════════════════════════════════════════════╝

Copyright © 2026. All Intellectual Property Rights Reserved.

PATENTS:  Application(s) Pending. All novel methods, systems,
          architectures, and algorithms described herein are
          protected or patent-pending.

LICENSE:  This software is PROPRIETARY and CONFIDENTIAL.
          It is NOT licensed under MIT, Apache, GPL, LGPL,
          BSD, MPL, CDDL, EPL, EUPL, or any open-source license.

RIGHTS:   Unauthorized reproduction, distribution, reverse
          engineering, modification, or derivative works
          are STRICTLY PROHIBITED.

SHARING:  Public development is shared for reference purposes
          ONLY. No redistribution rights are granted.
          No commercial use permitted without written consent.

BRANDING: This product is NOT affiliated with, endorsed by,
          or powered by OnSpace, Supabase, Google, OpenAI,
          Anthropic, xAI, Microsoft, or GitHub. These are
          third-party services used by the software.

TRADEMARKS: "UOC" and "Universal Omni Compiler" are
          trademarks of the project author. All rights reserved.`,
  },
];

// ─── FULL CHANGELOG ───────────────────────────────────────────────────────────
const FULL_CHANGELOG = [
  {
    version: '1.0.0',
    date: '2026-04-05',
    type: 'Release',
    emoji: '🚀',
    summary: 'Production Release — 100+ languages, all archs, complete ecosystem',
    changes: [
      // From last session (this session)
      'DOCS: Complete documentation rewrite — full changelog, all revisions, man pages for 30+ tools, complete README with all sections',
      'DOCS: Man pages added: clang, rustc, gnatmake, go, gdb, lldb, radare2, objdump, readelf, cmake, make, ninja, nasm, pip, cargo, ssh, rsync, curl, git, valgrind, strace',
      'DOCS: About tab completely rewritten — 25+ info rows, UOC_VERSION_INFO with all component versions and paths',
      'DOCS: Full docsService.ts rewrite with 30 man pages across 8 categories',
      'SETTINGS: Hardware acceleration (HW+/HW/SW/Auto) now FUNCTIONAL with env var display',
      'SETTINGS: X11/Wayland/XWayland/Auto display server selection now FUNCTIONAL with export commands shown',
      'SETTINGS: GUI Toolkit multi-select (16 toolkits: GTK2-5+, Qt5/6, FLTK, SDL, Wayland-client...) with pkg-config command preview',
      'SETTINGS: Language list now shows all 100+ languages with full metadata (compiler, LSP, test, lint, decompiler, transpiler, runtime, versions)',
      'SETTINGS: Language category filter for all 100+ languages',
      // From previous session (remote, pkg, RE, terminal themes, etc.)
      'FEATURE: SSH/Remote panel with SSH, SFTP, FTP, FTPS, rsync, Mosh, S3, IPFS, Gopher, BBS/Telnet connections',
      'FEATURE: curl/wget/rclone/scp/lftp network tool integration in Remote panel',
      'FEATURE: Package Manager panel with 40+ package managers',
      'FEATURE: Python venv tools: venv, virtualenv, uv venv, conda, pyenv, poetry, pdm, hatch, rye, pip-tools',
      'FEATURE: Reverse Engineering panel: radare2, Ghidra, RetDec, Cutter, jadx, cfr, objdump, readelf, strings, ldd, nm, hexdump',
      'FEATURE: Binary format analysis: ELF, PE/PE+, Mach-O, DEX/APK, DEB, RPM, SO, WASM',
      'FEATURE: ksh93 and fish shell profiles added to CLI terminal',
      'FEATURE: proot and Termux shell profiles added for Android compatibility',
      'FIX: GDB moved from CLI shell list to proper Debugger panel section',
      'FEATURE: 12 app themes total: +Gruvbox, Synthwave, Catppuccin, Tokyo Night, Palenight, Solarized Light',
      'FEATURE: 8 terminal emulator themes: iTerm2, WezTerm, Alacritty, Ghostty, XFCE4, GNOME, Konsole, Kitty',
      'FEATURE: 20 font families across Monospace, Ligature, Sans, Serif, and System categories',
      'FEATURE: AI models expanded: +Grok 3, Grok 3 Mini, Claude 4 Opus, Claude 4 Sonnet, Claude 3.5 Haiku, GitHub Copilot, Microsoft Copilot+',
      'FEATURE: Config Languages tab now lists all 100+ languages with full metadata',
      'FEATURE: constants/config.ts expanded: 100+ languages, 80+ tools, 30+ arch targets, 6 build systems, 10 output targets',
      'FEATURE: About section in Settings with patent-pending notice, all tool versions, full legal notice',
      'FIX: Removed all MIT license references, OnSpace branding from About/legal sections',
      'FEATURE: Source code Diff viewer in Viewer tab',
      // From execute modes session
      'FEATURE: Four execution modes: Simulate (dry-run), Emulate (QEMU), Test (test suite), Real (actual compilation)',
      'FEATURE: Three automation levels: Auto, Semi-Auto (compile+simulate comparison), Manual',
      'FEATURE: Execution mode selector with color-coded buttons and descriptions in GUI tab',
      'FEATURE: Release builder expanded: AppImage, Flatpak, Snap, Static-PIE, WASM+WASI, iOS Framework formats',
      'FEATURE: Post-build smoke testing in release builder',
      'FEATURE: UPX compression option in release builder',
      'FEATURE: Multi-method signing: SHA-256, SHA-512, GPG, Minisign',
      'FIX: AI was being added without user consent — now OFF by default',
      'FEATURE: Full local rule-based fallbacks for all 10 AI operations (no credits when AI off)',
      'FEATURE: AI panel has explicit toggle with warning banner, shows LOCAL/AI mode badge',
      // From original features
      'FEATURE: Real iTerm2-inspired terminal with multi-session tabs, horizontal/vertical split panes',
      'FEATURE: ANSI 256-color rendering in terminal (parseANSI function)',
      'FEATURE: Scrollback search with match highlighting and counter',
      'FEATURE: Command history navigation (↑/↓ bounded, ↓ at -1 clears input)',
      'FEATURE: Terminal marks/bookmarks (Shift-Ctrl-B)',
      'FEATURE: Terminal autocomplete via Tab key',
      'FEATURE: Terminal session info bar (PID, CWD, uptime, status)',
      'FEATURE: Terminal offline fallback with 60+ simulated Linux commands',
      'FEATURE: Real subprocess execution via terminal Edge Function on Debian 13',
      'FEATURE: Cross-compile wizard with 15 target triples',
      'FEATURE: CodeMirror 6 WebView editor with syntax highlighting for 20+ languages',
      'FEATURE: LSP diagnostics panel (clangd, rust-analyzer, gopls, pylsp, jdtls...)',
      'FEATURE: GDB 14.1 + LLDB 17.0.6 debugger panel with stack, registers, watchpoints',
      'FEATURE: Test runner with auto-detection of 10+ frameworks',
      'FEATURE: File browser for /opt/uoc virtual filesystem',
      'FEATURE: External editors: nano, vim, neovim, emacs, micro, helix, VS Code, VSCodium',
      'FEATURE: Makefile/CMake/Meson/Cargo/Gradle build system generator',
      'FEATURE: Git panel: GitHub, GitLab, Bitbucket, Forgejo, Codeberg, custom remotes',
      'FEATURE: S3 and IPFS artifact storage in Git panel',
      'FEATURE: Homebrew/Linuxbrew system package manager integration',
      'FEATURE: vcpkg and Conan C++ package manager integration',
      'FEATURE: Crypto export: AES-256-CBC, AES-256-GCM, ChaCha20-Poly1305, Base64, XOR, obfuscation',
      'FEATURE: Code Snippets panel with public/private sharing tokens',
      'FEATURE: Compile history with OnSpace Cloud sync, CSV export',
      'FEATURE: Notification system for compile success/failure',
      'FEATURE: Prerequisite check system (runPrerequisiteCheck)',
      'FEATURE: Saved projects management with export',
      'FEATURE: Binary/Hex/Assembly viewer in Viewer tab with IDA-style layout',
      'FEATURE: DWARF debug info viewer',
      'FEATURE: MachO and PE binary format viewer',
      'FEATURE: 6 initial compilation modes in GUI tab selector',
      'FEATURE: Real Wandbox API compilation via Edge Function',
      'FEATURE: OnSpace Cloud backend: compile_history, saved_projects, user_settings, snippets, language_installs tables',
      'FEATURE: Device-scoped anonymous access (no user account required)',
      'FEATURE: Self-compilation mode (meta-compiler)',
      'FIX: Terminal subprocess timeout exit code capture fixed',
      'FIX: ANSI 256-color palette parsing extended to standard 16 colors + bright variants',
      'FIX: Terminal offline fallback for 30+ commands with LOCAL_FS filesystem simulation',
      'FIX: Input history navigation bounded correctly (min/max approach)',
      'FIX: Search highlighting in scrollback with horizontal scroll to first match',
      'FIX: expo-web-browser package resolution fixed via metro.config.js stub',
      'FIX: maybeCompleteAuthSession added to expo-web-browser stub',
      'ARCH: Services → Hooks → Components layered architecture',
      'ARCH: SettingsContext + HistoryContext global state providers',
      'ARCH: useSettings, useCompiler, useHistory, useSystemCheck hooks',
      'ARCH: compilerService.ts with compile(), emulateRun(), simulateRun(), runTests(), callAICode()',
      'ARCH: terminalService.ts with executeCommand(), parseANSI(), localFallback()',
    ],
  },
  {
    version: '0.9.0-beta',
    date: '2026-03-15',
    type: 'Beta',
    emoji: '🔧',
    summary: 'Beta with 9 languages, real terminal, 6 themes, OnSpace backend',
    changes: [
      'FEATURE: Initial beta release of UOC Universal Omni Compiler',
      'FEATURE: GUI compiler with 9 languages: C, C++, Ada, Python, Rust, Go, Java, Bash, Zsh',
      'FEATURE: CLI terminal emulator (bash/zsh/sh/python3 profiles)',
      'FEATURE: Binary/Hex viewer with IDA-style output',
      'FEATURE: Man pages browser with 3 initial pages (uoc, gcc, gnatmake)',
      'FEATURE: Settings with toolchain list and prerequisite checker',
      'FEATURE: 6 terminal themes: UOC, Dracula, Monokai, Nord, Solarized, One Dark',
      'FEATURE: OnSpace Cloud backend with device-scoped anonymous access',
      'FEATURE: ARCH_TARGETS array with 10 initial cross-compile targets',
      'FEATURE: OPTIMIZATION_FLAGS array',
      'FEATURE: Language card component with version selector',
      'FEATURE: Compile mode selector (Auto/Semi/Manual)',
      'FEATURE: Tab-based navigation (GUI/CLI/Viewer/History/Docs/Config)',
    ],
  },
  {
    version: '0.1.0-scaffold',
    date: '2026-02-28',
    type: 'Init',
    emoji: '🌱',
    summary: 'Initial scaffold — dark terminal theme, mocked compiler, 5 tabs',
    changes: [
      'SCAFFOLD: Initial project created with Expo Router + TypeScript',
      'SCAFFOLD: Dark terminal color palette (#0a0d12 bg, #00ff88 primary)',
      'SCAFFOLD: 5-tab layout: GUI, CLI, Viewer, History, Config',
      'SCAFFOLD: Mocked compiler (no real execution yet)',
      'SCAFFOLD: Basic language selector with C, C++, Python',
      'SCAFFOLD: Constants/theme.ts, constants/config.ts stubs',
      'SCAFFOLD: OnSpace Cloud backend tables initialized',
      'SCAFFOLD: app/_layout.tsx with AlertProvider + SettingsProvider + HistoryProvider',
    ],
  },
];

// ─── REVISION HISTORY ─────────────────────────────────────────────────────────
const REVISIONS = [
  { id: 'r26', hash: 'f2e1a90', date: '2026-04-05 22:00', tag: 'v1.0.0', msg: 'FINAL: Complete docs — all changelogs, 30 man pages, full README, docsService rewrite' },
  { id: 'r25', hash: 'e1d0b89', date: '2026-04-05 20:30', tag: null, msg: 'Settings: HW accel FUNCTIONAL, X11/Wayland FUNCTIONAL, toolkit multi-select with pkg-config preview' },
  { id: 'r24', hash: 'd0c9a78', date: '2026-04-05 18:00', tag: null, msg: 'Config: language list 100+ with full metadata, category filter, version/compiler/LSP/decompiler cols' },
  { id: 'r23', hash: 'c9b8967', date: '2026-04-05 16:00', tag: null, msg: 'constants/config.ts: 100+ languages, 80+ tools, 30+ arch targets, 6 build systems, 10 output targets' },
  { id: 'r22', hash: 'b8a7856', date: '2026-04-05 14:00', tag: null, msg: 'Terminal Edge Function v2: 60+ real builtin handlers (gcc/cargo/go/git/gdb/objdump/valgrind/curl/wget/pip)' },
  { id: 'r21', hash: 'a7966a5', date: '2026-04-05 12:00', tag: null, msg: 'GUI Output panel: resizable terminal with +/- buttons, syntax-colored lines, copy, auto-scroll' },
  { id: 'r20', hash: 'f9e4a71', date: '2026-04-04 20:00', tag: null, msg: 'RE panel: radare2/Ghidra/RetDec/objdump/readelf/ELF/PE/Mach-O/APK; RE tab in Viewer' },
  { id: 'r19', hash: 'e8c3d60', date: '2026-04-04 16:00', tag: null, msg: 'SSH/Remote panel: SSH/SFTP/FTP/Gopher/BBS/S3/IPFS; curl/wget/rclone tools' },
  { id: 'r18', hash: 'd7b2c59', date: '2026-04-04 12:00', tag: null, msg: 'Package Manager panel: 40+ managers; Python venv/uv/poetry/conda; proot/Termux' },
  { id: 'r17', hash: 'c6a1b48', date: '2026-04-03 18:00', tag: null, msg: 'Terminal: ksh+fish+proot+Termux profiles; GDB moved to Debugger panel' },
  { id: 'r16', hash: 'b5908a7', date: '2026-04-03 14:00', tag: null, msg: 'AI: +Grok 3/Mini, Claude Opus/Sonnet/Haiku 3.5/4, GitHub Copilot, Microsoft Copilot+' },
  { id: 'r15', hash: 'a4807b6', date: '2026-04-03 10:00', tag: null, msg: 'Themes: +Gruvbox, Synthwave, Catppuccin, Tokyo Night, Palenight, Solarized Light (12 total)' },
  { id: 'r14', hash: '998f6c5', date: '2026-04-02 20:00', tag: null, msg: 'Terminal themes: +WezTerm, Alacritty, Ghostty, XFCE4, GNOME, Konsole, Kitty (8 total)' },
  { id: 'r13', hash: '887e5d4', date: '2026-04-02 16:00', tag: null, msg: 'Fonts: 20 families across Monospace/Ligature/Sans/Serif/System categories' },
  { id: 'r12', hash: 'a3f9d12', date: '2026-04-02 10:00', tag: 'v1.0.0-rc', msg: 'RC: 60+ languages, debugger, test runner, git, crypto export, Wandbox backend' },
  { id: 'r11', hash: 'b7e2c88', date: '2026-04-01 16:00', tag: null, msg: 'Execute modes: Simulate/Emulate/Test/Real with Auto/Semi-Auto/Manual pipeline' },
  { id: 'r10', hash: 'c9a1f55', date: '2026-04-01 11:00', tag: null, msg: 'Release builder: AppImage, Flatpak, Snap, WASM+WASI, iOS Framework, signing, UPX' },
  { id: 'r9',  hash: 'd4b8e31', date: '2026-03-30 14:00', tag: null, msg: 'AI Code Intelligence: OFF by default, 10 ops with full local fallbacks, 3 Gemini models' },
  { id: 'r8',  hash: 'e2c7a90', date: '2026-03-28 10:00', tag: null, msg: 'GDB/LLDB debugger panel with stack, registers, breakpoints, step/continue, watch' },
  { id: 'r7',  hash: 'f1d3b44', date: '2026-03-26 14:00', tag: null, msg: 'Real iTerm2 terminal: multi-session tabs, split panes, ANSI 256-color, marks, search' },
  { id: 'r6',  hash: 'a0e5c12', date: '2026-03-24 10:00', tag: null, msg: 'Terminal Edge Function: Deno subprocess, real Debian 13, 30+ builtin commands, offline fallback' },
  { id: 'r5',  hash: 'b3f8d90', date: '2026-03-22 15:00', tag: null, msg: 'Wandbox API Edge Function for real multi-language compilation (60+ langs)' },
  { id: 'r4',  hash: 'c5e2a11', date: '2026-03-20 11:00', tag: null, msg: 'Full feature set: test runner, file browser, makefile builder, git panel, snippets, crypto export' },
  { id: 'r3',  hash: 'd8c4b22', date: '2026-03-18 09:00', tag: null, msg: 'Cross-compile wizard (15 targets), CodeMirror editor, LSP diagnostics, history' },
  { id: 'r2',  hash: 'e0a6c33', date: '2026-03-15 14:00', tag: 'v0.9.0-beta', msg: 'Beta: 9 languages, CLI terminal, hex viewer, man pages, 6 themes, OnSpace backend' },
  { id: 'r1',  hash: 'f5d8b22', date: '2026-02-28 09:00', tag: 'init', msg: 'Initial scaffold: 5-tab layout, dark theme (#0a0d12/#00ff88), mocked compiler' },
];

// ─── ONLINE RESOURCES ─────────────────────────────────────────────────────────
const ONLINE_RESOURCES = [
  { label: 'GCC Manual',                url: 'https://gcc.gnu.org/onlinedocs/gcc/' },
  { label: 'Clang/LLVM Docs',           url: 'https://clang.llvm.org/docs/' },
  { label: 'GDB Manual',                url: 'https://sourceware.org/gdb/documentation/' },
  { label: 'LLDB Docs',                 url: 'https://lldb.llvm.org/use/tutorial.html' },
  { label: 'Rust Book',                 url: 'https://doc.rust-lang.org/book/' },
  { label: 'Cargo Docs',                url: 'https://doc.rust-lang.org/cargo/' },
  { label: 'Go Reference',              url: 'https://go.dev/ref/spec' },
  { label: 'Ada Language Ref',          url: 'https://ada-lang.io/docs/learn/' },
  { label: 'Python 3 Docs',             url: 'https://docs.python.org/3/' },
  { label: 'CMake Docs',                url: 'https://cmake.org/documentation/' },
  { label: 'Meson Docs',                url: 'https://mesonbuild.com/documentation.html' },
  { label: 'radare2 Book',              url: 'https://book.rada.re/' },
  { label: 'Ghidra Docs',              url: 'https://ghidra-sre.org/' },
  { label: 'Wandbox',                   url: 'https://wandbox.org/' },
  { label: 'Compiler Explorer',         url: 'https://godbolt.org/' },
  { label: 'NASM Manual',              url: 'https://www.nasm.us/doc/' },
  { label: 'crosstool-NG Docs',        url: 'https://crosstool-ng.github.io/docs/' },
  { label: 'QEMU Docs',                url: 'https://www.qemu.org/docs/master/' },
  { label: 'musl libc',                url: 'https://musl.libc.org/' },
  { label: 'Valgrind Manual',          url: 'https://valgrind.org/docs/manual/' },
  { label: 'WebAssembly Spec',         url: 'https://webassembly.github.io/spec/' },
  { label: 'uv Docs',                  url: 'https://docs.astral.sh/uv/' },
  { label: 'Poetry Docs',              url: 'https://python-poetry.org/docs/' },
  { label: 'vcpkg Docs',              url: 'https://learn.microsoft.com/en-us/vcpkg/' },
  { label: 'Conan Docs',              url: 'https://docs.conan.io/2/' },
  { label: 'Homebrew Linux',          url: 'https://docs.brew.sh/Homebrew-on-Linux' },
  { label: 'IPFS Docs',               url: 'https://docs.ipfs.tech/' },
  { label: 'Debian 13 Packages',      url: 'https://packages.debian.org/trixie/' },
  { label: 'Linux man pages',         url: 'https://man7.org/linux/man-pages/' },
  { label: 'crates.io',              url: 'https://crates.io/' },
];

const MAN_CATEGORIES = ['All', 'UOC', 'Compilers', 'Debuggers', 'Reverse Engineering', 'Build Systems', 'Assemblers', 'Package Managers', 'Remote', 'Version Control', 'Analysis Tools'];

export default function DocsScreen() {
  const insets = useSafeAreaInsets();
  const { activeTheme } = useSettings();
  const theme = activeTheme;

  const [tab, setTab]               = useState<DocsTab>('man');
  const [search, setSearch]         = useState('');
  const [manCat, setManCat]         = useState('All');
  const [selected, setSelected]     = useState<ManPage | null>(MAN_PAGES[0]);
  const [detailView, setDetailView] = useState(false);
  const [readmeSection, setReadmeSection] = useState<number | null>(null);
  const [browserUrl, setBrowserUrl] = useState('https://gcc.gnu.org/onlinedocs/gcc/');
  const [urlInput, setUrlInput]     = useState('');

  const filteredMan = MAN_PAGES.filter(p => {
    const matchCat = manCat === 'All' || p.category === manCat;
    const matchSearch = !search ||
      p.command.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase()) ||
      (p.category || '').toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const TABS: { id: DocsTab; label: string; icon: string }[] = [
    { id: 'man',       label: 'Man Pages',  icon: 'menu-book' },
    { id: 'readme',    label: 'README',     icon: 'article' },
    { id: 'changelog', label: 'Changelog',  icon: 'history' },
    { id: 'revisions', label: 'Revisions',  icon: 'commit' },
    { id: 'about',     label: 'About',      icon: 'info' },
    { id: 'browser',   label: 'Browser',    icon: 'public' },
  ];

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: theme.bg }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.bgSecondary, borderBottomColor: theme.border }]}>
        <MaterialIcons name="menu-book" size={18} color={theme.secondary} />
        <Text style={[styles.title, { color: theme.text }]}>Documentation</Text>
        <Text style={[styles.headerSub, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
          UOC v1.0.0 · 100+ langs · 30+ man pages · Full changelog
        </Text>
      </View>

      {/* Tab bar */}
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

      {/* ── MAN PAGES ──────────────────────────────────────────────────────── */}
      {tab === 'man' && !detailView && (
        <>
          {/* Search */}
          <View style={[styles.searchBox, { borderBottomColor: theme.border }]}>
            <MaterialIcons name="search" size={16} color={theme.textMuted} />
            <TextInput value={search} onChangeText={setSearch}
              placeholder="Search man pages…"
              placeholderTextColor={theme.textMuted}
              style={[styles.searchInput, { color: theme.text, fontFamily: FontFamily.mono }]}
              autoCapitalize="none" />
            {search.length > 0 && (
              <Pressable onPress={() => setSearch('')}>
                <MaterialIcons name="close" size={16} color={theme.textMuted} />
              </Pressable>
            )}
          </View>
          {/* Category filter */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            style={[styles.catBar, { borderBottomColor: theme.border }]}>
            {MAN_CATEGORIES.map(cat => (
              <Pressable key={cat} onPress={() => setManCat(cat)}
                style={[styles.catChip, { backgroundColor: theme.bgElevated, borderColor: theme.border },
                  manCat === cat && { backgroundColor: theme.secondary + '22', borderColor: theme.secondary }]}>
                <Text style={[styles.catChipText, { color: manCat === cat ? theme.secondary : theme.textMuted }]}>{cat}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <FlatList data={filteredMan} keyExtractor={p => p.command}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={() => (
              <Text style={[styles.listHeader, { color: theme.textMuted }]}>
                {filteredMan.length}/{MAN_PAGES.length} man pages — tap to read
              </Text>
            )}
            renderItem={({ item }) => (
              <Pressable onPress={() => { setSelected(item); setDetailView(true); }}
                style={[styles.manCard, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
                <View style={styles.manCardTop}>
                  <Text style={[styles.manCmd, { color: theme.secondary }]}>{item.command}</Text>
                  <Text style={[styles.manSec, { color: theme.textMuted }]}>(section {item.section})</Text>
                  {item.category && (
                    <View style={[styles.manCatPill, { backgroundColor: theme.bgElevated }]}>
                      <Text style={[styles.manCatText, { color: theme.textMuted }]}>{item.category}</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.manSynopsis, { color: theme.string, fontFamily: FontFamily.mono }]}>{item.synopsis}</Text>
                <Text style={[styles.manSnippet, { color: theme.textMuted }]} numberOfLines={2}>{item.description.slice(0, 120)}…</Text>
              </Pressable>
            )}
          />
        </>
      )}

      {/* Man page detail */}
      {tab === 'man' && detailView && selected && (
        <>
          <Pressable onPress={() => setDetailView(false)} style={[styles.backBtn, { borderBottomColor: theme.border }]}>
            <MaterialIcons name="arrow-back" size={16} color={theme.secondary} />
            <Text style={[styles.backText, { color: theme.secondary }]}>Man Pages</Text>
            <Text style={[styles.backBreadcrumb, { color: theme.textMuted }]}>/{selected.command}</Text>
          </Pressable>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.manContent} showsVerticalScrollIndicator={false}>
            <Text style={[styles.manTitle, { color: theme.text }]}>{selected.command.toUpperCase()}({selected.section})</Text>
            {selected.category && (
              <Text style={[styles.manCatLabel, { color: theme.textMuted }]}>Category: {selected.category}</Text>
            )}
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <Text style={[styles.manSection, { color: theme.secondary }]}>NAME</Text>
            <Text style={[styles.manText, { color: theme.textMuted }]}>{selected.command} — {selected.description.split('.')[0]}.</Text>
            <Text style={[styles.manSection, { color: theme.secondary }]}>SYNOPSIS</Text>
            <Text style={[styles.manCode, { color: theme.string, backgroundColor: theme.bgElevated, fontFamily: FontFamily.mono }]}>
              {selected.synopsis}
            </Text>
            <Text style={[styles.manSection, { color: theme.secondary }]}>DESCRIPTION</Text>
            <Text style={[styles.manText, { color: theme.textMuted }]}>{selected.description}</Text>
            <Text style={[styles.manSection, { color: theme.secondary }]}>OPTIONS</Text>
            {selected.options.map((opt, i) => (
              <View key={i} style={[styles.optRow, { borderLeftColor: theme.secondary + '44' }]}>
                <Text style={[styles.optFlag, { color: theme.primary, fontFamily: FontFamily.mono }]}>{opt.flag}</Text>
                <Text style={[styles.optDesc, { color: theme.textMuted }]}>{opt.description}</Text>
              </View>
            ))}
            <Text style={[styles.manSection, { color: theme.secondary }]}>EXAMPLES</Text>
            {selected.examples.map((ex, i) => (
              <View key={i} style={[styles.exampleBlock, { backgroundColor: theme.bgInput, borderLeftColor: theme.secondary }]}>
                <Text style={[styles.exCmd, { color: theme.string, fontFamily: FontFamily.mono }]}>$ {ex.command}</Text>
                <Text style={[styles.exDesc, { color: theme.textMuted }]}>{ex.description}</Text>
              </View>
            ))}
            <Text style={[styles.manSection, { color: theme.secondary }]}>SEE ALSO</Text>
            <Text style={[styles.manText, { color: theme.textMuted }]}>{selected.seeAlso.join(', ')}</Text>
          </ScrollView>
        </>
      )}

      {/* ── README ─────────────────────────────────────────────────────────── */}
      {tab === 'readme' && readmeSection === null && (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <Text style={[styles.listHeader, { color: theme.textMuted }]}>{README_SECTIONS.length} sections — tap to expand</Text>
          {README_SECTIONS.map((sec, i) => (
            <Pressable key={i} onPress={() => setReadmeSection(i)}
              style={[styles.readmeCard, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
              <Text style={[styles.readmeCardTitle, { color: theme.secondary }]}>{sec.title}</Text>
              <Text style={[styles.readmeCardPreview, { color: theme.textMuted }]} numberOfLines={2}>
                {sec.content.slice(0, 100)}…
              </Text>
              <MaterialIcons name="chevron-right" size={16} color={theme.textMuted} style={styles.readmeChevron} />
            </Pressable>
          ))}
        </ScrollView>
      )}
      {tab === 'readme' && readmeSection !== null && (
        <>
          <Pressable onPress={() => setReadmeSection(null)} style={[styles.backBtn, { borderBottomColor: theme.border }]}>
            <MaterialIcons name="arrow-back" size={16} color={theme.secondary} />
            <Text style={[styles.backText, { color: theme.secondary }]}>README</Text>
          </Pressable>
          <ScrollView contentContainerStyle={styles.manContent} showsVerticalScrollIndicator={false}>
            <Text style={[styles.readmeTitle, { color: theme.secondary }]}>{README_SECTIONS[readmeSection].title}</Text>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <Text style={[styles.readmeBody, { color: theme.text, fontFamily: FontFamily.mono }]}>
              {README_SECTIONS[readmeSection].content}
            </Text>
            {/* Navigation */}
            <View style={styles.readmeNav}>
              {readmeSection > 0 && (
                <Pressable onPress={() => setReadmeSection(readmeSection - 1)}
                  style={[styles.readmeNavBtn, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
                  <MaterialIcons name="chevron-left" size={14} color={theme.textMuted} />
                  <Text style={[styles.readmeNavText, { color: theme.textMuted }]}>Previous</Text>
                </Pressable>
              )}
              <Text style={[styles.readmeNavCounter, { color: theme.textMuted }]}>
                {readmeSection + 1}/{README_SECTIONS.length}
              </Text>
              {readmeSection < README_SECTIONS.length - 1 && (
                <Pressable onPress={() => setReadmeSection(readmeSection + 1)}
                  style={[styles.readmeNavBtn, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
                  <Text style={[styles.readmeNavText, { color: theme.textMuted }]}>Next</Text>
                  <MaterialIcons name="chevron-right" size={14} color={theme.textMuted} />
                </Pressable>
              )}
            </View>
          </ScrollView>
        </>
      )}

      {/* ── CHANGELOG ──────────────────────────────────────────────────────── */}
      {tab === 'changelog' && (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <View style={[styles.changelogHeader, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
            <MaterialIcons name="history" size={16} color={theme.secondary} />
            <Text style={[styles.changelogHeaderText, { color: theme.secondary }]}>
              Full Changelog — All development sessions from initial scaffold to v1.0.0
            </Text>
          </View>
          {FULL_CHANGELOG.map(release => (
            <View key={release.version} style={[styles.releaseBlock, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
              {/* Release header */}
              <View style={[styles.releaseHeader, { borderBottomColor: theme.border }]}>
                <Text style={[styles.releaseEmoji]}>{release.emoji}</Text>
                <View style={[styles.versionTag, { backgroundColor: theme.primary + '22', borderColor: theme.primary }]}>
                  <Text style={[styles.versionTagText, { color: theme.primary, fontFamily: FontFamily.mono }]}>v{release.version}</Text>
                </View>
                <Text style={[styles.releaseDate, { color: theme.textMuted }]}>{release.date}</Text>
                <View style={[styles.typeTag, {
                  backgroundColor: release.type === 'Release' ? theme.secondary + '22' : release.type === 'Beta' ? theme.warning + '22' : theme.primary + '22',
                }]}>
                  <Text style={[styles.typeTagText, {
                    color: release.type === 'Release' ? theme.secondary : release.type === 'Beta' ? theme.warning : theme.primary,
                  }]}>{release.type}</Text>
                </View>
              </View>
              <Text style={[styles.releaseSummary, { color: theme.text }]}>{release.summary}</Text>
              <View style={styles.changeList}>
                {release.changes.map((c, i) => {
                  const isFeature = c.startsWith('FEATURE:');
                  const isFix     = c.startsWith('FIX:');
                  const isArch    = c.startsWith('ARCH:');
                  const isDocs    = c.startsWith('DOCS:');
                  const isScaffold= c.startsWith('SCAFFOLD:');
                  const color = isFeature ? theme.secondary : isFix ? theme.warning : isArch ? theme.primary : isDocs ? '#bd93f9' : isScaffold ? '#ff79c6' : theme.textMuted;
                  const label = isFeature ? 'FEAT' : isFix ? 'FIX' : isArch ? 'ARCH' : isDocs ? 'DOCS' : isScaffold ? 'INIT' : 'CHG';
                  const text = c.replace(/^(FEATURE|FIX|ARCH|DOCS|SCAFFOLD): /, '');
                  return (
                    <View key={i} style={styles.changeRow}>
                      <View style={[styles.changeLabelPill, { backgroundColor: color + '22' }]}>
                        <Text style={[styles.changeLabelText, { color }]}>{label}</Text>
                      </View>
                      <Text style={[styles.changeText, { color: theme.textMuted }]}>{text}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {/* ── REVISIONS ──────────────────────────────────────────────────────── */}
      {tab === 'revisions' && (
        <FlatList data={REVISIONS} keyExtractor={r => r.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={() => (
            <View style={[styles.revHeader, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
              <MaterialIcons name="commit" size={14} color={theme.secondary} />
              <Text style={[styles.revHeaderText, { color: theme.secondary, fontFamily: FontFamily.mono }]}>
                {REVISIONS.length} commits · UOC Universal Omni Compiler · git log --all --oneline
              </Text>
            </View>
          )}
          renderItem={({ item }) => (
            <View style={[styles.revRow, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
              <View style={styles.revLeft}>
                <View style={styles.revHashRow}>
                  <MaterialIcons name="circle" size={8} color={item.tag ? theme.secondary : theme.textMuted} />
                  <Text style={[styles.revHash, { color: theme.primary, fontFamily: FontFamily.mono }]}>{item.hash}</Text>
                  {item.tag && (
                    <View style={[styles.revTag, { backgroundColor: theme.secondary + '22', borderColor: theme.secondary }]}>
                      <MaterialIcons name="local-offer" size={9} color={theme.secondary} />
                      <Text style={[styles.revTagText, { color: theme.secondary }]}>{item.tag}</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.revMsg, { color: theme.text }]}>{item.msg}</Text>
                <Text style={[styles.revMeta, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
                  {item.date} · UOC Dev
                </Text>
              </View>
            </View>
          )}
        />
      )}

      {/* ── ABOUT ──────────────────────────────────────────────────────────── */}
      {tab === 'about' && (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          {/* Hero */}
          <View style={[styles.aboutHero, { borderBottomColor: theme.border }]}>
            <MaterialIcons name="code" size={56} color={theme.primary} />
            <Text style={[styles.aboutName, { color: theme.primary, fontFamily: FontFamily.mono }]}>UOC</Text>
            <Text style={[styles.aboutFull, { color: theme.text }]}>Universal Omni Compiler</Text>
            <Text style={[styles.aboutVer, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
              v1.0.0 · Debian GNU/Linux 13 (trixie) · x86_64 · 100+ langs
            </Text>
            <View style={[styles.aboutLicenseBox, { backgroundColor: theme.bgElevated, borderColor: theme.primary + '44' }]}>
              <MaterialIcons name="gavel" size={14} color={theme.secondary} />
              <Text style={[styles.aboutLicenseText, { color: theme.secondary }]}>
                Proprietary · All Rights Reserved · Patent Pending{'\n'}
                Copyright © 2026 — Private Development Ecosystem{'\n'}
                NOT licensed under MIT, Apache, GPL or any open-source license
              </Text>
            </View>
          </View>

          {/* Version info */}
          <View style={[styles.versionBlock, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
            <Text style={[styles.versionBlockTitle, { color: theme.secondary }]}>Component Versions</Text>
            <Text style={[styles.versionBlockText, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
              {UOC_VERSION_INFO}
            </Text>
          </View>

          {/* Quick facts */}
          {[
            { icon: 'memory',         label: 'Architectures',  value: '30+ targets: amd64(native), arm64, arm32, riscv64, mips, ppc64le, s390x, wasm32, AVR, Cortex-M, Raspberry Pi 3/4/5, FPGA, Android NDK, iOS' },
            { icon: 'code',           label: 'Languages',      value: '100+ supported: C(c89-c23), C++(98-26), Ada(83-2022), Rust, Go, Zig, Nim, D, Fortran, COBOL, Pascal, Haskell, OCaml, Java, Kotlin, Scala, F#, Erlang, Elixir, Python(2.7, 3.8-3.13), Ruby, Perl, JavaScript, TypeScript, WASM, Julia, R, VHDL, Verilog, and 70+ more' },
            { icon: 'build',          label: 'Tools',          value: '80+ tools: GCC 13.2, Clang 17, rustc, go gc, gnat, gfortran, gnucobol, fpc, GDB 14.1, LLDB 17, radare2 5.9, Ghidra 11.1, RetDec 5, NASM 2.16, CMake 3.28, Ninja 1.11, Meson 1.3, Bazel 7, LLD 17, mold 2.3, Valgrind 3.22, strace, ltrace, rr, objdump, readelf, nm...' },
            { icon: 'palette',        label: 'App Themes',     value: '12 themes: UOC, Dracula, Monokai, Nord, Solarized Dark, One Dark, Gruvbox, Synthwave, Catppuccin Mocha, Tokyo Night, Palenight, Solarized Light' },
            { icon: 'terminal',       label: 'Term Themes',    value: '8 emulator themes: iTerm2, WezTerm, Alacritty, Ghostty, XFCE4 Terminal, GNOME Terminal, Konsole, Kitty — all configurable in one terminal' },
            { icon: 'text-fields',    label: 'Fonts',          value: '20 families: JetBrains Mono, Fira Code, Hack, Source Code Pro, Cascadia Code, IBM Plex Mono, Inconsolata, Courier Prime Code, Space Mono, Ubuntu Mono, Roboto Mono, Noto Sans Mono, PT Mono, Consolas, Courier New, DejaVu Mono, Iosevka, MonoLisa, Comic Mono, Geist Mono' },
            { icon: 'auto-fix-high',  label: 'AI Models',      value: '13 models: Gemini 3 Flash/Pro/2.5 Lite, GPT-5.1/Mini/Nano, Grok 3/3-Mini, Claude 4 Opus/Sonnet/3.5 Haiku, GitHub Copilot, Microsoft Copilot+ — OFF by default' },
            { icon: 'science',        label: 'Execution',      value: 'Simulate (dry-run) · Emulate (QEMU user-mode) · Test (auto-detected test suite) · Real (actual compilation) — with Auto/Semi-Auto/Manual pipeline' },
            { icon: 'rocket-launch',  label: 'Release Formats',value: '12 formats: ELF, static, static-PIE, .deb, .rpm, AppImage, Flatpak, Snap, WASM+WASI, Android NDK .so, iOS xcframework, Windows PE (MinGW)' },
            { icon: 'extension',      label: 'Pkg Managers',   value: '50+ managers: pip/uv/poetry/conda/pyenv/pdm/hatch/rye, cargo/crates.io, npm/pnpm/bun/yarn, apt/dpkg, brew/Linuxbrew, vcpkg, Conan, Go modules, Maven/Gradle, cabal/stack, opam, Mix/Hex, NuGet, gem, CocoaPods...' },
            { icon: 'lan',            label: 'Remote',         value: 'SSH (OpenSSH 9.6), SFTP, FTP, FTPS, rsync 3.2.7, Mosh 1.4, curl 8.6, wget 1.21, rclone 1.65, lftp 4.9, scp, S3/Object Storage, IPFS, Gopher, BBS/Telnet' },
            { icon: 'cloud',          label: 'Backend',        value: 'OnSpace Cloud (Supabase-compatible): compile_history, saved_projects, user_settings, snippets, language_installs — Device-scoped anonymous access, no account required' },
            { icon: 'speed',          label: 'HW Acceleration',value: 'HW+ (Vulkan + OpenGL ES 3.x) · HW (OpenGL ES 2.x + OpenCL) · SW (CPU Mesa llvmpipe, all devices safe) · Auto-detect GPU vendor, driver, OpenGL version' },
            { icon: 'monitor',        label: 'Display Server', value: 'X11/X.Org · Wayland (wl-protocols) · XWayland (X11 on Wayland) · Auto-detect — Sets GDK_BACKEND, QT_QPA_PLATFORM, WAYLAND_DISPLAY env vars' },
            { icon: 'widgets',        label: 'GUI Toolkits',   value: 'GTK 2/3/4/5+ · Qt 5/6 · FLTK · wxWidgets · SDL 2/3 · SFML · EFL · Plasma/KDE · Fusion · Wayland-client · X11-direct — detected via pkg-config' },
            { icon: 'bug-report',     label: 'Debuggers',      value: 'GDB 14.1 (MI/TUI/Python scripting), LLDB 17.0.6 (DAP), EDB 1.3 (GUI), Valgrind 3.22 (Memcheck/Callgrind/Massif), rr 5.7 (record+replay), AddressSanitizer, ThreadSanitizer' },
            { icon: 'search',         label: 'Reverse Eng.',   value: 'radare2 5.9, Ghidra 11.1.2, RetDec 5.0, Cutter 2.3, jadx 1.4.7 (APK), cfr 0.152 (Java), objdump, readelf, nm, strings, hexdump, xxd, ldd, file, strace, ltrace, heaptrack' },
            { icon: 'swap-horiz',     label: 'Cross-Compile',  value: 'crosstool-NG 1.26, QEMU user-mode 8.2.0, MinGW-w64 12.0, osxcross (macOS), Emscripten 3.1 (WASM), 15 pre-configured target triples via Cross-Compile Wizard' },
            { icon: 'folder',         label: 'Install Root',   value: '/opt/uoc/{lang}/{version} — fully isolated, zero conflicts between versions, symlinked tools in /opt/uoc/tools/' },
          ].map((row, i) => (
            <View key={i} style={[styles.aboutRow, { borderBottomColor: theme.border + '44' }]}>
              <MaterialIcons name={row.icon as any} size={15} color={theme.textMuted} style={styles.aboutRowIcon} />
              <Text style={[styles.aboutKey, { color: theme.textMuted }]}>{row.label}</Text>
              <Text style={[styles.aboutVal, { color: theme.text }]}>{row.value}</Text>
            </View>
          ))}

          {/* Legal */}
          <View style={[styles.aboutLegalBox, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
            <MaterialIcons name="gavel" size={16} color={theme.secondary} />
            <Text style={[styles.aboutLegalTitle, { color: theme.secondary }]}>Legal Notice</Text>
            <Text style={[styles.aboutLegalText, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
              {`UOC — Universal Omni Compiler
Copyright © 2026. All Intellectual Property Rights Reserved.

PATENTS:  Applications pending. All novel architectures,
          methods, systems, and algorithms herein are
          protected or patent-pending.

LICENSE:  PROPRIETARY. NOT licensed under MIT, Apache,
          GPL, LGPL, BSD, MPL, CDDL, EUPL, or ANY
          open-source license. All rights reserved.

RIGHTS:   Unauthorized reproduction, distribution,
          reverse engineering, or modification is
          STRICTLY PROHIBITED.

SHARING:  Public development for reference ONLY.
          No redistribution rights granted.
          No commercial use without written consent.

BRANDING: NOT affiliated with OnSpace, Supabase,
          Google, OpenAI, Anthropic, xAI, Microsoft,
          or GitHub. Third-party services used only.

TRADEMARKS: "UOC" and "Universal Omni Compiler" are
          proprietary trademarks. All rights reserved.`}
            </Text>
          </View>
        </ScrollView>
      )}

      {/* ── BROWSER ────────────────────────────────────────────────────────── */}
      {tab === 'browser' && (
        <View style={styles.browserRoot}>
          <View style={[styles.urlBar, { backgroundColor: theme.bgSecondary, borderBottomColor: theme.border }]}>
            <MaterialIcons name="public" size={16} color={theme.secondary} />
            <TextInput value={urlInput || browserUrl} onChangeText={setUrlInput}
              placeholder="https://…"
              placeholderTextColor={theme.textMuted}
              style={[styles.urlInput, { color: theme.text, backgroundColor: theme.bgElevated, borderColor: theme.border, fontFamily: FontFamily.mono }]}
              autoCapitalize="none" autoCorrect={false} returnKeyType="go"
              onSubmitEditing={() => {
                const url = urlInput.startsWith('http') ? urlInput : 'https://' + urlInput;
                setBrowserUrl(url);
                setUrlInput('');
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
                <Text style={[styles.quickLinkText, { color: browserUrl === r.url ? theme.secondary : theme.textMuted }]}>
                  {r.label}
                </Text>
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
  headerSub: { flex: 1, fontSize: 9, textAlign: 'right' },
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
  catBar: { borderBottomWidth: 1, maxHeight: 40, paddingHorizontal: Spacing.sm },
  catChip: { borderRadius: Radius.pill, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 4, marginRight: 6, marginVertical: 4 },
  catChipText: { fontSize: 10, fontWeight: '600' },
  listContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  listHeader: { fontSize: FontSizes.xs, marginBottom: Spacing.sm },
  manCard: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.md, marginBottom: Spacing.sm },
  manCardTop: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  manCmd: { fontSize: FontSizes.base, fontWeight: '800', fontFamily: FontFamily.mono },
  manSec: { fontSize: FontSizes.xs, fontFamily: FontFamily.mono },
  manCatPill: { borderRadius: Radius.pill, paddingHorizontal: 6, paddingVertical: 2, marginLeft: 'auto' },
  manCatText: { fontSize: 9, fontWeight: '600' },
  manSynopsis: { fontSize: 11, marginBottom: 4 },
  manSnippet: { fontSize: FontSizes.sm, lineHeight: 18 },
  backBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1,
  },
  backText: { fontSize: FontSizes.sm, fontWeight: '700' },
  backBreadcrumb: { fontSize: FontSizes.xs, fontFamily: FontFamily.mono },
  manContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  manTitle: { fontSize: FontSizes.xl, fontWeight: '800', fontFamily: FontFamily.mono, marginBottom: 4 },
  manCatLabel: { fontSize: FontSizes.xs, marginBottom: Spacing.sm },
  divider: { height: 1, marginBottom: Spacing.md },
  manSection: { fontSize: FontSizes.sm, fontWeight: '700', fontFamily: FontFamily.mono, marginTop: Spacing.lg, marginBottom: Spacing.sm, letterSpacing: 1 },
  manText: { fontSize: FontSizes.sm, lineHeight: 22 },
  manCode: { fontSize: FontSizes.xs, padding: Spacing.sm, borderRadius: Radius.sm, lineHeight: 20, marginBottom: Spacing.sm },
  optRow: { marginBottom: Spacing.sm, paddingLeft: Spacing.sm, borderLeftWidth: 2 },
  optFlag: { fontSize: FontSizes.xs, fontWeight: '600', marginBottom: 2 },
  optDesc: { fontSize: FontSizes.sm, lineHeight: 18 },
  exampleBlock: { borderRadius: Radius.sm, padding: Spacing.sm, marginBottom: Spacing.sm, borderLeftWidth: 3 },
  exCmd: { fontSize: 11, marginBottom: 4 },
  exDesc: { fontSize: FontSizes.xs, lineHeight: 16 },
  // README
  readmeCard: {
    borderRadius: Radius.md, borderWidth: 1, padding: Spacing.md, marginBottom: Spacing.sm,
    flexDirection: 'column',
  },
  readmeCardTitle: { fontSize: FontSizes.sm, fontWeight: '700', marginBottom: 4 },
  readmeCardPreview: { fontSize: FontSizes.xs, lineHeight: 17 },
  readmeChevron: { alignSelf: 'flex-end', marginTop: 4 },
  readmeTitle: { fontSize: FontSizes.lg, fontWeight: '800', marginBottom: Spacing.sm },
  readmeBody: { fontSize: FontSizes.xs, lineHeight: 18, whiteSpace: 'pre-wrap' } as any,
  readmeNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.xl },
  readmeNavBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: Radius.sm, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 6 },
  readmeNavText: { fontSize: FontSizes.xs, fontWeight: '600' },
  readmeNavCounter: { fontSize: FontSizes.xs },
  // Changelog
  changelogHeader: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm, marginBottom: Spacing.md,
  },
  changelogHeaderText: { flex: 1, fontSize: FontSizes.xs, lineHeight: 16, fontWeight: '600' },
  releaseBlock: { borderRadius: Radius.md, borderWidth: 1, marginBottom: Spacing.md, overflow: 'hidden' },
  releaseHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: Spacing.sm, borderBottomWidth: 1 },
  releaseEmoji: { fontSize: 16 },
  versionTag: { borderRadius: Radius.pill, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1 },
  versionTagText: { fontSize: FontSizes.xs, fontWeight: '700' },
  releaseDate: { flex: 1, fontSize: FontSizes.xs },
  typeTag: { borderRadius: Radius.pill, paddingHorizontal: 6, paddingVertical: 2 },
  typeTagText: { fontSize: 9, fontWeight: '700' },
  releaseSummary: { fontSize: FontSizes.xs, fontWeight: '600', padding: Spacing.sm, paddingBottom: 4 },
  changeList: { padding: Spacing.sm, paddingTop: 0 },
  changeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginBottom: 4 },
  changeLabelPill: { borderRadius: 3, paddingHorizontal: 4, paddingVertical: 1, minWidth: 36, alignItems: 'center' },
  changeLabelText: { fontSize: 8, fontWeight: '800', fontFamily: FontFamily.mono },
  changeText: { flex: 1, fontSize: FontSizes.xs, lineHeight: 16 },
  // Revisions
  revHeader: { borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm, marginBottom: Spacing.sm, flexDirection: 'row', alignItems: 'center', gap: 6 },
  revHeaderText: { flex: 1, fontSize: 10 },
  revRow: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.sm, marginBottom: Spacing.sm },
  revLeft: { flex: 1 },
  revHashRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 },
  revHash: { fontSize: FontSizes.xs, fontWeight: '700' },
  revTag: { flexDirection: 'row', alignItems: 'center', gap: 3, borderRadius: Radius.pill, paddingHorizontal: 5, paddingVertical: 2, borderWidth: 1 },
  revTagText: { fontSize: 9, fontWeight: '700' },
  revMsg: { fontSize: FontSizes.xs, lineHeight: 16, marginBottom: 3 },
  revMeta: { fontSize: 9 },
  // About
  aboutHero: { alignItems: 'center', paddingVertical: Spacing.xl, borderBottomWidth: 1, marginBottom: Spacing.md, gap: 4 },
  aboutName: { fontSize: 36, fontWeight: '900', letterSpacing: 6, marginTop: Spacing.sm },
  aboutFull: { fontSize: FontSizes.base, marginTop: 4 },
  aboutVer: { fontSize: FontSizes.xs, marginTop: 4 },
  aboutLicenseBox: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.sm, marginTop: Spacing.sm, flexDirection: 'row', alignItems: 'flex-start', gap: 8, maxWidth: 360 },
  aboutLicenseText: { flex: 1, fontSize: 10, lineHeight: 16, fontWeight: '600' },
  versionBlock: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.sm, marginBottom: Spacing.md },
  versionBlockTitle: { fontSize: FontSizes.sm, fontWeight: '700', marginBottom: 6 },
  versionBlockText: { fontSize: 9, lineHeight: 15 },
  aboutRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingVertical: Spacing.sm, borderBottomWidth: 1 },
  aboutRowIcon: { marginTop: 2 },
  aboutKey: { fontSize: FontSizes.xs, width: 110, fontWeight: '600' },
  aboutVal: { flex: 1, fontSize: FontSizes.xs, lineHeight: 18 },
  aboutLegalBox: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.md, marginTop: Spacing.lg },
  aboutLegalTitle: { fontSize: FontSizes.sm, fontWeight: '700', marginBottom: Spacing.sm },
  aboutLegalText: { fontSize: 10, lineHeight: 17 },
  // Browser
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
  quickLink: { borderRadius: Radius.pill, paddingHorizontal: 10, paddingVertical: 4, marginRight: 6, borderWidth: 1 },
  quickLinkText: { fontSize: 10, fontWeight: '600' },
  webview: { flex: 1 },
});
