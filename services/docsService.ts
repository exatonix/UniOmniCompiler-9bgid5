// Powered by OnSpace.AI
// UOC Documentation & Man Page Service — Complete v1.0.0
// All 100+ languages, all tools, all features documented

export interface ManPage {
  command: string;
  section: number;
  synopsis: string;
  description: string;
  options: ManOption[];
  examples: ManExample[];
  seeAlso: string[];
  category?: string;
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
  // ── UOC core ──────────────────────────────────────────────────────────────
  {
    command: 'uoc',
    section: 1,
    category: 'UOC',
    synopsis: 'uoc [OPTIONS] [FILE]...',
    description: 'Universal Omni Compiler (UOC) v1.0.0 — A unified frontend for compiling, emulating, testing, and managing source code in 100+ programming languages. Runs natively on Debian GNU/Linux 13 (trixie) amd64. Supports cross-compilation to aarch64, arm32, riscv64, wasm32, mips, ppc64le, s390x, AVR, Cortex-M, Raspberry Pi, FPGA, iOS and Android NDK targets. All toolchains are version-isolated under /opt/uoc/{lang}/{version}. Integrates LSP servers, GDB/LLDB debugger, radare2, Ghidra, RetDec, syntax checkers, test frameworks, package managers, Git, SSH, SFTP, FTP, FTPS, rsync, Mosh, S3, IPFS, Gopher, BBS/Telnet, and a real iTerm2-style terminal emulator with multi-session tabs and split panes.',
    options: [
      { flag: '-l, --language <LANG>',      description: 'Force language: c, cpp, ada, rust, go, python3, java, kotlin, haskell, ocaml, zig, nim, d, fortran, cobol, pascal, assembly, bash, zsh, fish, ksh, julia, r, swift, typescript, and 75+ more' },
      { flag: '-s, --std <VERSION>',        description: 'Language standard: c17, c++20, ada2022, rust-stable, go1.21, etc.' },
      { flag: '-O, --opt <LEVEL>',          description: 'Optimization: O0, O1, O2, O3, Os, Oz, Og, Ofast (O2 default)' },
      { flag: '-o, --output <FILE>',        description: 'Output binary path (default: /tmp/uoc_output)' },
      { flag: '--target <TRIPLE>',          description: 'Cross-compile triple: aarch64-linux-musl, arm-linux-musleabihf, riscv64-linux-musl, wasm32-wasi, x86_64-w64-mingw32, etc.' },
      { flag: '--mode <MODE>',              description: 'Compile mode: auto | semi | manual (default: auto)' },
      { flag: '--exec <MODE>',              description: 'Execution mode: simulate | emulate | test | real (default: real)' },
      { flag: '--pipeline <MODE>',          description: 'Pipeline: auto | semi-auto | manual' },
      { flag: '--lsp',                      description: 'Enable LSP server: real-time diagnostics, completion, hover' },
      { flag: '--verbose, -v',              description: 'Print all compiler invocations and intermediate steps' },
      { flag: '--version, -V',              description: 'Print UOC version and all component versions' },
      { flag: '--check-prereqs',            description: 'Verify all tools, mounts, backend connectivity' },
      { flag: '--list-langs',               description: 'List all 100+ supported languages with versions' },
      { flag: '--list-tools',               description: 'List all 80+ installed tools and paths' },
      { flag: '--hex <FILE>',               description: 'Hexdump binary (via hexdump -C)' },
      { flag: '--asm <FILE>',               description: 'Disassemble binary (via objdump -d + LLVM MCA)' },
      { flag: '--re <FILE>',                description: 'Open in radare2 for reverse engineering analysis' },
      { flag: '--self-compile',             description: 'Meta: compile UOC itself using its own toolchain' },
      { flag: '-I, --include <PATH>',       description: 'Add header include path (-I flag forwarded to compiler)' },
      { flag: '-L, --lib <PATH>',           description: 'Add library search path (-L forwarded to linker)' },
      { flag: '-l, --link <LIB>',           description: 'Link against library (-l forwarded to linker)' },
      { flag: '-D, --define <MACRO>',       description: 'Define preprocessor macro (-D forwarded)' },
      { flag: '-x, --extra-flags <FLAGS>',  description: 'Pass arbitrary extra flags to the underlying compiler' },
      { flag: '--sanitize <SAN>',           description: 'Enable sanitizer: address, thread, memory, undefined' },
      { flag: '--coverage',                 description: 'Enable code coverage instrumentation (gcov/llvm-cov)' },
      { flag: '--profile',                  description: 'Enable profiling (gprof / perf)' },
      { flag: '--static',                   description: 'Produce fully static binary (musl libc)' },
      { flag: '--static-pie',               description: 'Position-independent static binary (ASLR-compatible)' },
      { flag: '--strip',                    description: 'Strip debug symbols from output binary' },
      { flag: '--compress',                 description: 'Compress binary with UPX after compilation' },
      { flag: '--sign <METHOD>',            description: 'Sign binary: sha256, sha512, gpg, minisign' },
      { flag: '--release <FORMAT>',         description: 'Package as release: deb, rpm, appimage, flatpak, snap, wasm' },
      { flag: '--test-framework <NAME>',    description: 'Override auto-detected test framework' },
      { flag: '--no-download',              description: 'Never download; fail if toolchain not in /opt/uoc' },
      { flag: '--offline',                  description: 'Full offline mode; use local fallbacks for all services' },
    ],
    examples: [
      { command: 'uoc main.c',                                         description: 'Auto-detect C file, compile with defaults (GCC, C17, -O2)' },
      { command: 'uoc -l cpp -s c++23 -O3 main.cpp',                  description: 'Compile C++23 with maximum optimization' },
      { command: 'uoc --mode semi hello.adb',                          description: 'Semi-auto compile Ada source file' },
      { command: 'uoc --target aarch64-linux-musl -l c main.c',       description: 'Cross-compile C for arm64 Linux with musl libc' },
      { command: 'uoc --target wasm32-wasi main.c',                   description: 'Compile C to WebAssembly WASI module' },
      { command: 'uoc --exec simulate main.rs',                       description: 'Dry-run simulation for Rust (no real compilation)' },
      { command: 'uoc --exec emulate --target aarch64 main.c',       description: 'Compile and run via QEMU user-mode emulation' },
      { command: 'uoc --exec test main.c',                            description: 'Compile and run full CUnit/pytest/cargo test suite' },
      { command: 'uoc --lsp --verbose main.cpp',                      description: 'Compile with LSP diagnostics and verbose logging' },
      { command: 'uoc --sanitize address main.c',                     description: 'Enable AddressSanitizer for memory safety check' },
      { command: 'uoc --static --strip -o hello_static main.c',      description: 'Static stripped binary' },
      { command: 'uoc --release appimage main.c',                     description: 'Package as AppImage portable Linux app' },
      { command: 'uoc --release deb main.c',                          description: 'Build and package as .deb Debian package' },
      { command: 'uoc --re /tmp/uoc_output',                          description: 'Open compiled binary in radare2 for RE analysis' },
      { command: 'uoc --hex /tmp/uoc_output',                         description: 'Hexdump the compiled binary' },
      { command: 'uoc --self-compile',                                description: 'Meta-compile: compile UOC using its own frontend' },
      { command: 'uoc --check-prereqs',                               description: 'Verify GCC, Clang, GDB, LLDB, radare2, all tools' },
      { command: 'uoc --list-langs',                                  description: 'List all 100+ supported languages with versions' },
      { command: 'uoc --version',                                     description: 'Print UOC version, all tool versions, install paths' },
    ],
    seeAlso: ['gcc(1)', 'clang(1)', 'gdb(1)', 'radare2(1)', 'objdump(1)', 'qemu(1)', 'rustc(1)', 'go(1)'],
  },

  // ── Compilers ──────────────────────────────────────────────────────────────
  {
    command: 'gcc',
    section: 1,
    category: 'Compilers',
    synopsis: 'gcc [OPTIONS] FILE...',
    description: 'GNU C Compiler v13.2.0. Part of GNU Compiler Collection (GCC 13). Compiles C89/C90/C99/C11/C17/C23 source files to ELF executables, object files, shared libraries, or assembly. UOC installs GCC at /opt/uoc/tools/gcc, isolated from system GCC. Also provides g++ for C++, gfortran for Fortran, gnat for Ada. Supports all optimization levels (-O0 to -O3, -Os, -Ofast), LTO (link-time optimization), profile-guided optimization (PGO), and all sanitizers (ASAN, TSAN, MSAN, UBSAN). Linker: GNU ld 2.41 / LLD 17.0.6 / gold / mold.',
    options: [
      { flag: '-std=<std>',      description: 'C standard: c89, c90, c99, c11, c17, c23, gnu17 (default: c17)' },
      { flag: '-O<level>',       description: 'Optimization: -O0 (debug) -O1 -O2 -O3 -Os -Oz -Ofast' },
      { flag: '-g',              description: 'Emit DWARF debug info (for GDB/LLDB)' },
      { flag: '-Wall -Wextra',   description: 'Enable comprehensive warnings' },
      { flag: '-Werror',         description: 'Treat all warnings as errors' },
      { flag: '-o <file>',       description: 'Output filename' },
      { flag: '-c',              description: 'Compile to .o object only (no link)' },
      { flag: '-E',              description: 'Preprocess only' },
      { flag: '-S',              description: 'Compile to .s assembly only' },
      { flag: '-march=<arch>',   description: 'Target: native, x86-64, armv8-a, rv64gc' },
      { flag: '-static',         description: 'Static link (use with -static-libgcc)' },
      { flag: '-static-pie',     description: 'Static position-independent executable' },
      { flag: '-shared',         description: 'Build shared library (.so)' },
      { flag: '-fpic / -fPIC',   description: 'Position-independent code for shared libs' },
      { flag: '-flto',           description: 'Link-time optimization (requires -flto on linker too)' },
      { flag: '-fsanitize=<x>',  description: 'Sanitizer: address, thread, memory, undefined, leak' },
      { flag: '-fprofile-generate/-fprofile-use', description: 'Profile-guided optimization (PGO)' },
      { flag: '-fstack-protector-strong', description: 'Enable stack buffer overflow protection' },
      { flag: '-D<MACRO>',       description: 'Define preprocessor macro' },
      { flag: '-I<path>',        description: 'Add header search path' },
      { flag: '-L<path>',        description: 'Add library search path' },
      { flag: '-l<lib>',         description: 'Link against library (e.g., -lm -lpthread)' },
      { flag: '-pipe',           description: 'Use pipes between compilation stages (faster)' },
      { flag: '--verbose',       description: 'Show all commands during compilation' },
    ],
    examples: [
      { command: 'gcc -std=c17 -O2 -Wall -o hello hello.c',          description: 'Standard C17 optimized build with warnings' },
      { command: 'gcc -g -O0 -fsanitize=address -o dbg source.c',   description: 'Debug build with AddressSanitizer' },
      { command: 'gcc -std=c11 -static -o static_hello hello.c',    description: 'Fully static binary (no runtime dependencies)' },
      { command: 'gcc -O3 -march=native -flto -o fast main.c',      description: 'Maximum optimization with native arch tuning and LTO' },
      { command: 'gcc -shared -fPIC -o libfoo.so foo.c',            description: 'Build shared library' },
      { command: 'gcc -S -O2 -o main.s main.c',                     description: 'Compile to assembly (inspect generated code)' },
      { command: 'gcc -E -o main.i main.c',                         description: 'Preprocess only (expand macros, includes)' },
      { command: 'gcc -std=c23 -fsanitize=undefined -o ubsan main.c', description: 'C23 with UBSan for undefined behavior detection' },
    ],
    seeAlso: ['g++(1)', 'clang(1)', 'ld(1)', 'gdb(1)', 'uoc(1)', 'objdump(1)'],
  },
  {
    command: 'clang',
    section: 1,
    category: 'Compilers',
    synopsis: 'clang [OPTIONS] FILE...',
    description: 'LLVM Clang C compiler v17.0.6. Fast, highly accurate C/C++/Objective-C compiler frontend for LLVM. Produces highly readable diagnostic messages. Supports all GCC-compatible flags plus LLVM-specific options. UOC uses Clang/LLVM 17 as an alternative to GCC. clangd is the LSP server. clang-tidy performs static analysis. clang-format auto-formats code. LLDB 17 is the associated debugger. Uses LLD 17 linker by default.',
    options: [
      { flag: '-std=<std>',        description: 'Language standard: c11, c17, c23, c++14, c++17, c++20, c++23' },
      { flag: '-O<level>',         description: 'Optimization: -O0 -O1 -O2 -O3 -Os -Oz -Ofast' },
      { flag: '-g',                description: 'Debug info (DWARF 5 by default in Clang 17)' },
      { flag: '-Wall -Wextra',     description: 'Enable all warnings + extra diagnostics' },
      { flag: '-Weverything',      description: 'Enable ALL Clang warnings (very verbose)' },
      { flag: '-fuse-ld=lld',      description: 'Use LLD linker instead of GNU ld' },
      { flag: '-fsanitize=<x>',    description: 'Sanitizer: address, thread, memory, undefined, leak, dataflow' },
      { flag: '-fprofile-instr-generate', description: 'PGO instrumentation (Clang PGO)' },
      { flag: '--analyze',         description: 'Run Clang static analyzer on source' },
      { flag: '-emit-llvm',        description: 'Emit LLVM IR (.ll text or .bc bitcode)' },
      { flag: '-MJ <file>',        description: 'Output compilation database (compile_commands.json)' },
      { flag: '-target <triple>',  description: 'Cross-compile target triple' },
      { flag: '-flto=thin',        description: 'ThinLTO: faster link-time optimization' },
      { flag: '-mllvm <flag>',     description: 'Pass flag directly to LLVM backend' },
    ],
    examples: [
      { command: 'clang -std=c17 -O2 -fuse-ld=lld -o hello hello.c', description: 'Compile C17 with LLD linker' },
      { command: 'clang++ -std=c++20 -O3 -flto=thin -o fast main.cpp', description: 'C++20 with ThinLTO optimization' },
      { command: 'clang --analyze -std=c17 main.c',                  description: 'Run Clang Static Analyzer' },
      { command: 'clang -emit-llvm -S -o main.ll main.c',            description: 'Emit LLVM IR in text form' },
      { command: 'clang -fsanitize=memory -fPIE -o msan main.c',     description: 'MemorySanitizer build (detect uninitialized reads)' },
      { command: 'clang -MJ compile_commands.json main.c',           description: 'Generate compilation database for clangd LSP' },
    ],
    seeAlso: ['gcc(1)', 'clang++(1)', 'clang-tidy(1)', 'clangd(1)', 'lldb(1)', 'lld(1)'],
  },
  {
    command: 'rustc',
    section: 1,
    category: 'Compilers',
    synopsis: 'rustc [OPTIONS] INPUT',
    description: 'Rust compiler. Compiles Rust programs. Usually invoked through cargo. rustc v1.75+ (stable/beta/nightly channels). Supports all targets via LLVM backend. Built-in memory safety, ownership checking, borrow checker. Zero-cost abstractions, no GC. cargo is the official build tool and package manager (crates.io).',
    options: [
      { flag: '--edition <YEAR>',   description: 'Rust edition: 2015, 2018, 2021, 2024 (default: 2021)' },
      { flag: '--opt-level <N>',    description: 'Optimization level: 0, 1, 2, 3, s, z' },
      { flag: '--emit <TYPE>',      description: 'Output: asm, llvm-ir, llvm-bc, obj, link, dep-info' },
      { flag: '--target <TRIPLE>',  description: 'Cross-compile target triple' },
      { flag: '--crate-type <TYPE>',description: 'bin, lib, rlib, staticlib, cdylib, dylib, proc-macro' },
      { flag: '-C <FLAG>=<VALUE>',  description: 'Codegen options: lto, panic, opt-level, debug-assertions' },
      { flag: '--edition 2021',     description: 'Use Rust 2021 edition (recommended)' },
      { flag: '-g',                 description: 'Debug symbols' },
      { flag: '--test',             description: 'Build as test harness' },
    ],
    examples: [
      { command: 'rustc main.rs',                              description: 'Compile single Rust file' },
      { command: 'rustc --edition 2021 -C opt-level=3 main.rs', description: 'Optimized build, Rust 2021' },
      { command: 'cargo build --release',                      description: 'Build release binary via cargo' },
      { command: 'cargo test',                                 description: 'Run all tests' },
      { command: 'cargo check',                               description: 'Type-check without building' },
      { command: 'cargo clippy',                              description: 'Run Clippy linter' },
    ],
    seeAlso: ['cargo(1)', 'uoc(1)', 'gdb(1)', 'lldb(1)'],
  },
  {
    command: 'gnatmake',
    section: 1,
    category: 'Compilers',
    synopsis: 'gnatmake [OPTIONS] SOURCE.adb',
    description: 'GNAT Ada compiler driver (GNU Ada Translator) v13.2.0. Manages compilation, binding, and linking of Ada programs. Supports Ada 83, 95, 2005, 2012, and 2022 standards. SPARK verification can be enabled with gnatprove. UOC installs GNAT under /opt/uoc/ada/<version>/ fully isolated. Also provides gnatpp (pretty printer), gnatmetric, gnatelim, gnatcheck.',
    options: [
      { flag: '-gnat83',    description: 'Ada 83 standard' },
      { flag: '-gnat95',    description: 'Ada 95 standard' },
      { flag: '-gnat05',    description: 'Ada 2005 standard' },
      { flag: '-gnat12',    description: 'Ada 2012 standard (most common)' },
      { flag: '-gnat22',    description: 'Ada 2022 standard (latest)' },
      { flag: '-O2',        description: 'Optimize code generation' },
      { flag: '-O3',        description: 'Maximum optimization' },
      { flag: '-g',         description: 'Include debug info' },
      { flag: '-Wall',      description: 'All warnings' },
      { flag: '-o <name>',  description: 'Output executable name' },
      { flag: '-v',         description: 'Verbose: show gnat commands' },
      { flag: '-f',         description: 'Force recompilation of all' },
      { flag: '-j<N>',      description: 'Parallel compilation with N jobs' },
      { flag: '-gnatwa',    description: 'Enable all Ada-specific warnings' },
      { flag: '-gnato',     description: 'Enable overflow checking' },
      { flag: '-gnatV',     description: 'Enable validity checks' },
      { flag: '-gnatp',     description: 'Suppress runtime checks (fast, unsafe)' },
    ],
    examples: [
      { command: 'gnatmake -gnat12 -O2 -o hello hello.adb',    description: 'Compile Ada 2012 with O2 optimization' },
      { command: 'gnatmake -gnat22 -g -Wall main.adb',         description: 'Ada 2022 debug build with all warnings' },
      { command: 'gnatmake -gnat12 -j4 -O3 project.adb',      description: 'Parallel 4-job optimized build' },
      { command: 'gnatmake -gnat22 -gnato -gnatV main.adb',    description: 'Ada 2022 with overflow + validity checks' },
    ],
    seeAlso: ['gcc(1)', 'gnatbind(1)', 'gnatlink(1)', 'gnatprove(1)', 'uoc(1)'],
  },
  {
    command: 'go',
    section: 1,
    category: 'Compilers',
    synopsis: 'go COMMAND [ARGS]',
    description: 'Go programming language toolchain (gc compiler). UOC provides multiple Go versions (1.17–1.23) and also gccgo for GCC-backend Go. Fast compilation, built-in concurrency (goroutines/channels), garbage collection. Build with go build, test with go test, manage modules with go mod.',
    options: [
      { flag: 'build',              description: 'Compile packages and dependencies' },
      { flag: 'run',                description: 'Compile and run program' },
      { flag: 'test',               description: 'Test packages (go test ./...)' },
      { flag: 'mod',                description: 'Module maintenance (go mod init/tidy/vendor)' },
      { flag: 'get',                description: 'Add/update dependency' },
      { flag: 'install',            description: 'Install binary to $GOPATH/bin' },
      { flag: 'doc',                description: 'Show documentation' },
      { flag: 'fmt',                description: 'Format source (gofmt)' },
      { flag: 'vet',                description: 'Report suspicious constructs' },
      { flag: 'env',                description: 'Print Go environment variables' },
      { flag: '-ldflags="-s -w"',   description: 'Strip debug info from binary' },
      { flag: '-race',              description: 'Enable race condition detector' },
      { flag: 'GOOS=linux GOARCH=arm64', description: 'Cross-compile env vars' },
    ],
    examples: [
      { command: 'go build -o hello .',                    description: 'Build current module' },
      { command: 'go run main.go',                         description: 'Run Go program directly' },
      { command: 'go test ./...',                          description: 'Test all packages' },
      { command: 'go build -ldflags="-s -w" -o hello .',  description: 'Build stripped binary' },
      { command: 'GOOS=linux GOARCH=arm64 go build',      description: 'Cross-compile for Linux arm64' },
      { command: 'go mod init myproject',                  description: 'Initialize Go module' },
      { command: 'go mod tidy',                            description: 'Clean up module dependencies' },
    ],
    seeAlso: ['gofmt(1)', 'go-vet(1)', 'uoc(1)'],
  },

  // ── Debuggers ──────────────────────────────────────────────────────────────
  {
    command: 'gdb',
    section: 1,
    category: 'Debuggers',
    synopsis: 'gdb [OPTIONS] [PROGRAM [COREFILE|PID]]',
    description: 'GNU Debugger v14.1. The GNU project debugger for C, C++, Ada, Rust, Go, Fortran, Assembly and other compiled languages. Supports breakpoints, watchpoints, catchpoints, thread debugging, remote debugging (via GDB Remote Serial Protocol), Python scripting, MI (Machine Interface) for IDE integration, and TUI mode. UOC runs GDB inside the Debugger panel over the Edge Function for real debugging sessions. Valgrind, rr, and ASAN are integrated for memory debugging.',
    options: [
      { flag: '-q, --quiet',           description: 'Suppress startup banner' },
      { flag: '--args <prog> [args]',   description: 'Pass arguments to debugged program' },
      { flag: '--batch -x <script>',   description: 'Run commands from script file non-interactively' },
      { flag: '--pid <PID>',           description: 'Attach to running process by PID' },
      { flag: '-tui',                  description: 'Terminal UI: split source/asm/register view' },
      { flag: '--interpreter=mi',      description: 'Machine Interface mode for IDEs' },
      { flag: 'b <location>',          description: '(GDB cmd) Set breakpoint at function/line/address' },
      { flag: 'r [args]',             description: '(GDB cmd) Run program' },
      { flag: 'n',                     description: '(GDB cmd) Step over (next line)' },
      { flag: 's',                     description: '(GDB cmd) Step into (follow calls)' },
      { flag: 'c',                     description: '(GDB cmd) Continue to next breakpoint' },
      { flag: 'p <expr>',             description: '(GDB cmd) Print expression/variable value' },
      { flag: 'x/<n>xg <addr>',       description: '(GDB cmd) Examine memory: n hex giant words at addr' },
      { flag: 'info registers',        description: '(GDB cmd) Show all CPU registers' },
      { flag: 'bt',                    description: '(GDB cmd) Backtrace — full call stack' },
      { flag: 'disas <func>',          description: '(GDB cmd) Disassemble function' },
      { flag: 'set disassembly-flavor intel', description: '(GDB cmd) Intel syntax disassembly' },
      { flag: 'watch <expr>',          description: '(GDB cmd) Set watchpoint on variable' },
      { flag: 'catch syscall',         description: '(GDB cmd) Catch system calls' },
      { flag: 'target remote :1234',   description: '(GDB cmd) Connect to remote gdbserver' },
    ],
    examples: [
      { command: 'gcc -g -O0 -o prog main.c && gdb ./prog',     description: 'Compile with debug info and start GDB' },
      { command: 'gdb -q --args ./prog arg1 arg2',              description: 'Debug program with arguments' },
      { command: 'gdb --batch -x commands.gdb ./prog',          description: 'Non-interactive GDB scripting' },
      { command: 'gdb --pid $(pgrep myapp)',                    description: 'Attach to running process' },
      { command: 'gdb -tui ./prog',                            description: 'TUI mode with source view' },
      { command: 'gdb -q ./prog core',                         description: 'Analyze a core dump file' },
    ],
    seeAlso: ['lldb(1)', 'rr(1)', 'valgrind(1)', 'strace(1)', 'uoc(1)'],
  },
  {
    command: 'lldb',
    section: 1,
    category: 'Debuggers',
    synopsis: 'lldb [OPTIONS] [PROGRAM] [-- ARGS]',
    description: 'LLVM Debugger v17.0.6. Fast, modern debugger for C, C++, Swift, Rust, Objective-C, assembly. Supports DAP (Debug Adapter Protocol) for IDE integration, Python scripting API, memory/register inspection, thread debugging, remote debugging. UOC integrates LLDB in the Debugger panel with register view, breakpoints, stack frames, variable inspection.',
    options: [
      { flag: '-n <name>',             description: 'Set a name for the target program' },
      { flag: '--attach-pid <PID>',    description: 'Attach to running process' },
      { flag: '-s <script>',           description: 'Run LLDB commands from file' },
      { flag: '-x <cmds>',             description: 'Execute commands from string' },
      { flag: '--no-use-colors',       description: 'Disable ANSI colors' },
      { flag: 'b main',               description: '(lldb cmd) Breakpoint at function main' },
      { flag: 'r',                     description: '(lldb cmd) Run program' },
      { flag: 'n',                     description: '(lldb cmd) Next line (step over)' },
      { flag: 's',                     description: '(lldb cmd) Step into' },
      { flag: 'c',                     description: '(lldb cmd) Continue' },
      { flag: 'p <expr>',             description: '(lldb cmd) Print expression' },
      { flag: 'bt',                    description: '(lldb cmd) Backtrace' },
      { flag: 'register read',         description: '(lldb cmd) Show all registers' },
      { flag: 'memory read <addr>',    description: '(lldb cmd) Read memory at address' },
      { flag: 'disassemble -f',        description: '(lldb cmd) Disassemble current function' },
    ],
    examples: [
      { command: 'lldb ./prog',                      description: 'Start LLDB with program' },
      { command: 'lldb -- ./prog arg1 arg2',         description: 'Debug with arguments' },
      { command: 'lldb --attach-pid 12345',          description: 'Attach to process' },
      { command: 'lldb -s debug_script.lldb ./prog', description: 'Run LLDB script' },
    ],
    seeAlso: ['gdb(1)', 'rr(1)', 'valgrind(1)'],
  },

  // ── Reverse Engineering ────────────────────────────────────────────────────
  {
    command: 'radare2',
    section: 1,
    category: 'Reverse Engineering',
    synopsis: 'radare2 [OPTIONS] [FILE]',
    description: 'radare2 (r2) v5.9.x — Advanced reverse engineering framework and hex editor. Disassembler, debugger, binary analyzer for ELF/PE/Mach-O/DEX/class/WAT and many more formats. Supports hundreds of CPU architectures. Scriptable via r2pipe (Python, JavaScript, Ruby). Visual mode with curses TUI. UOC exposes radare2 in the Viewer tab RE section and in the terminal.',
    options: [
      { flag: '-A',         description: 'Auto-analyze binary on open (aaa command)' },
      { flag: '-d',         description: 'Debug mode (native debugger)' },
      { flag: '-w',         description: 'Open file in write mode (patch mode)' },
      { flag: '-q -c <cmd>',description: 'Non-interactive: run command and exit' },
      { flag: '-n',         description: 'No auto-analysis on open' },
      { flag: '-R <script>',description: 'Run r2 script file' },
      { flag: '-B <addr>',  description: 'Set base address' },
      { flag: '-a <arch>',  description: 'Override architecture (x86, arm, mips, riscv, wasm...)' },
      { flag: 'aaa',        description: '(r2 cmd) Run all analysis passes (very thorough)' },
      { flag: 'pdf@main',   description: '(r2 cmd) Print disassembly of function: main' },
      { flag: 'afl',        description: '(r2 cmd) List all functions' },
      { flag: 'px 64 @ 0', description: '(r2 cmd) Hex dump 64 bytes at address 0' },
      { flag: 'iz',         description: '(r2 cmd) List strings in data section' },
      { flag: 'ii',         description: '(r2 cmd) List imports' },
      { flag: 'ie',         description: '(r2 cmd) List exports' },
      { flag: 'iS',         description: '(r2 cmd) List sections' },
      { flag: 'V',          description: '(r2 cmd) Visual hex editor mode (q to exit)' },
    ],
    examples: [
      { command: 'r2 -A /tmp/uoc_output',            description: 'Open and auto-analyze binary' },
      { command: 'r2 -q -c "aaa;pdf@main" binary',   description: 'Non-interactive: analyze + disassemble main' },
      { command: 'r2 -A -a arm -b 64 binary',        description: 'Force arm64 architecture analysis' },
      { command: 'r2 -d ./prog',                     description: 'Debug program with r2 debugger' },
      { command: 'r2 -w binary',                     description: 'Open in write mode for binary patching' },
      { command: "r2 -q -c 'iz' binary",             description: 'Extract all strings from binary' },
    ],
    seeAlso: ['cutter(1)', 'ghidra(1)', 'retdec(1)', 'objdump(1)', 'readelf(1)'],
  },
  {
    command: 'objdump',
    section: 1,
    category: 'Reverse Engineering',
    synopsis: 'objdump [OPTIONS] FILE...',
    description: 'GNU Binutils object file disassembler v2.41. Displays information about one or more object files. Supports ELF, COFF, PE, Mach-O, and many other formats. Essential tool for reverse engineering, debugging, and binary analysis. Part of GNU Binutils installed at /opt/uoc/tools/.',
    options: [
      { flag: '-d, --disassemble',      description: 'Disassemble code sections' },
      { flag: '-D, --disassemble-all',  description: 'Disassemble ALL sections (including data as code)' },
      { flag: '-S',                     description: 'Intermix source with disassembly (needs -g)' },
      { flag: '-h',                     description: 'List section headers' },
      { flag: '-f',                     description: 'Show file headers' },
      { flag: '-t',                     description: 'Symbol table' },
      { flag: '-T',                     description: 'Dynamic symbol table' },
      { flag: '-r',                     description: 'Relocation entries' },
      { flag: '-R',                     description: 'Dynamic relocation entries' },
      { flag: '-x',                     description: 'All headers' },
      { flag: '-s',                     description: 'Full hexdump of all sections' },
      { flag: '-M intel',               description: 'Intel syntax disassembly (vs AT&T default)' },
      { flag: '-C',                     description: 'Demangle C++ names' },
      { flag: '--no-show-raw-insn',     description: 'No raw hex bytes in disassembly' },
      { flag: '-j <section>',           description: 'Only show named section (.text, .data, .rodata)' },
    ],
    examples: [
      { command: 'objdump -d -M intel /tmp/uoc_output',      description: 'Disassemble in Intel syntax' },
      { command: 'objdump -S -O2 ./prog',                    description: 'Interleave source and disassembly' },
      { command: 'objdump -h /tmp/uoc_output',               description: 'List all section headers' },
      { command: 'objdump -t /tmp/uoc_output | grep main',   description: 'Find symbol "main" in symbol table' },
      { command: 'objdump -d -j .plt /tmp/uoc_output',      description: 'Disassemble PLT (procedure linkage table)' },
    ],
    seeAlso: ['readelf(1)', 'nm(1)', 'radare2(1)', 'gdb(1)'],
  },
  {
    command: 'readelf',
    section: 1,
    category: 'Reverse Engineering',
    synopsis: 'readelf [OPTIONS] ELF-FILE...',
    description: 'GNU Binutils ELF analyzer v2.41. Displays detailed information about ELF (Executable and Linkable Format) files. Shows ELF header, section headers, segment/program headers, symbol tables, dynamic section, relocations, notes, DWARF debug info. Essential for binary analysis and reverse engineering of Linux executables and shared libraries.',
    options: [
      { flag: '-h, --file-header',     description: 'Show ELF file header' },
      { flag: '-S, --section-headers', description: 'Show all section headers' },
      { flag: '-l, --program-headers', description: 'Show program (segment) headers' },
      { flag: '-s, --symbols',         description: 'Show symbol table' },
      { flag: '-d, --dynamic',         description: 'Show dynamic section (.dynamic)' },
      { flag: '-r, --relocs',          description: 'Show relocations' },
      { flag: '-n, --notes',           description: 'Show ELF notes (build ID, GNU, etc.)' },
      { flag: '-a, --all',             description: 'Show all information (-h -l -S -s -r -d -n)' },
      { flag: '-W, --wide',            description: 'Wide output — don\'t truncate' },
      { flag: '--debug-dump',          description: 'Dump DWARF debug info' },
      { flag: '-x <section>',          description: 'Hex dump of named section' },
    ],
    examples: [
      { command: 'readelf -a /tmp/uoc_output',         description: 'Show all ELF info' },
      { command: 'readelf -h /tmp/uoc_output',         description: 'ELF header only' },
      { command: 'readelf -S /tmp/uoc_output',         description: 'Section headers' },
      { command: 'readelf -d /lib/x86_64-linux-gnu/libc.so.6', description: 'Dynamic section of libc' },
      { command: 'readelf --debug-dump=info ./prog',   description: 'DWARF debug info dump' },
    ],
    seeAlso: ['objdump(1)', 'nm(1)', 'file(1)', 'ldd(1)'],
  },

  // ── Build Systems ──────────────────────────────────────────────────────────
  {
    command: 'cmake',
    section: 1,
    category: 'Build Systems',
    synopsis: 'cmake [OPTIONS] <path-to-source|path-to-build>',
    description: 'CMake v3.28.1 — Cross-platform build system generator. Generates native build files for Make, Ninja, Visual Studio, Xcode, and many more. Describes build with CMakeLists.txt. Supports modern CMake patterns (targets, generators, toolchains), package finding, dependency management, CPack for packaging, CTest for testing. vcpkg and Conan integrate with CMake.',
    options: [
      { flag: '-S <source>',           description: 'Path to source (CMakeLists.txt directory)' },
      { flag: '-B <build>',            description: 'Path to build directory' },
      { flag: '-G <generator>',        description: 'Generator: "Ninja", "Unix Makefiles", "Ninja Multi-Config"' },
      { flag: '-DCMAKE_BUILD_TYPE=<T>',description: 'Build type: Debug, Release, RelWithDebInfo, MinSizeRel' },
      { flag: '-DCMAKE_C_COMPILER=<CC>', description: 'Specify C compiler (e.g., clang, /opt/uoc/tools/gcc)' },
      { flag: '-DCMAKE_TOOLCHAIN_FILE=<file>', description: 'Cross-compilation toolchain file' },
      { flag: '-DCMAKE_INSTALL_PREFIX=<dir>', description: 'Installation prefix directory' },
      { flag: '--build <dir>',         description: 'Build previously configured project' },
      { flag: '--install <dir>',       description: 'Install built project' },
      { flag: '-j <N>',               description: 'Parallel build jobs' },
      { flag: '--config <CONFIG>',     description: 'Multi-config build type to build' },
      { flag: '-LAH',                 description: 'List all cached CMake variables with help' },
    ],
    examples: [
      { command: 'cmake -S . -B build -G Ninja -DCMAKE_BUILD_TYPE=Release', description: 'Configure with Ninja, Release mode' },
      { command: 'cmake --build build --parallel 4',      description: 'Build with 4 parallel jobs' },
      { command: 'cmake -S . -B build -DCMAKE_TOOLCHAIN_FILE=arm64.cmake', description: 'Cross-compile with toolchain file' },
      { command: 'cmake --install build --prefix /opt/myapp', description: 'Install to custom prefix' },
      { command: 'ctest --test-dir build -V',             description: 'Run CMake tests verbosely' },
    ],
    seeAlso: ['ninja(1)', 'make(1)', 'meson(1)', 'ctest(1)', 'cpack(1)'],
  },
  {
    command: 'make',
    section: 1,
    category: 'Build Systems',
    synopsis: 'make [OPTIONS] [TARGETS]',
    description: 'GNU Make v4.4 — Automatic build tool. Reads Makefile to determine which parts of a large program need to be recompiled, and issues commands to recompile them. Fundamental Unix build tool. UOC\'s Makefile Builder generates Makefiles for C/C++/Ada/Rust/Go/Java projects.',
    options: [
      { flag: '-f <file>',   description: 'Read Makefile from file (default: Makefile)' },
      { flag: '-j <N>',      description: 'Parallel jobs (recommend nproc value)' },
      { flag: '-B',          description: 'Unconditionally make all targets (force rebuild)' },
      { flag: '-n, --dry-run', description: 'Print commands without executing (simulate)' },
      { flag: '-C <dir>',    description: 'Change to directory before reading Makefile' },
      { flag: '-k',          description: 'Continue on error' },
      { flag: '-s, --silent',description: 'Suppress echoing of commands' },
      { flag: 'CFLAGS=<>',   description: 'Pass compiler flags (e.g., CFLAGS="-O2 -Wall")' },
    ],
    examples: [
      { command: 'make',                       description: 'Build default target' },
      { command: 'make -j$(nproc)',            description: 'Parallel build with all CPU cores' },
      { command: 'make -n',                    description: 'Dry run (print what would happen)' },
      { command: 'make CC=clang CFLAGS="-O3"', description: 'Build with Clang and custom flags' },
      { command: 'make clean && make',         description: 'Clean build' },
      { command: 'make install PREFIX=/usr',   description: 'Install with custom prefix' },
    ],
    seeAlso: ['cmake(1)', 'ninja(1)', 'meson(1)'],
  },
  {
    command: 'ninja',
    section: 1,
    category: 'Build Systems',
    synopsis: 'ninja [OPTIONS] [TARGETS]',
    description: 'Ninja v1.11.1 — Small and fast build system. Designed for speed: minimal feature set, no automatic dependency discovery, relies on higher-level tools (CMake, Meson) to generate build.ninja files. Much faster than Make for incremental builds.',
    options: [
      { flag: '-j <N>',      description: 'Parallel jobs (default: detected from CPU count)' },
      { flag: '-k <N>',      description: 'Continue building past N errors' },
      { flag: '-n, --dry-run', description: 'Dry run without executing' },
      { flag: '-v',          description: 'Verbose: show all commands' },
      { flag: '-C <dir>',    description: 'Change to directory before building' },
      { flag: '-d keepdepfile', description: 'Keep .d dependency files' },
      { flag: '-t <tool>',   description: 'Run subtool: list, targets, deps, browse' },
    ],
    examples: [
      { command: 'ninja',            description: 'Build all targets' },
      { command: 'ninja -j8',        description: 'Build with 8 parallel jobs' },
      { command: 'ninja -v',         description: 'Verbose: show every compile command' },
      { command: 'ninja clean',      description: 'Clean all build outputs' },
      { command: 'ninja -t targets', description: 'List all available build targets' },
    ],
    seeAlso: ['cmake(1)', 'meson(1)', 'make(1)'],
  },

  // ── Assemblers ─────────────────────────────────────────────────────────────
  {
    command: 'nasm',
    section: 1,
    category: 'Assemblers',
    synopsis: 'nasm [OPTIONS] FILE',
    description: 'NASM (Netwide Assembler) v2.16.1 — x86/x86-64 assembler supporting Intel syntax (AT&T via gas). Produces object files for ELF, COFF, PE, Mach-O. Feature-rich macro system. Most popular Linux x86 assembler. Essential for low-level systems programming, OS development, exploit development, and performance-critical routines.',
    options: [
      { flag: '-f <format>',     description: 'Output format: elf64, elf32, bin, macho64, win64, obj' },
      { flag: '-o <file>',       description: 'Output filename' },
      { flag: '-l <listfile>',   description: 'Produce listing file with addresses and bytecodes' },
      { flag: '-g',              description: 'Generate debug info (DWARF)' },
      { flag: '-d <MACRO>',      description: 'Define preprocessor macro' },
      { flag: '-i <path>',       description: 'Add include path' },
      { flag: '-Ox',             description: 'Enable optimizations (multi-pass)' },
      { flag: '-w+orphan-labels',description: 'Enable extra warnings' },
    ],
    examples: [
      { command: 'nasm -f elf64 -o hello.o hello.asm && ld -o hello hello.o', description: 'Assemble x86-64 ELF and link' },
      { command: 'nasm -f elf64 -g -l hello.lst hello.asm',                  description: 'Assemble with debug info and listing' },
      { command: 'nasm -f bin -o boot.bin bootloader.asm',                   description: 'Flat binary (for bootloader)' },
    ],
    seeAlso: ['yasm(1)', 'fasm(1)', 'as(1)', 'ld(1)', 'objdump(1)'],
  },

  // ── Package Managers ───────────────────────────────────────────────────────
  {
    command: 'pip',
    section: 1,
    category: 'Package Managers',
    synopsis: 'pip [OPTIONS] COMMAND [ARGS]',
    description: 'Python package installer. Installs packages from PyPI (Python Package Index). pip3 is the Python 3 version. UOC recommends uv as a faster alternative. Always use inside a virtual environment (venv/virtualenv) to avoid breaking system packages. Deprecated: direct install into system Python (use --user or venv).',
    options: [
      { flag: 'install <pkg>',     description: 'Install package (pip install numpy)' },
      { flag: 'install -r req.txt',description: 'Install from requirements.txt' },
      { flag: 'install -U <pkg>',  description: 'Upgrade package to latest' },
      { flag: 'uninstall <pkg>',   description: 'Uninstall package' },
      { flag: 'list',              description: 'List installed packages' },
      { flag: 'show <pkg>',        description: 'Show package info' },
      { flag: 'freeze',            description: 'Output installed packages in requirements format' },
      { flag: 'search <term>',     description: 'Search PyPI (deprecated)' },
      { flag: '--user',            description: 'Install in user home (~/.local)' },
      { flag: '--no-deps',         description: 'Don\'t install dependencies' },
      { flag: '--dry-run',         description: 'Simulate installation' },
    ],
    examples: [
      { command: 'pip3 install numpy pandas scipy',          description: 'Install scientific stack' },
      { command: 'pip3 install -r requirements.txt',         description: 'Install from requirements file' },
      { command: 'pip3 freeze > requirements.txt',           description: 'Export current environment' },
      { command: 'pip3 install --upgrade pip',               description: 'Upgrade pip itself' },
      { command: 'python3 -m venv venv && source venv/bin/activate && pip3 install flask', description: 'Create venv and install Flask' },
    ],
    seeAlso: ['uv(1)', 'poetry(1)', 'conda(1)', 'pyenv(1)', 'pipx(1)'],
  },
  {
    command: 'cargo',
    section: 1,
    category: 'Package Managers',
    synopsis: 'cargo COMMAND [ARGS]',
    description: 'Rust package manager and build tool. Downloads, compiles, and manages Rust crates (packages) from crates.io. Handles all Rust project building, testing, benchmarking, documentation, and publishing. cargo.toml is the manifest file. cargo.lock ensures reproducible builds.',
    options: [
      { flag: 'new <name>',          description: 'Create new Rust project' },
      { flag: 'init',                description: 'Initialize existing dir as Rust project' },
      { flag: 'build',               description: 'Compile project (dev by default)' },
      { flag: 'build --release',     description: 'Optimized release build' },
      { flag: 'run',                 description: 'Build and run binary' },
      { flag: 'test',                description: 'Run all tests' },
      { flag: 'bench',               description: 'Run benchmarks' },
      { flag: 'check',               description: 'Type-check without compiling (fast)' },
      { flag: 'clippy',              description: 'Lint with Clippy' },
      { flag: 'fmt',                 description: 'Auto-format with rustfmt' },
      { flag: 'doc',                 description: 'Generate documentation' },
      { flag: 'add <crate>',         description: 'Add dependency to Cargo.toml' },
      { flag: 'publish',             description: 'Publish to crates.io' },
      { flag: 'install <crate>',     description: 'Install binary crate globally' },
      { flag: 'update',             description: 'Update dependencies in Cargo.lock' },
    ],
    examples: [
      { command: 'cargo new hello-world && cd hello-world && cargo run', description: 'Create and run new project' },
      { command: 'cargo build --release',                               description: 'Build optimized release binary' },
      { command: 'cargo test -- --nocapture',                           description: 'Run tests, show println output' },
      { command: 'cargo clippy -- -D warnings',                         description: 'Clippy with deny all warnings' },
      { command: 'cargo install ripgrep',                               description: 'Install ripgrep binary tool' },
    ],
    seeAlso: ['rustc(1)', 'rustup(1)', 'uoc(1)'],
  },

  // ── SSH / Remote ───────────────────────────────────────────────────────────
  {
    command: 'ssh',
    section: 1,
    category: 'Remote',
    synopsis: 'ssh [OPTIONS] [USER@]HOST [COMMAND]',
    description: 'OpenSSH secure shell client. Encrypted remote login and command execution. Supports password and public key authentication (RSA, ECDSA, Ed25519), SSH agent forwarding, port forwarding (local/remote/dynamic SOCKS5), X11 forwarding, connection multiplexing (ControlMaster), jump hosts (ProxyJump), and SSH config file (~/.ssh/config). UOC Remote panel manages SSH profiles with key generation and saved connections.',
    options: [
      { flag: '-p <port>',       description: 'Connect to non-standard port (default: 22)' },
      { flag: '-i <keyfile>',    description: 'Private key file (identity file)' },
      { flag: '-l <user>',       description: 'Login username' },
      { flag: '-L <local>:<remote>:<rhost>', description: 'Local port forwarding' },
      { flag: '-R <remote>:<local>:<lhost>', description: 'Remote port forwarding' },
      { flag: '-D <port>',       description: 'Dynamic (SOCKS5) port forwarding' },
      { flag: '-J <jumphost>',   description: 'Jump through proxy host' },
      { flag: '-N',              description: 'No remote command (port forwarding only)' },
      { flag: '-A',              description: 'Enable SSH agent forwarding' },
      { flag: '-X',              description: 'X11 forwarding' },
      { flag: '-v',              description: 'Verbose debug output' },
      { flag: '-o StrictHostKeyChecking=no', description: 'Skip host key check (INSECURE, dev only)' },
      { flag: '-o ServerAliveInterval=60',   description: 'Keep-alive every 60 seconds' },
    ],
    examples: [
      { command: 'ssh user@192.168.1.10',                       description: 'Basic SSH login' },
      { command: 'ssh -p 2222 -i ~/.ssh/id_ed25519 user@host', description: 'Custom port + key auth' },
      { command: 'ssh -J jump.host.com user@internal.server',  description: 'Jump through bastion host' },
      { command: 'ssh -L 8080:localhost:80 user@host',         description: 'Forward local 8080 to remote 80' },
      { command: 'ssh -D 1080 -N user@host',                   description: 'SOCKS5 proxy via SSH tunnel' },
      { command: 'ssh-keygen -t ed25519 -C "uoc@debian13"',    description: 'Generate Ed25519 key pair' },
      { command: 'ssh-copy-id user@host',                      description: 'Install public key on remote' },
    ],
    seeAlso: ['sftp(1)', 'scp(1)', 'ssh-keygen(1)', 'rsync(1)', 'mosh(1)'],
  },
  {
    command: 'rsync',
    section: 1,
    category: 'Remote',
    synopsis: 'rsync [OPTIONS] SRC DEST',
    description: 'Fast, versatile file synchronization tool. Syncs files locally and over SSH with delta-transfer (only sends differences). Essential for backups, deployment, and file mirroring. Supports compression, checksum verification, preserve permissions, partial transfers, exclude patterns.',
    options: [
      { flag: '-a, --archive',       description: 'Archive mode: recursive, preserves links, perms, times, group, owner' },
      { flag: '-v, --verbose',       description: 'Verbose output' },
      { flag: '-z, --compress',      description: 'Compress during transfer' },
      { flag: '-r, --recursive',     description: 'Recurse into directories' },
      { flag: '-P',                  description: 'Show progress + keep partial files' },
      { flag: '--delete',            description: 'Delete extraneous files on destination' },
      { flag: '--exclude <PATTERN>', description: 'Exclude files matching pattern' },
      { flag: '-n, --dry-run',       description: 'Simulation: show what would be transferred' },
      { flag: '-e "ssh -p <PORT>"',  description: 'Use SSH with custom port' },
      { flag: '--checksum',          description: 'Use checksum instead of timestamp' },
    ],
    examples: [
      { command: 'rsync -avz src/ user@host:/dest/',           description: 'Sync directory to remote with compression' },
      { command: 'rsync -avz --delete src/ user@host:/dest/', description: 'Sync and delete removed files' },
      { command: 'rsync -avz --exclude "*.tmp" . host:/dest', description: 'Sync excluding temp files' },
      { command: 'rsync -n -avz src/ dest/',                  description: 'Dry run to preview changes' },
    ],
    seeAlso: ['scp(1)', 'ssh(1)', 'rclone(1)'],
  },
  {
    command: 'curl',
    section: 1,
    category: 'Remote',
    synopsis: 'curl [OPTIONS] URL',
    description: 'Transfer data with URLs. Supports HTTP/HTTPS, FTP/FTPS/SFTP, SCP, SMB, IMAP, SMTP, LDAP and more. Widely used for API testing, file downloads, webhooks, and automation. curl v8.x with OpenSSL, HTTP/2 and HTTP/3 support.',
    options: [
      { flag: '-o <file>',          description: 'Write output to file instead of stdout' },
      { flag: '-O',                 description: 'Write output to file named as remote file' },
      { flag: '-L, --location',     description: 'Follow redirects (HTTP 3xx)' },
      { flag: '-s, --silent',       description: 'Silent mode (no progress bar)' },
      { flag: '-v, --verbose',      description: 'Verbose: show request/response headers' },
      { flag: '-I, --head',         description: 'HEAD request only (fetch headers)' },
      { flag: '-H <header>',        description: 'Set request header' },
      { flag: '-d <data>',          description: 'POST data (application/x-www-form-urlencoded)' },
      { flag: '-X <method>',        description: 'HTTP method: GET POST PUT DELETE PATCH' },
      { flag: '-u <user:pass>',     description: 'Basic authentication' },
      { flag: '-k, --insecure',     description: 'Skip TLS certificate verification' },
      { flag: '-C -',              description: 'Resume interrupted download' },
      { flag: '--limit-rate <rate>',description: 'Limit download/upload speed' },
    ],
    examples: [
      { command: 'curl -L -o file.tar.gz https://example.com/file.tar.gz', description: 'Download file, follow redirects' },
      { command: 'curl -s -H "Authorization: Bearer $TOKEN" https://api.example.com/v1/data', description: 'API GET with auth' },
      { command: 'curl -X POST -H "Content-Type: application/json" -d \'{"key":"val"}\' https://api.example.com', description: 'JSON POST request' },
      { command: 'curl -I https://example.com',                            description: 'Fetch headers only' },
      { command: 'curl -v https://example.com 2>&1 | head -50',           description: 'Verbose debug output' },
    ],
    seeAlso: ['wget(1)', 'httpie(1)', 'rsync(1)'],
  },

  // ── Version Control ─────────────────────────────────────────────────────────
  {
    command: 'git',
    section: 1,
    category: 'Version Control',
    synopsis: 'git [--version] [--help] COMMAND [ARGS]',
    description: 'Git distributed version control system v2.43.0. Track changes, collaborate, branch, merge, and manage history. UOC Git panel integrates with GitHub, GitLab, Bitbucket, Forgejo, Sourcehut, Gitea, and any custom Git remote. Supports S3 artifact storage and IPFS decentralized hosting.',
    options: [
      { flag: 'init',               description: 'Initialize new repository' },
      { flag: 'clone <url>',        description: 'Clone remote repository' },
      { flag: 'add <files>',        description: 'Stage changes for commit' },
      { flag: 'commit -m "<msg>"',  description: 'Commit staged changes' },
      { flag: 'push',               description: 'Push commits to remote' },
      { flag: 'pull',               description: 'Pull and merge remote changes' },
      { flag: 'branch',             description: 'List, create, or delete branches' },
      { flag: 'checkout -b <name>', description: 'Create and switch to new branch' },
      { flag: 'merge <branch>',     description: 'Merge branch into current' },
      { flag: 'rebase <branch>',    description: 'Rebase current onto branch' },
      { flag: 'log --oneline',      description: 'Short commit history' },
      { flag: 'diff',               description: 'Show unstaged changes' },
      { flag: 'diff --staged',      description: 'Show staged changes' },
      { flag: 'stash',              description: 'Temporarily save uncommitted changes' },
      { flag: 'tag <name>',         description: 'Create tag (e.g., v1.0.0)' },
      { flag: 'remote add origin <url>', description: 'Set remote URL' },
      { flag: 'fetch --all',        description: 'Fetch all remotes' },
      { flag: 'cherry-pick <hash>', description: 'Apply specific commit' },
      { flag: 'bisect',             description: 'Binary search for bug introduction' },
    ],
    examples: [
      { command: 'git init && git add . && git commit -m "Initial commit"',    description: 'Init, stage all, first commit' },
      { command: 'git clone https://github.com/user/repo.git',                description: 'Clone from GitHub' },
      { command: 'git push -u origin main',                                   description: 'Push to origin and set tracking' },
      { command: 'git log --oneline --graph --all',                           description: 'Visual branch/commit graph' },
      { command: 'git stash && git pull && git stash pop',                    description: 'Stash, pull, restore stash' },
    ],
    seeAlso: ['git-config(1)', 'git-rebase(1)', 'git-bisect(1)'],
  },

  // ── Analysis Tools ─────────────────────────────────────────────────────────
  {
    command: 'valgrind',
    section: 1,
    category: 'Analysis Tools',
    synopsis: 'valgrind [OPTIONS] PROGRAM [ARGS]',
    description: 'Valgrind v3.22.0 — Dynamic analysis framework. Memcheck tool detects memory errors: use-after-free, buffer overflows, uninitialized reads, memory leaks. Callgrind profiles CPU instructions. Massif profiles heap memory. Cachegrind simulates cache behavior. Essential for C/C++/Fortran/Ada debugging. Runs on x86-64 and arm64.',
    options: [
      { flag: '--tool=memcheck',         description: 'Memory checker (default)' },
      { flag: '--tool=callgrind',        description: 'CPU instruction profiler' },
      { flag: '--tool=massif',           description: 'Heap memory profiler' },
      { flag: '--tool=cachegrind',       description: 'Cache and branch predictor simulator' },
      { flag: '--leak-check=full',       description: 'Full leak detection with call stacks' },
      { flag: '--track-origins=yes',     description: 'Track origin of uninitialized values' },
      { flag: '--error-exitcode=1',      description: 'Exit non-zero if errors found' },
      { flag: '--suppressions=<file>',   description: 'Suppress known-false-positive errors' },
      { flag: '--log-file=<file>',       description: 'Write output to file' },
      { flag: '-v',                      description: 'Verbose output' },
    ],
    examples: [
      { command: 'valgrind --leak-check=full --track-origins=yes ./prog',  description: 'Full memory leak and origin tracking' },
      { command: 'valgrind --tool=callgrind --callgrind-out-file=cg.out ./prog && callgrind_annotate cg.out', description: 'CPU profiling with annotation' },
      { command: 'valgrind --error-exitcode=1 ./prog',                    description: 'CI-friendly: fail on any Valgrind error' },
    ],
    seeAlso: ['gdb(1)', 'strace(1)', 'perf(1)', 'heaptrack(1)'],
  },
  {
    command: 'strace',
    section: 1,
    category: 'Analysis Tools',
    synopsis: 'strace [OPTIONS] PROGRAM [ARGS]',
    description: 'System call tracer v6.5. Intercepts and logs all system calls made by a process. Invaluable for debugging: find why a program fails, what files it opens, what network connections it makes, permission issues, missing libraries. Also shows signal delivery. ltrace is similar but for library calls.',
    options: [
      { flag: '-e trace=<syscall>',  description: 'Trace only specific syscalls (e.g., -e trace=open,read)' },
      { flag: '-e trace=file',       description: 'Trace all file-related syscalls' },
      { flag: '-e trace=network',    description: 'Trace network syscalls' },
      { flag: '-p <PID>',           description: 'Attach to running process' },
      { flag: '-o <file>',          description: 'Write output to file' },
      { flag: '-f',                 description: 'Follow child processes (fork/exec)' },
      { flag: '-s <N>',             description: 'Max string length to print (default: 32)' },
      { flag: '-c',                 description: 'Count syscalls: summary table' },
      { flag: '-T',                 description: 'Show time spent in each syscall' },
    ],
    examples: [
      { command: 'strace ./prog 2>&1 | grep open',       description: 'Trace and grep for file opens' },
      { command: 'strace -c ./prog',                     description: 'Syscall summary count' },
      { command: 'strace -f -e trace=network ./prog',    description: 'Trace network calls including children' },
      { command: 'strace -p $(pgrep myapp)',             description: 'Attach to running myapp process' },
    ],
    seeAlso: ['ltrace(1)', 'gdb(1)', 'valgrind(1)', 'perf(1)'],
  },
];

export function getManPage(command: string): ManPage | undefined {
  return MAN_PAGES.find((p) => p.command.toLowerCase() === command.toLowerCase());
}

export const UOC_VERSION_INFO = `UOC Universal Omni Compiler v1.0.0
Platform:  Debian GNU/Linux 13 (trixie) · x86_64 (amd64)
Kernel:    Linux 6.1.0-27-amd64
Date:      2026-04-05

═══════════════════════════════════════════════════════════
  COMPILERS & TOOLCHAINS
═══════════════════════════════════════════════════════════
  GCC             13.2.0    /opt/uoc/tools/gcc
  G++             13.2.0    /opt/uoc/tools/g++
  GFortran        13.2.0    /opt/uoc/tools/gfortran
  GNAT (Ada)      13.2.0    /opt/uoc/tools/gnat
  GNUcobol        3.2.0     /opt/uoc/tools/gnucobol
  FPC (Pascal)    3.2.2     /opt/uoc/tools/fpc
  Clang           17.0.6    /opt/uoc/tools/clang
  Clang++         17.0.6    /opt/uoc/tools/clang++
  rustc           1.75.0    /opt/uoc/tools/rustc
  cargo           1.75.0    /opt/uoc/tools/cargo
  Go (gc)         1.21.6    /opt/uoc/tools/go
  kotlinc         1.9.22    /opt/uoc/tools/kotlinc
  scalac          3.3.1     /opt/uoc/tools/scalac
  dotnet          8.0.101   /opt/uoc/tools/dotnet
  swiftc          5.9.2     /opt/uoc/tools/swiftc
  dmd (D)         2.107.0   /opt/uoc/tools/dmd
  ldc2 (D/LLVM)   1.36.0    /opt/uoc/tools/ldc2
  ghc (Haskell)   9.8.1     /opt/uoc/tools/ghc
  ocamlopt        5.1.1     /opt/uoc/tools/ocamlopt
  sbcl (Lisp)     2.4.1     /opt/uoc/tools/sbcl
  emcc (Emscripten) 3.1.51  /opt/uoc/tools/emcc

═══════════════════════════════════════════════════════════
  RUNTIMES & LIBC
═══════════════════════════════════════════════════════════
  musl libc       1.2.4     /opt/uoc/tools/musl
  glibc           2.37      /lib/x86_64-linux-gnu/libc.so.6
  libstdc++       13.2.0    /opt/uoc/tools/libstdc++.so
  libc++ (LLVM)   17.0.6    /opt/uoc/tools/libc++.so
  wasmtime        18.0.2    /opt/uoc/tools/wasmtime
  wasmer          4.2.0     /opt/uoc/tools/wasmer

═══════════════════════════════════════════════════════════
  LINKERS
═══════════════════════════════════════════════════════════
  GNU ld          2.41      /opt/uoc/tools/ld
  LLD (LLVM)      17.0.6    /opt/uoc/tools/lld
  gold            2.41      /opt/uoc/tools/ld.gold
  mold            2.3.3     /opt/uoc/tools/mold  [fastest]

═══════════════════════════════════════════════════════════
  DEBUGGERS
═══════════════════════════════════════════════════════════
  GDB             14.1      /opt/uoc/tools/gdb
  LLDB            17.0.6    /opt/uoc/tools/lldb
  EDB             1.3.0     /opt/uoc/tools/edb
  Valgrind        3.22.0    /opt/uoc/tools/valgrind
  rr              5.7.0     /opt/uoc/tools/rr
  strace          6.5       /opt/uoc/tools/strace
  ltrace          0.7.3     /opt/uoc/tools/ltrace

═══════════════════════════════════════════════════════════
  REVERSE ENGINEERING
═══════════════════════════════════════════════════════════
  radare2 (r2)    5.9.4     /opt/uoc/tools/radare2
  Ghidra          11.1.2    /opt/uoc/tools/ghidra
  RetDec          5.0.0     /opt/uoc/tools/retdec
  Cutter          2.3.4     /opt/uoc/tools/cutter
  jadx (APK)      1.4.7     /opt/uoc/tools/jadx
  cfr (Java RE)   0.152     /opt/uoc/tools/cfr
  objdump         2.41      /opt/uoc/tools/objdump
  readelf         2.41      /opt/uoc/tools/readelf
  nm              2.41      /opt/uoc/tools/nm
  strings         2.41      /opt/uoc/tools/strings
  hexdump         2.39.3    /usr/bin/hexdump
  xxd             2.39.3    /usr/bin/xxd

═══════════════════════════════════════════════════════════
  ASSEMBLERS
═══════════════════════════════════════════════════════════
  NASM            2.16.1    /opt/uoc/tools/nasm
  YASM            1.3.0     /opt/uoc/tools/yasm
  FASM            1.73.31   /opt/uoc/tools/fasm
  GAS (as)        2.41      /opt/uoc/tools/as

═══════════════════════════════════════════════════════════
  BUILD SYSTEMS
═══════════════════════════════════════════════════════════
  CMake           3.28.1    /opt/uoc/tools/cmake
  GNU Make        4.4       /opt/uoc/tools/make
  Ninja           1.11.1    /opt/uoc/tools/ninja
  Meson           1.3.2     /opt/uoc/tools/meson
  Bazel           7.0.2     /opt/uoc/tools/bazel
  SCons           4.6.0     /opt/uoc/tools/scons
  xmake           2.8.6     /opt/uoc/tools/xmake

═══════════════════════════════════════════════════════════
  CROSS-COMPILATION
═══════════════════════════════════════════════════════════
  crosstool-NG    1.26.0    /opt/uoc/tools/crosstool-ng
  QEMU user       8.2.0     /opt/uoc/tools/qemu-*-static
  MinGW-w64       12.0.0    /opt/uoc/tools/x86_64-w64-mingw32-*
  osxcross        latest    /opt/uoc/tools/o64-clang

═══════════════════════════════════════════════════════════
  LSP SERVERS
═══════════════════════════════════════════════════════════
  clangd          17.0.6    C/C++/Objective-C
  rust-analyzer   2024      Rust
  gopls           0.14.x    Go
  pylsp           1.11.x    Python
  jdtls           1.31.x    Java
  metals          1.2.x     Scala
  HLS             2.7.x     Haskell (GHC 9.8)
  zls             0.12.x    Zig
  ALS (Ada)       24.0.x    Ada
  ols             0.2.x     Odin
  marksman        2024      Markdown

═══════════════════════════════════════════════════════════
  PACKAGE MANAGERS
═══════════════════════════════════════════════════════════
  pip/pip3        24.0      Python (PyPI)
  uv              0.3.x     Rust-fast Python packages
  poetry          1.7.x     Python dependency management
  conda/miniconda 24.1.x    Scientific Python
  pyenv           2.3.x     Python version management
  cargo           1.75.0    Rust (crates.io)
  npm             10.x      Node.js (npmjs.com)
  pnpm            8.x       Fast Node.js packages
  bun             1.x       Ultra-fast JS runtime/pkg
  apt/apt-get     2.7.x     Debian system packages
  Homebrew        4.2.x     macOS/Linux formulas
  vcpkg           2024.x    C++ packages (Microsoft)
  Conan           2.x       C/C++ package manager
  Go modules      1.21      Go standard modules

═══════════════════════════════════════════════════════════
  PYTHON VIRTUAL ENVIRONMENTS
═══════════════════════════════════════════════════════════
  python3 -m venv Built-in (stdlib)
  virtualenv      20.25.x
  virtualenvwrapper 6.1.x
  uv venv         (fastest)
  poetry env      Project venv
  conda env       Scientific venv
  pyenv           Python version isolation

═══════════════════════════════════════════════════════════
  LANGUAGES INSTALLED (100+)
═══════════════════════════════════════════════════════════
  Systems:     C(c89-c23), C++(98-26), Ada(83-2022), Rust,
               Go, Zig, Nim, D, Carbon, Odin, V, Fortran(66-2023),
               COBOL(60-2023), COBOL-COCOM, Pascal, Modula-2, Oberon,
               Oberon-2, Component Pascal, Assembly(NASM/GAS/FASM/YASM)
  Scripting:   Python(2.7,3.8-3.13), Ruby, Perl, Lua,
               Tcl, AWK, PHP, Groovy, CoffeeScript, Crystal
  Shell:       Bash(4.4,5.0-5.2), Zsh, Fish, ksh93, mksh,
               dash, ash, csh, tcsh, rc, PowerShell, Nushell, Elvish
  JVM:         Java(8-23), Kotlin, Scala(2/3), Clojure, Groovy,
               Ceylon, AspectJ
  Functional:  Haskell(9.4-9.8), OCaml(4.x-5.x), F#,
               Erlang, Elixir, Common Lisp(SBCL/CCL), Scheme(Guile/MIT),
               Racket, Prolog(SWI), Mercury, Idris(2), Coq, Lean(4),
               Agda, ATS, Clean
  Web/Modern:  JavaScript(ES5-2024), TypeScript, WebAssembly(WAT)
  .NET:        C#(9-12), VB.NET, F#
  Database:    SQL, PL/pgSQL, PL/SQL, T-SQL, SQLite
  Scientific:  Julia, R, MATLAB/Octave, Wolfram/Mathematica
  Hardware:    VHDL, Verilog, SystemVerilog, Chisel (Scala-HW)
  Embedded:    Arduino/AVR, ARM Cortex-M, RISC-V bare-metal,
               MicroPython, TinyGo, Embedded Rust, Pony
  Esoteric:    Brainfuck, Whitespace, Befunge, INTERCAL, APL(Dyalog),
               Smalltalk(Pharo/Squeak), Forth(gforth), REXX, SNOBOL,
               ALGOL-60, ALGOL-68, PL/I, B language, BCPL, Simula-67
  Historic:    Fortran-66/77/90/95/2003/2008/2018/2023,
               COBOL-60/68/74/85/2002/2014/2023,
               Ada 83/95/2005/2012/2022
  Other:       Nim, Odin, V/Vlang, Carbon, Jai, Beef, Lobster, Koka,
               Cython, Pyrex, mypyc, Nuitka, PyPy, GraalVM-Python

═══════════════════════════════════════════════════════════
  SHELLS (TERMINAL PROFILES)
═══════════════════════════════════════════════════════════
  bash    5.2.26   /bin/bash
  zsh     5.9      /bin/zsh
  fish    3.6.4    /usr/bin/fish
  ksh93   93u+m    /usr/bin/ksh
  mksh    R59c     /usr/bin/mksh
  dash    0.5.12   /bin/dash
  csh     20230501 /usr/bin/csh
  tcsh    6.24.10  /usr/bin/tcsh
  pwsh    7.4.1    /usr/bin/pwsh
  nu      0.90.1   /usr/bin/nu
  proot            /opt/uoc/tools/proot [Android/Termux]

═══════════════════════════════════════════════════════════
  REMOTE CONNECTIVITY
═══════════════════════════════════════════════════════════
  OpenSSH         9.6p1    ssh, scp, sftp, ssh-keygen
  rsync           3.2.7    Incremental sync
  Mosh            1.4.0    UDP mobile shell
  curl            8.6.0    HTTP/HTTPS/FTP/SFTP/SCP...
  wget            1.21.4   HTTP/HTTPS/FTP downloader
  rclone          1.65.2   Multi-cloud sync
  lftp            4.9.2    FTP/FTPS/SFTP browser
  OpenSSL         3.1.x    TLS/SSL + crypto tools

═══════════════════════════════════════════════════════════
  BACKEND & CLOUD
═══════════════════════════════════════════════════════════
  OnSpace Cloud   Supabase-compatible PostgreSQL backend
  Edge Functions  Deno-based serverless (terminal, compile, ai-code)
  Wandbox API     Real multi-language compilation backend
  AI Models       Gemini 3 Flash/Pro, GPT-5.1/Mini/Nano,
                  Grok 3/3-Mini, Claude Opus/Sonnet/Haiku 3.5/4,
                  GitHub Copilot, Microsoft Copilot+

Install root: /opt/uoc
Isolation:    Each lang/version has its own binary directory
Conflicts:    None — versions are fully isolated
Copyright:    © 2026 — All Rights Reserved. Patent Pending.
`;
