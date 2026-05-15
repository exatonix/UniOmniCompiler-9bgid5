// Powered by OnSpace.AI
// Documentation & Man Page Service

export interface ManPage {
  command: string;
  section: number;
  synopsis: string;
  description: string;
  options: ManOption[];
  examples: ManExample[];
  seeAlso: string[];
}

export interface ManOption {
  flag: string;
  description: string;
}

export interface ManExample {
  command: string;
  description: string;
}

export const MAN_PAGES: ManPage[] = [
  {
    command: 'uoc',
    section: 1,
    synopsis: 'uoc [OPTIONS] [FILE]...',
    description: 'Universal Omni Compiler (UOC) is a unified frontend for compiling, analyzing, and managing code in multiple programming languages. It automatically detects dependencies, manages isolated installations under /opt/uoc, and supports cross-compilation for amd64 and arm64 targets.',
    options: [
      { flag: '-l, --language <LANG>',    description: 'Specify language (c, cpp, ada, python3, rust, go, java, bash, zsh)' },
      { flag: '-s, --std <VERSION>',      description: 'Language standard (e.g., c++17, ada2012, c17)' },
      { flag: '-O, --opt <LEVEL>',        description: 'Optimization level: O0, O1, O2, O3, Os, Oz' },
      { flag: '-o, --output <FILE>',      description: 'Output binary path (default: /tmp/uoc_output)' },
      { flag: '--target <TRIPLE>',        description: 'Cross-compilation target triple (e.g., aarch64-linux-musl)' },
      { flag: '--mode <MODE>',            description: 'Compile mode: auto | semi | manual' },
      { flag: '--lsp',                    description: 'Enable LSP server mode for real-time diagnostics' },
      { flag: '--verbose, -v',            description: 'Verbose output: print all compiler invocations' },
      { flag: '--version, -V',            description: 'Print UOC version and component versions' },
      { flag: '--check-prereqs',          description: 'Check system prerequisites and tool availability' },
      { flag: '--list-langs',             description: 'List all installed languages and versions' },
      { flag: '--list-tools',             description: 'List all installed tools and paths' },
      { flag: '--hex <FILE>',             description: 'Hexdump a binary file' },
      { flag: '--asm <FILE>',             description: 'Disassemble a binary (uses objdump + LLVM MCA)' },
      { flag: '--no-download',            description: 'Do not download missing deps; fail if not in /opt/uoc' },
      { flag: '-I, --include <PATH>',     description: 'Add include path' },
      { flag: '-L, --lib <PATH>',         description: 'Add library path' },
      { flag: '-x, --extra-flags <FLAGS>',description: 'Pass extra flags directly to underlying compiler' },
    ],
    examples: [
      { command: 'uoc main.c',                                       description: 'Auto-detect and compile C file with defaults' },
      { command: 'uoc -l cpp -s c++17 -O2 main.cpp',                description: 'Compile C++17 with -O2 optimization' },
      { command: 'uoc --mode semi hello.adb',                        description: 'Semi-auto mode for Ada source' },
      { command: 'uoc --target aarch64-linux-musl -l c main.c',     description: 'Cross-compile C for arm64 Linux with musl' },
      { command: 'uoc --lsp --verbose main.cpp',                     description: 'Compile with LSP diagnostics and verbose output' },
      { command: 'uoc --hex /tmp/uoc_output',                        description: 'Hexdump compiled binary' },
      { command: 'uoc --asm /tmp/uoc_output',                        description: 'Disassemble compiled binary' },
      { command: 'uoc --check-prereqs',                              description: 'Check all prerequisites and system status' },
      { command: 'uoc --version',                                    description: 'Print UOC and component versions' },
    ],
    seeAlso: ['gcc(1)', 'clang(1)', 'gnatmake(1)', 'rustc(1)', 'objdump(1)', 'gdb(1)'],
  },
  {
    command: 'gcc',
    section: 1,
    synopsis: 'gcc [OPTIONS] FILE...',
    description: 'GNU C Compiler. Part of the GNU Compiler Collection (GCC). Compiles C source files to executable binaries, object files, or assembly. Under UOC, gcc is installed at /opt/uoc/tools/gcc and does not conflict with system gcc.',
    options: [
      { flag: '-std=<std>',   description: 'Language standard: c89, c99, c11, c17, c23' },
      { flag: '-O<level>',    description: 'Optimization: -O0 -O1 -O2 -O3 -Os' },
      { flag: '-g',           description: 'Include debug symbols (DWARF)' },
      { flag: '-Wall',        description: 'Enable all common warnings' },
      { flag: '-Wextra',      description: 'Enable extra warnings' },
      { flag: '-o <file>',    description: 'Output file name' },
      { flag: '-c',           description: 'Compile only (no link)' },
      { flag: '-E',           description: 'Preprocess only' },
      { flag: '-S',           description: 'Compile to assembly' },
      { flag: '-march=<arch>',description: 'Target architecture (native, x86-64, armv8-a)' },
      { flag: '-static',      description: 'Link statically' },
      { flag: '--verbose',    description: 'Print commands during compilation' },
    ],
    examples: [
      { command: 'gcc -std=c17 -O2 -o hello hello.c',              description: 'Compile C17 with optimization' },
      { command: 'gcc -g -Wall -Wextra -o debug source.c',         description: 'Debug build with all warnings' },
      { command: 'gcc -static -o static_bin source.c',             description: 'Static binary (requires musl or static libs)' },
    ],
    seeAlso: ['g++(1)', 'clang(1)', 'ld(1)', 'uoc(1)'],
  },
  {
    command: 'gnatmake',
    section: 1,
    synopsis: 'gnatmake [OPTIONS] SOURCE.adb',
    description: 'GNAT Make — the Ada compiler driver for the GNU Ada Translator (GNAT). Manages compilation, binding, and linking of Ada programs. Under UOC, GNAT is isolated at /opt/uoc/ada/<version>.',
    options: [
      { flag: '-gnat83',      description: 'Use Ada 83 standard' },
      { flag: '-gnat95',      description: 'Use Ada 95 standard' },
      { flag: '-gnat05',      description: 'Use Ada 2005 standard' },
      { flag: '-gnat12',      description: 'Use Ada 2012 standard (recommended)' },
      { flag: '-gnat22',      description: 'Use Ada 2022 standard' },
      { flag: '-O2',          description: 'Optimize code generation' },
      { flag: '-g',           description: 'Generate debug info' },
      { flag: '-Wall',        description: 'Enable all warnings' },
      { flag: '-o <name>',    description: 'Output executable name' },
      { flag: '-v',           description: 'Verbose: show commands' },
    ],
    examples: [
      { command: 'gnatmake -gnat12 -O2 -o hello hello.adb',        description: 'Compile Ada 2012 with optimization' },
      { command: 'gnatmake -gnat22 -g -Wall main.adb',             description: 'Debug build with Ada 2022' },
    ],
    seeAlso: ['gcc(1)', 'gnatbind(1)', 'gnatlink(1)', 'uoc(1)'],
  },
];

export function getManPage(command: string): ManPage | undefined {
  return MAN_PAGES.find((p) => p.command.toLowerCase() === command.toLowerCase());
}

export const UOC_VERSION_INFO = `UOC Universal Omni Compiler v1.0.0
Architecture support: amd64 (x86_64), arm64 (aarch64), arm32, riscv64, wasm32

Component versions:
  GCC          13.2.0    /opt/uoc/tools/gcc
  Clang/LLVM   17.0.6    /opt/uoc/tools/clang
  musl libc    1.2.4     /opt/uoc/tools/musl
  GNAT (Ada)   13.2.0    /opt/uoc/tools/gnat
  LLD          17.0.6    /opt/uoc/tools/lld
  GDB          14.1      /opt/uoc/tools/gdb
  crosstool-NG 1.26.0    /opt/uoc/tools/crosstool-ng
  GNU Binutils 2.41      /opt/uoc/tools/binutils
  Python       3.11.8    /opt/uoc/python/3.11

Languages installed:
  Ada    Ada83 Ada95 Ada2005 Ada2012* Ada2022
  C      C89 C99 C11 C17* C23
  C++    C++98 C++11 C++14 C++17* C++20 C++23
  Python 3.8 3.9 3.10 3.11* 3.12 3.13
  Bash   4.4 5.0 5.1 5.2*
  Zsh    5.8 5.9*

* = default version

Install root: /opt/uoc
Isolation:    Each version has its own binary directory
Conflicts:    None — versions are fully isolated
`;
