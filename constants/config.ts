// Powered by OnSpace.AI
// UOC Configuration — 100+ languages, all toolchains (old + new), all archs, all tools

export type CompileMode = 'auto' | 'semi' | 'manual';

export interface Language {
  id: string;
  name: string;
  versions: string[];
  defaultVersion: string;
  extension: string;
  colorKey: string;
  category: string;
  compiler: string;
  description: string;
  installed: boolean;
  installPath?: string;
  interpreter?: string;
  lspServer?: string;
  testFramework?: string;
  decompiler?: string;
  transpiler?: string;
  runtime?: string;
  syntaxChecker?: string;
}

export interface Tool {
  id: string;
  name: string;
  description: string;
  version: string;
  installed: boolean;
  path: string;
  category: string;
}

export const LANGUAGES: Language[] = [
  // ══ SYSTEMS ══════════════════════════════════════════════════════════════
  {
    id: 'ada', name: 'Ada',
    versions: ['Ada83','Ada95','Ada2005','Ada2012','Ada2022'], defaultVersion: 'Ada2012',
    extension: '.adb', colorKey: 'langAda', category: 'Systems', compiler: 'GNAT (GCC)',
    description: 'Ada — safety-critical structured language. All versions: Ada83→Ada2022. ISO/IEC 8652. Used in aerospace, military, railway (DO-178C, EN 50128). Version-isolated: /opt/uoc/ada/{version}.',
    installed: true, installPath: '/opt/uoc/ada/ada2012', lspServer: 'ada_language_server',
    syntaxChecker: 'gnatcheck', decompiler: 'addr2line',
  },
  {
    id: 'c', name: 'C',
    versions: ['C89/ANSI','C90','C99','C11','C17','C23'], defaultVersion: 'C17',
    extension: '.c', colorKey: 'langC', category: 'Systems', compiler: 'GCC / Clang / TCC / PCC',
    description: 'C — universal systems language. K&R C through C23. GCC/Clang/TCC/PCC compilers. Static analysis via clang-tidy, cppcheck. Version-isolated: /opt/uoc/c/{version}.',
    installed: true, installPath: '/opt/uoc/c/c17', lspServer: 'clangd',
    testFramework: 'CUnit / Check / Unity / Criterion / cmocka',
    syntaxChecker: 'clang-tidy', decompiler: 'ghidra / retdec',
    transpiler: 'c2rust (C→Rust)', runtime: 'glibc 2.37 / musl 1.2.4',
  },
  {
    id: 'cpp', name: 'C++',
    versions: ['C++98','C++03','C++11','C++14','C++17','C++20','C++23','C++26'], defaultVersion: 'C++17',
    extension: '.cpp', colorKey: 'langCpp', category: 'Systems', compiler: 'GCC / Clang / ICC / MSVC (wine)',
    description: 'C++ — OOP + generic + functional. C++98 through C++26. GCC/Clang/ICC. Version-isolated: /opt/uoc/cpp/{version}. vcpkg/Conan for dependencies.',
    installed: true, installPath: '/opt/uoc/cpp/cpp17', lspServer: 'clangd',
    testFramework: 'Google Test / Catch2 / Boost.Test / doctest / CppUTest',
    syntaxChecker: 'clang-tidy / cppcheck', decompiler: 'ghidra / cutter',
    transpiler: 'cpp2 (Herb Sutter)', runtime: 'libstdc++ / libc++',
  },
  {
    id: 'rust', name: 'Rust',
    versions: ['stable','beta','nightly','1.70','1.75','1.80','1.85'], defaultVersion: 'stable',
    extension: '.rs', colorKey: 'langRust', category: 'Systems', compiler: 'rustc (MIR/LLVM)',
    description: 'Rust — memory-safe systems lang. All channels: stable/beta/nightly. rustup toolchain manager. Version-isolated: /opt/uoc/rust/{channel}.',
    installed: false, installPath: '/opt/uoc/rust/stable', lspServer: 'rust-analyzer',
    testFramework: 'cargo test / criterion / quickcheck / proptest',
    syntaxChecker: 'cargo clippy', decompiler: 'ghidra / retdec',
    transpiler: 'c2rust (C→Rust)', runtime: 'libstd / core / alloc',
  },
  {
    id: 'go', name: 'Go',
    versions: ['1.17','1.18','1.19','1.20','1.21','1.22','1.23','1.24'], defaultVersion: '1.21',
    extension: '.go', colorKey: 'langGo', category: 'Systems', compiler: 'gc (Go compiler) / gccgo',
    description: 'Go — concurrent systems lang. All versions from 1.17+. gc + gccgo. Version-isolated: /opt/uoc/go/{version}.',
    installed: false, installPath: '/opt/uoc/go/1.21', lspServer: 'gopls',
    testFramework: 'go test / testify / gocheck',
    syntaxChecker: 'staticcheck / go vet', runtime: 'Go runtime',
  },
  {
    id: 'zig', name: 'Zig',
    versions: ['0.10','0.11','0.12','0.13','master'], defaultVersion: '0.12',
    extension: '.zig', colorKey: 'langRust', category: 'Systems', compiler: 'zig (self-hosted)',
    description: 'Zig — no hidden control flow, comptime, cross-compile built-in. Version-isolated: /opt/uoc/zig/{version}.',
    installed: false, installPath: '/opt/uoc/zig/0.12', lspServer: 'zls',
    testFramework: 'zig test', syntaxChecker: 'zig ast-check',
  },
  {
    id: 'nim', name: 'Nim',
    versions: ['1.4','1.6','2.0','2.1','devel'], defaultVersion: '2.0',
    extension: '.nim', colorKey: 'langGo', category: 'Systems', compiler: 'nim (transpiles to C/C++/JS)',
    description: 'Nim — Python syntax, C performance. Transpiles to C/C++/JavaScript. Version-isolated: /opt/uoc/nim/{version}.',
    installed: false, installPath: '/opt/uoc/nim/2.0', lspServer: 'nimlsp',
    testFramework: 'unittest', transpiler: 'nim → C/C++/JS/Obj-C',
    syntaxChecker: 'nimsuggest',
  },
  {
    id: 'd', name: 'D (Dlang)',
    versions: ['2.100','2.105','2.106','2.107'], defaultVersion: '2.106',
    extension: '.d', colorKey: 'langCpp', category: 'Systems', compiler: 'dmd / ldc2 / gdc',
    description: 'D — systems lang with GC. DMD/LDC2/GDC compilers. Version-isolated: /opt/uoc/d/{version}.',
    installed: false, installPath: '/opt/uoc/d/2.106', testFramework: 'unittest',
    syntaxChecker: 'dscanner',
  },
  {
    id: 'c3', name: 'C3',
    versions: ['0.5','0.6','nightly'], defaultVersion: '0.6',
    extension: '.c3', colorKey: 'langC', category: 'Systems', compiler: 'c3c',
    description: 'C3 — C evolution with modules, contracts, improved safety. /opt/uoc/c3/{version}.',
    installed: false, installPath: '/opt/uoc/c3/0.6',
  },
  {
    id: 'odin', name: 'Odin',
    versions: ['dev-2023','dev-2024'], defaultVersion: 'dev-2024',
    extension: '.odin', colorKey: 'langGo', category: 'Systems', compiler: 'odin',
    description: 'Odin — new systems lang with distinct typing, no hidden allocation.',
    installed: false, installPath: '/opt/uoc/odin/dev', lspServer: 'ols',
  },
  {
    id: 'fortran', name: 'Fortran',
    versions: ['F66','F77','F90','F95','F2003','F2008','F2018','F2023'], defaultVersion: 'F2018',
    extension: '.f90', colorKey: 'langAda', category: 'Systems', compiler: 'gfortran / ifort',
    description: 'Fortran — oldest high-level lang (1957). FORTRAN 66 → Fortran 2023. gfortran + Intel ifort. Version-isolated.',
    installed: false, installPath: '/opt/uoc/fortran/f2018', testFramework: 'pFUnit',
    syntaxChecker: 'flang-new', runtime: 'libgfortran',
  },
  {
    id: 'cobol', name: 'COBOL',
    versions: ['COBOL-60','COBOL-74','COBOL-85','COBOL-2002','COBOL-2014','COBOL-2023'], defaultVersion: 'COBOL-2014',
    extension: '.cob', colorKey: 'langAda', category: 'Systems', compiler: 'GnuCOBOL / OpenCOBOL',
    description: 'COBOL — business/financial language since 1960. GnuCOBOL 3.x. All historic standards supported.',
    installed: false, installPath: '/opt/uoc/cobol/2014',
    syntaxChecker: 'gnucobol --syntax-only',
  },
  {
    id: 'pascal', name: 'Pascal / Delphi',
    versions: ['Pascal-1970','UCSD-1977','Turbo-3','Turbo-7','FPC-3.0','FPC-3.2','FPC-3.4','Delphi-XE'], defaultVersion: 'FPC-3.2',
    extension: '.pas', colorKey: 'langAda', category: 'Systems', compiler: 'FPC (Free Pascal) / gpc',
    description: 'Pascal — Niklaus Wirth 1970. Turbo Pascal, FPC, Delphi. All versions. /opt/uoc/pascal/{version}.',
    installed: false, installPath: '/opt/uoc/pascal/fpc3.2',
  },
  {
    id: 'modula2', name: 'Modula-2 / Modula-3',
    versions: ['Modula-2-PIM4','Modula-2-ISO','Modula-3-5.5'], defaultVersion: 'Modula-2-ISO',
    extension: '.mod', colorKey: 'langAda', category: 'Systems', compiler: 'gm2 / pm3',
    description: 'Modula-2 (Wirth 1978) and Modula-3 (DEC 1988). Pascal successors.',
    installed: false, installPath: '/opt/uoc/modula2/iso',
  },
  {
    id: 'oberon', name: 'Oberon / Oberon-2',
    versions: ['Oberon-1','Oberon-2','Oberon-07'], defaultVersion: 'Oberon-2',
    extension: '.ob2', colorKey: 'langAda', category: 'Systems', compiler: 'oo2c / OberonCompiler',
    description: 'Oberon — Wirth successor to Modula-2 (1987). Minimal, safe.',
    installed: false, installPath: '/opt/uoc/oberon/oberon2',
  },
  {
    id: 'assembly', name: 'Assembly x86/ARM/RISC-V',
    versions: ['NASM-2.16','GAS-2.41','FASM-1.73','YASM-1.3','MASM-14','TASM-5'], defaultVersion: 'NASM-2.16',
    extension: '.asm', colorKey: 'langC', category: 'Systems', compiler: 'nasm / gas / fasm / yasm / masm',
    description: 'Assembly — x86-64, ARM64, ARM32, RISC-V, AVR, MIPS. All major assemblers. /opt/uoc/asm/{assembler}.',
    installed: true, installPath: '/opt/uoc/asm/nasm', lspServer: 'asm-lsp',
    syntaxChecker: 'nasm -X -M', decompiler: 'radare2 / ghidra / objdump',
  },
  {
    id: 'pli', name: 'PL/I',
    versions: ['PL/I-F','PL/I-XL','Iron Spring'], defaultVersion: 'Iron Spring',
    extension: '.pli', colorKey: 'langAda', category: 'Systems', compiler: 'Iron Spring PL/I',
    description: 'PL/I — IBM systems lang from 1964. Still used in mainframe environments.',
    installed: false, installPath: '/opt/uoc/pli',
  },
  {
    id: 'algol', name: 'ALGOL 60 / 68',
    versions: ['ALGOL-60','ALGOL-68'], defaultVersion: 'ALGOL-68',
    extension: '.a68', colorKey: 'langAda', category: 'Systems', compiler: 'a68g',
    description: 'ALGOL — ancestor of C, Pascal, Ada. ALGOL 60 (1960) and ALGOL 68 (1968). a68g interpreter.',
    installed: false, installPath: '/opt/uoc/algol',
  },
  {
    id: 'swift', name: 'Swift',
    versions: ['5.8','5.9','5.10','6.0'], defaultVersion: '5.10',
    extension: '.swift', colorKey: 'langRust', category: 'Systems', compiler: 'swiftc (Linux build)',
    description: 'Swift — Apple lang, official Linux port. swiftc on Debian. /opt/uoc/swift/{version}.',
    installed: false, installPath: '/opt/uoc/swift/5.10', lspServer: 'sourcekit-lsp',
    testFramework: 'XCTest / swift-testing', syntaxChecker: 'swift-format',
  },
  {
    id: 'objectivec', name: 'Objective-C',
    versions: ['ObjC-2.0','ObjC-ARC'], defaultVersion: 'ObjC-2.0',
    extension: '.m', colorKey: 'langC', category: 'Systems', compiler: 'clang -ObjC',
    description: 'Objective-C — Smalltalk messaging + C. Apple legacy lang. Clang on Linux via GNUstep.',
    installed: false, installPath: '/opt/uoc/objc', runtime: 'GNUstep libobjc',
  },
  {
    id: 'crystal', name: 'Crystal',
    versions: ['1.9','1.10','1.11','1.12'], defaultVersion: '1.10',
    extension: '.cr', colorKey: 'langRust', category: 'Systems', compiler: 'crystal',
    description: 'Crystal — Ruby syntax, compiled native performance. Type inference. /opt/uoc/crystal/{version}.',
    installed: false, installPath: '/opt/uoc/crystal/1.10', testFramework: 'Spec',
    syntaxChecker: 'crystal tool format',
  },
  {
    id: 'v', name: 'V (Vlang)',
    versions: ['0.3','0.4','weekly'], defaultVersion: '0.4',
    extension: '.v', colorKey: 'langGo', category: 'Systems', compiler: 'v (transpiles to C)',
    description: 'V — simple, fast, safe compiled language. Transpiles to C for portability.',
    installed: false, installPath: '/opt/uoc/vlang/0.4', transpiler: 'v → C',
  },
  {
    id: 'carbon', name: 'Carbon (Google)',
    versions: ['experimental-2024'], defaultVersion: 'experimental-2024',
    extension: '.carbon', colorKey: 'langC', category: 'Systems', compiler: 'carbon-toolchain',
    description: 'Carbon — Google experimental C++ successor. Bidirectional C++ interop.',
    installed: false, installPath: '/opt/uoc/carbon/dev',
  },

  // ══ SCRIPTING ═════════════════════════════════════════════════════════════
  {
    id: 'python3', name: 'Python 3',
    versions: ['3.6','3.7','3.8','3.9','3.10','3.11','3.12','3.13','3.14-dev','PyPy-3.10'], defaultVersion: '3.11',
    extension: '.py', colorKey: 'langPython', category: 'Scripting', compiler: 'CPython / PyPy / Cython / Nuitka',
    description: 'Python 3 — all versions from 3.6+. CPython/PyPy/Cython/Nuitka. Version-isolated via pyenv + venv/uv. /opt/uoc/python/{version}.',
    installed: true, installPath: '/opt/uoc/python/3.11', interpreter: 'python3',
    lspServer: 'pylsp / pyright / basedpyright', testFramework: 'pytest / unittest / nose2 / doctest',
    syntaxChecker: 'ruff / flake8 / mypy / pyflakes',
    transpiler: 'Cython (→C), Nuitka (→binary), PyInstaller',
    runtime: 'CPython / PyPy',
  },
  {
    id: 'python2', name: 'Python 2',
    versions: ['2.6','2.7'], defaultVersion: '2.7',
    extension: '.py', colorKey: 'langPython', category: 'Scripting', compiler: 'CPython 2.7',
    description: 'Python 2.7 (EOL 2020) — legacy support only. Warning: use Python 3 for new code.',
    installed: false, installPath: '/opt/uoc/python/2.7', interpreter: 'python2',
    syntaxChecker: 'pyflakes2 (legacy)',
  },
  {
    id: 'ruby', name: 'Ruby',
    versions: ['2.7','3.0','3.1','3.2','3.3','3.4','JRuby-9.4','TruffleRuby-23'], defaultVersion: '3.2',
    extension: '.rb', colorKey: 'langPython', category: 'Scripting', compiler: 'MRI / JRuby / TruffleRuby',
    description: 'Ruby — elegant OOP scripting. MRI, JRuby, TruffleRuby. rbenv for versions. /opt/uoc/ruby/{version}.',
    installed: false, installPath: '/opt/uoc/ruby/3.2', interpreter: 'ruby',
    lspServer: 'solargraph / ruby-lsp', testFramework: 'RSpec / Minitest',
    syntaxChecker: 'rubocop',
  },
  {
    id: 'perl', name: 'Perl',
    versions: ['5.26','5.28','5.30','5.32','5.34','5.36','5.38','5.40'], defaultVersion: '5.36',
    extension: '.pl', colorKey: 'langPython', category: 'Scripting', compiler: 'perl (interpreter)',
    description: 'Perl 5.x — text processing, system scripting. perlbrew for versions. CPAN package manager.',
    installed: false, installPath: '/opt/uoc/perl/5.36', interpreter: 'perl',
    syntaxChecker: 'perl -cw', testFramework: 'Test::More / Test2',
  },
  {
    id: 'lua', name: 'Lua',
    versions: ['5.1','5.2','5.3','5.4','LuaJIT-2.1'], defaultVersion: '5.4',
    extension: '.lua', colorKey: 'langGo', category: 'Scripting', compiler: 'luac / LuaJIT',
    description: 'Lua — lightweight embeddable language. LuaJIT for JIT compilation. All versions.',
    installed: false, installPath: '/opt/uoc/lua/5.4', interpreter: 'lua',
    lspServer: 'lua-language-server', testFramework: 'busted / luaunit',
    syntaxChecker: 'luacheck',
  },
  {
    id: 'tcl', name: 'Tcl / Tk',
    versions: ['8.5','8.6','9.0'], defaultVersion: '8.6',
    extension: '.tcl', colorKey: 'langPython', category: 'Scripting', compiler: 'tclsh / wish',
    description: 'Tcl — powerful dynamic language. Tk for GUI. tclsh/wish interpreters.',
    installed: false, installPath: '/opt/uoc/tcl/8.6', interpreter: 'tclsh',
    syntaxChecker: 'tclchecker',
  },
  {
    id: 'awk', name: 'AWK / GAWK',
    versions: ['gawk-5.2','gawk-5.3','mawk-1.3','nawk-one-true'], defaultVersion: 'gawk-5.2',
    extension: '.awk', colorKey: 'langZsh', category: 'Scripting', compiler: 'gawk / mawk / nawk',
    description: 'AWK — pattern scanning, text processing. GAWK extensions. One-True AWK. /opt/uoc/awk/.',
    installed: true, installPath: '/opt/uoc/awk/gawk', interpreter: 'gawk',
  },
  {
    id: 'groovy', name: 'Groovy',
    versions: ['3.0','4.0'], defaultVersion: '4.0',
    extension: '.groovy', colorKey: 'langJava', category: 'Scripting', compiler: 'groovyc / Groovy Script',
    description: 'Groovy — dynamic JVM language. Optional typing, closures. Gradle DSL. /opt/uoc/groovy/{version}.',
    installed: false, installPath: '/opt/uoc/groovy/4.0',
  },
  {
    id: 'php', name: 'PHP',
    versions: ['7.4','8.0','8.1','8.2','8.3','8.4'], defaultVersion: '8.2',
    extension: '.php', colorKey: 'langPython', category: 'Scripting', compiler: 'php (interpreter) / php-cli',
    description: 'PHP — web scripting and CLI. PHP 8.x with JIT. Composer package manager.',
    installed: false, installPath: '/opt/uoc/php/8.2', interpreter: 'php',
    lspServer: 'intelephense', testFramework: 'PHPUnit',
    syntaxChecker: 'php -l / phpstan',
  },
  {
    id: 'coffeescript', name: 'CoffeeScript',
    versions: ['2.7'], defaultVersion: '2.7',
    extension: '.coffee', colorKey: 'langPython', category: 'Scripting', compiler: 'coffee',
    description: 'CoffeeScript — elegant JS with Python-like syntax. Compiles to JavaScript.',
    installed: false, installPath: '/opt/uoc/coffee/2.7', transpiler: 'coffee → JS',
  },

  // ══ SHELL ════════════════════════════════════════════════════════════════
  {
    id: 'bash', name: 'Bash',
    versions: ['3.2','4.0','4.4','5.0','5.1','5.2'], defaultVersion: '5.2',
    extension: '.sh', colorKey: 'langZsh', category: 'Shell', compiler: 'bash (interpreter)',
    description: 'Bash 5.2 — GNU shell. All versions from 3.2+. bashdb debugger. ShellCheck static analysis.',
    installed: true, installPath: '/opt/uoc/shell/bash', interpreter: 'bash',
    lspServer: 'bash-language-server', syntaxChecker: 'shellcheck',
  },
  {
    id: 'zsh', name: 'Zsh',
    versions: ['5.6','5.7','5.8','5.9'], defaultVersion: '5.9',
    extension: '.zsh', colorKey: 'langZsh', category: 'Shell', compiler: 'zsh (interpreter)',
    description: 'Zsh 5.9 — extended Bourne shell. Oh-My-Zsh, Prezto frameworks. ShellCheck compatible.',
    installed: true, installPath: '/opt/uoc/shell/zsh', interpreter: 'zsh',
    syntaxChecker: 'shellcheck',
  },
  {
    id: 'fish', name: 'Fish',
    versions: ['3.5','3.6','3.7','3.8'], defaultVersion: '3.6',
    extension: '.fish', colorKey: 'langZsh', category: 'Shell', compiler: 'fish (interpreter)',
    description: 'Fish 3.6 — Friendly Interactive Shell. Autosuggestions, syntax highlighting built-in.',
    installed: false, installPath: '/opt/uoc/shell/fish', interpreter: 'fish',
  },
  {
    id: 'ksh', name: 'KSH (Korn Shell)',
    versions: ['ksh88','ksh93','mksh-57','pdksh-5.2.14'], defaultVersion: 'ksh93',
    extension: '.ksh', colorKey: 'langZsh', category: 'Shell', compiler: 'ksh / mksh (interpreter)',
    description: 'KornShell — ksh88/ksh93 AT&T, mksh (MirBSD), pdksh. POSIX + extensions.',
    installed: false, installPath: '/opt/uoc/shell/ksh', interpreter: 'ksh',
    syntaxChecker: 'shellcheck',
  },
  {
    id: 'sh', name: 'POSIX sh / dash',
    versions: ['dash-0.5','busybox-sh','yash-2.5'], defaultVersion: 'dash-0.5',
    extension: '.sh', colorKey: 'langZsh', category: 'Shell', compiler: 'dash / busybox sh',
    description: 'POSIX-compliant shell. dash (Debian default), busybox sh, yash. Maximum portability.',
    installed: true, installPath: '/opt/uoc/shell/dash', interpreter: 'sh',
    syntaxChecker: 'shellcheck',
  },
  {
    id: 'csh', name: 'C-Shell / tcsh',
    versions: ['csh-20110502','tcsh-6.22','tcsh-6.24'], defaultVersion: 'tcsh-6.24',
    extension: '.csh', colorKey: 'langZsh', category: 'Shell', compiler: 'tcsh (interpreter)',
    description: 'C-Shell (1978, Bill Joy) and tcsh (enhanced). C-like syntax, job control.',
    installed: false, installPath: '/opt/uoc/shell/tcsh', interpreter: 'tcsh',
  },
  {
    id: 'rc', name: 'rc / es Shell',
    versions: ['rc-1.7.4','es-0.9'], defaultVersion: 'rc-1.7.4',
    extension: '.rc', colorKey: 'langZsh', category: 'Shell', compiler: 'rc / es',
    description: 'rc — Plan 9 shell. es — extensible shell. Functional shell programming.',
    installed: false, installPath: '/opt/uoc/shell/rc',
  },
  {
    id: 'powershell', name: 'PowerShell',
    versions: ['5.1','7.2','7.3','7.4'], defaultVersion: '7.4',
    extension: '.ps1', colorKey: 'langZsh', category: 'Shell', compiler: 'pwsh (cross-platform)',
    description: 'PowerShell 7 — cross-platform .NET shell. Windows, Linux, macOS.',
    installed: false, installPath: '/opt/uoc/shell/pwsh', interpreter: 'pwsh',
    lspServer: 'PowerShellEditorServices', syntaxChecker: 'PSScriptAnalyzer',
  },
  {
    id: 'nushell', name: 'Nu Shell',
    versions: ['0.90','0.91','0.92'], defaultVersion: '0.91',
    extension: '.nu', colorKey: 'langZsh', category: 'Shell', compiler: 'nu (interpreter)',
    description: 'Nu — structured data shell. Tables, dataframes. Modern shell with type-aware pipelines.',
    installed: false, installPath: '/opt/uoc/shell/nu', interpreter: 'nu',
  },
  {
    id: 'elvish', name: 'Elvish',
    versions: ['0.19','0.20'], defaultVersion: '0.20',
    extension: '.elv', colorKey: 'langZsh', category: 'Shell', compiler: 'elvish (interpreter)',
    description: 'Elvish — expressive interactive shell. Structured data, exception handling.',
    installed: false, installPath: '/opt/uoc/shell/elvish', interpreter: 'elvish',
  },

  // ══ JVM ══════════════════════════════════════════════════════════════════
  {
    id: 'java', name: 'Java',
    versions: ['Java-6','Java-7','Java-8 (LTS)','Java-11 (LTS)','Java-17 (LTS)','Java-21 (LTS)','Java-23'], defaultVersion: 'Java-17 (LTS)',
    extension: '.java', colorKey: 'langJava', category: 'JVM', compiler: 'javac (OpenJDK / GraalVM)',
    description: 'Java — all LTS versions: 8/11/17/21+. OpenJDK + GraalVM native-image. Version-isolated: /opt/uoc/java/{version}.',
    installed: false, installPath: '/opt/uoc/java/17', lspServer: 'jdtls',
    testFramework: 'JUnit 5 / TestNG / Mockito',
    syntaxChecker: 'google-java-format / checkstyle', runtime: 'JVM (OpenJDK / GraalVM)',
    decompiler: 'CFR / Fernflower / jadx / procyon',
  },
  {
    id: 'kotlin', name: 'Kotlin',
    versions: ['1.7','1.8','1.9','2.0','2.1'], defaultVersion: '1.9',
    extension: '.kt', colorKey: 'langJava', category: 'JVM', compiler: 'kotlinc / K2 compiler',
    description: 'Kotlin — JVM + Native + WASM. K2 compiler. Android dev lang.',
    installed: false, installPath: '/opt/uoc/kotlin/1.9', lspServer: 'kotlin-language-server',
    testFramework: 'JUnit 5 / Kotest / MockK',
  },
  {
    id: 'scala', name: 'Scala',
    versions: ['2.12','2.13','3.3 (LTS)','3.4','3.5'], defaultVersion: '3.3 (LTS)',
    extension: '.scala', colorKey: 'langJava', category: 'JVM', compiler: 'scalac / Scala Native',
    description: 'Scala — OOP+FP. Scala 2.x and Scala 3 (Dotty). Scala Native for AOT.',
    installed: false, installPath: '/opt/uoc/scala/3.3', lspServer: 'metals',
    testFramework: 'ScalaTest / Specs2 / MUnit',
  },
  {
    id: 'clojure', name: 'Clojure',
    versions: ['1.10','1.11','1.12'], defaultVersion: '1.11',
    extension: '.clj', colorKey: 'langJava', category: 'JVM', compiler: 'clj / Leiningen / tools.deps',
    description: 'Clojure — dynamic functional Lisp on JVM. ClojureScript for JS. core.async concurrency.',
    installed: false, installPath: '/opt/uoc/clojure/1.11',
  },
  {
    id: 'ceylon', name: 'Ceylon',
    versions: ['1.3.3'], defaultVersion: '1.3.3',
    extension: '.ceylon', colorKey: 'langJava', category: 'JVM', compiler: 'ceylon',
    description: 'Ceylon — Red Hat JVM lang (2011). Discontinued but supported legacy.',
    installed: false, installPath: '/opt/uoc/ceylon',
  },

  // ══ FUNCTIONAL ════════════════════════════════════════════════════════════
  {
    id: 'haskell', name: 'Haskell',
    versions: ['GHC-8.10','GHC-9.2','GHC-9.4','GHC-9.6','GHC-9.8','GHC-9.10'], defaultVersion: 'GHC-9.6',
    extension: '.hs', colorKey: 'langCpp', category: 'Functional', compiler: 'GHC / GHCUP / Stack / Cabal',
    description: 'Haskell — purely functional, lazy evaluation. GHC compiler. Stack/Cabal build tools. GHCup version mgr.',
    installed: false, installPath: '/opt/uoc/haskell/ghc9.6', lspServer: 'haskell-language-server',
    testFramework: 'HUnit / QuickCheck / Hspec', syntaxChecker: 'hlint',
    runtime: 'GHC RTS', decompiler: 'ghc-core',
  },
  {
    id: 'ocaml', name: 'OCaml',
    versions: ['4.12','4.14','5.0','5.1','5.2'], defaultVersion: '5.0',
    extension: '.ml', colorKey: 'langGo', category: 'Functional', compiler: 'ocamlopt / ocamlc / opam',
    description: 'OCaml 5.x — functional+OOP with effects. opam package manager. dune build system.',
    installed: false, installPath: '/opt/uoc/ocaml/5.0', lspServer: 'ocaml-lsp-server',
    testFramework: 'OUnit / Alcotest', syntaxChecker: 'ocaml-lsp',
  },
  {
    id: 'fsharp', name: 'F#',
    versions: ['5.0','6.0','7.0','8.0','9.0'], defaultVersion: '8.0',
    extension: '.fs', colorKey: 'langCpp', category: 'Functional', compiler: 'dotnet fsc',
    description: 'F# — functional-first .NET lang. Computation expressions, discriminated unions.',
    installed: false, installPath: '/opt/uoc/fsharp/8.0', lspServer: 'fsautocomplete',
    testFramework: 'NUnit / xUnit / Expecto',
  },
  {
    id: 'erlang', name: 'Erlang / OTP',
    versions: ['OTP-24','OTP-25','OTP-26','OTP-27'], defaultVersion: 'OTP-26',
    extension: '.erl', colorKey: 'langGo', category: 'Functional', compiler: 'erlc / rebar3',
    description: 'Erlang — concurrent, distributed, fault-tolerant. Beam VM. OTP framework.',
    installed: false, installPath: '/opt/uoc/erlang/otp26', testFramework: 'EUnit / CT',
  },
  {
    id: 'elixir', name: 'Elixir',
    versions: ['1.13','1.14','1.15','1.16','1.17'], defaultVersion: '1.15',
    extension: '.ex', colorKey: 'langCpp', category: 'Functional', compiler: 'elixirc / mix',
    description: 'Elixir — dynamic functional on Beam VM. Mix build tool. Phoenix web framework.',
    installed: false, installPath: '/opt/uoc/elixir/1.15', testFramework: 'ExUnit',
    lspServer: 'elixir-ls',
  },
  {
    id: 'lisp', name: 'Common Lisp',
    versions: ['SBCL-2.1','SBCL-2.3','CCL-1.12','CLISP-2.49','ABCL-1.9'], defaultVersion: 'SBCL-2.3',
    extension: '.lisp', colorKey: 'langAda', category: 'Functional', compiler: 'SBCL / CCL / CLISP / ABCL',
    description: 'Common Lisp — multi-paradigm LISP dialect. SBCL, CCL, CLISP implementations. SLIME/SLY IDE.',
    installed: false, installPath: '/opt/uoc/lisp/sbcl',
  },
  {
    id: 'scheme', name: 'Scheme',
    versions: ['R5RS','R6RS','R7RS','Guile-3.0','MIT-9.0','Racket-scheme','Chicken-5'], defaultVersion: 'Guile-3.0',
    extension: '.scm', colorKey: 'langAda', category: 'Functional', compiler: 'guile / mit-scheme / chicken',
    description: 'Scheme — minimal Lisp. R7RS standard. Guile 3, MIT-Scheme, Chicken Scheme.',
    installed: false, installPath: '/opt/uoc/scheme/guile',
  },
  {
    id: 'racket', name: 'Racket',
    versions: ['8.9','8.10','8.11','8.12','8.13'], defaultVersion: '8.11',
    extension: '.rkt', colorKey: 'langAda', category: 'Functional', compiler: 'racket / raco',
    description: 'Racket — general-purpose Lisp-family, #lang-based language tower.',
    installed: false, installPath: '/opt/uoc/racket/8.11',
  },
  {
    id: 'prolog', name: 'Prolog',
    versions: ['SWI-9.0','YAP-6.5','GNU-1.9','XSB-4.0'], defaultVersion: 'SWI-9.0',
    extension: '.pl', colorKey: 'langAda', category: 'Functional', compiler: 'swipl / yap / gprolog',
    description: 'Prolog — declarative logic programming. SWI-Prolog, YAP, GNU Prolog. AI/theorem proving.',
    installed: false, installPath: '/opt/uoc/prolog/swi',
  },
  {
    id: 'idris', name: 'Idris 2',
    versions: ['0.6','0.7'], defaultVersion: '0.7',
    extension: '.idr', colorKey: 'langAda', category: 'Functional', compiler: 'idris2',
    description: 'Idris 2 — dependently typed pure functional language. Type-driven development.',
    installed: false, installPath: '/opt/uoc/idris/0.7', lspServer: 'idris2-lsp',
  },
  {
    id: 'agda', name: 'Agda',
    versions: ['2.6.4','2.6.5'], defaultVersion: '2.6.4',
    extension: '.agda', colorKey: 'langAda', category: 'Functional', compiler: 'agda',
    description: 'Agda — dependently typed functional language for proof assistants.',
    installed: false, installPath: '/opt/uoc/agda/2.6.4',
  },
  {
    id: 'coq', name: 'Coq / Rocq',
    versions: ['8.18','8.19','8.20'], defaultVersion: '8.19',
    extension: '.v', colorKey: 'langAda', category: 'Functional', compiler: 'coqc',
    description: 'Coq/Rocq — proof assistant + dependently typed language. CompCert (C certified compiler).',
    installed: false, installPath: '/opt/uoc/coq/8.19',
  },
  {
    id: 'lean', name: 'Lean 4',
    versions: ['4.3','4.4','4.5'], defaultVersion: '4.4',
    extension: '.lean', colorKey: 'langAda', category: 'Functional', compiler: 'lean (self-hosted)',
    description: 'Lean 4 — theorem prover + functional programming language. Mathlib4.',
    installed: false, installPath: '/opt/uoc/lean/4.4', lspServer: 'lean4-language-server',
  },
  {
    id: 'elm', name: 'Elm',
    versions: ['0.19.1'], defaultVersion: '0.19.1',
    extension: '.elm', colorKey: 'langPython', category: 'Functional', compiler: 'elm',
    description: 'Elm — functional language for browser apps. No runtime exceptions guaranteed.',
    installed: false, installPath: '/opt/uoc/elm/0.19.1', transpiler: 'elm → JS',
    lspServer: 'elm-language-server',
  },
  {
    id: 'purescript', name: 'PureScript',
    versions: ['0.15','0.15.10'], defaultVersion: '0.15.10',
    extension: '.purs', colorKey: 'langCpp', category: 'Functional', compiler: 'purs / spago',
    description: 'PureScript — strict Haskell-like language compiling to JavaScript.',
    installed: false, installPath: '/opt/uoc/purescript', transpiler: 'purs → JS',
  },

  // ══ WEB ══════════════════════════════════════════════════════════════════
  {
    id: 'javascript', name: 'JavaScript',
    versions: ['ES3','ES5','ES6/2015','ES2017','ES2020','ES2022','ES2024'], defaultVersion: 'ES2022',
    extension: '.js', colorKey: 'langPython', category: 'Web', compiler: 'Node.js / Deno / Bun / QuickJS',
    description: 'JavaScript — ES3 → ES2024. Node.js/Deno/Bun runtimes. npm/yarn/pnpm package managers.',
    installed: false, installPath: '/opt/uoc/js/node', interpreter: 'node',
    lspServer: 'typescript-language-server', testFramework: 'Jest / Mocha / Vitest / Jasmine',
    syntaxChecker: 'ESLint', runtime: 'Node.js 21 / Deno 1.x / Bun 1.x',
  },
  {
    id: 'typescript', name: 'TypeScript',
    versions: ['4.9','5.0','5.3','5.4','5.5','5.6'], defaultVersion: '5.3',
    extension: '.ts', colorKey: 'langPython', category: 'Web', compiler: 'tsc / esbuild / SWC',
    description: 'TypeScript 5.x — typed JS superset. tsc/esbuild/SWC compilers. All Node runtimes.',
    installed: false, installPath: '/opt/uoc/ts/5.3', lspServer: 'typescript-language-server',
    testFramework: 'Jest / Vitest', syntaxChecker: 'ESLint / tsc --noEmit',
    transpiler: 'tsc → JS / esbuild → bundle',
  },
  {
    id: 'wasm', name: 'WebAssembly WAT / WASM',
    versions: ['MVP-1.0','WASM-2.0','WASI-preview1','WASI-preview2'], defaultVersion: 'WASM-2.0',
    extension: '.wat', colorKey: 'langGo', category: 'Web', compiler: 'wat2wasm / wasm-tools / emcc',
    description: 'WebAssembly — .wat text format + binary .wasm. WASI for server-side. Emscripten for C/C++ → WASM.',
    installed: false, installPath: '/opt/uoc/wasm', runtime: 'wasmtime / wasmer / wasmedge',
  },

  // ══ .NET ══════════════════════════════════════════════════════════════════
  {
    id: 'csharp', name: 'C#',
    versions: ['C#-6','C#-7','C#-8','C#-9','C#-10','C#-11','C#-12','C#-13'], defaultVersion: 'C#-12',
    extension: '.cs', colorKey: 'langCpp', category: '.NET', compiler: 'dotnet (Roslyn) / Mono',
    description: 'C# — all versions 6-13. .NET 8 + Mono. AOT compilation with NativeAOT.',
    installed: false, installPath: '/opt/uoc/csharp/12', lspServer: 'OmniSharp / roslyn',
    testFramework: 'xUnit / NUnit / MSTest', syntaxChecker: 'Roslyn analyzers',
    runtime: '.NET 8 / Mono 6',
    decompiler: 'ILSpy / Telerik JustDecompile / ildasm',
  },
  {
    id: 'vbnet', name: 'VB.NET',
    versions: ['VB-14','VB-15','VB-16'], defaultVersion: 'VB-16',
    extension: '.vb', colorKey: 'langJava', category: '.NET', compiler: 'dotnet vbc',
    description: 'Visual Basic .NET — all versions. .NET 8 runtime.',
    installed: false, installPath: '/opt/uoc/vbnet/16',
  },
  {
    id: 'fsharp', name: 'F#', // already defined above
    versions: ['5.0','6.0','7.0','8.0','9.0'], defaultVersion: '8.0',
    extension: '.fs', colorKey: 'langCpp', category: '.NET', compiler: 'dotnet fsc',
    description: 'F# 8.0 — functional-first .NET.',
    installed: false, installPath: '/opt/uoc/fsharp/8.0', lspServer: 'fsautocomplete',
    testFramework: 'xUnit / NUnit',
  },

  // ══ DATABASE ══════════════════════════════════════════════════════════════
  {
    id: 'sql', name: 'SQL',
    versions: ['SQLite-3.44','PostgreSQL-16','MySQL-8','MariaDB-11','MS-SQL-2022','Oracle-21'], defaultVersion: 'SQLite-3.44',
    extension: '.sql', colorKey: 'langGo', category: 'Database', compiler: 'sqlite3 / psql / mysql',
    description: 'SQL — all major RDBMS: SQLite 3.44, PostgreSQL 16, MySQL 8, MariaDB 11.',
    installed: true, installPath: '/opt/uoc/sql/sqlite3', interpreter: 'sqlite3',
    lspServer: 'sqls', syntaxChecker: 'sqlfluff',
  },
  {
    id: 'plsql', name: 'PL/SQL / PL/pgSQL',
    versions: ['Oracle-PL/SQL','PostgreSQL-PL/pgSQL','MySQL-Procedures'], defaultVersion: 'PostgreSQL-PL/pgSQL',
    extension: '.pls', colorKey: 'langGo', category: 'Database', compiler: 'psql / sqlplus',
    description: 'Procedural SQL extensions. Oracle PL/SQL, PostgreSQL PL/pgSQL.',
    installed: false, installPath: '/opt/uoc/plsql',
  },

  // ══ SCIENTIFIC ════════════════════════════════════════════════════════════
  {
    id: 'matlab', name: 'MATLAB / Octave',
    versions: ['Octave-8.3','Octave-9.0','Octave-9.1'], defaultVersion: 'Octave-9.0',
    extension: '.m', colorKey: 'langAda', category: 'Scientific', compiler: 'GNU Octave',
    description: 'MATLAB-compatible scientific computing via GNU Octave. Symbolic Toolbox.',
    installed: false, installPath: '/opt/uoc/octave/9.0', interpreter: 'octave',
  },
  {
    id: 'r', name: 'R',
    versions: ['3.6','4.0','4.1','4.2','4.3','4.4'], defaultVersion: '4.3',
    extension: '.R', colorKey: 'langPython', category: 'Scientific', compiler: 'Rscript / R',
    description: 'R — statistical computing. All versions. CRAN packages. tidyverse, ggplot2.',
    installed: false, installPath: '/opt/uoc/r/4.3', interpreter: 'Rscript',
    lspServer: 'r-languageserver', testFramework: 'testthat',
  },
  {
    id: 'julia', name: 'Julia',
    versions: ['1.7','1.8','1.9','1.10','1.11'], defaultVersion: '1.9',
    extension: '.jl', colorKey: 'langGo', category: 'Scientific', compiler: 'julia (JIT LLVM)',
    description: 'Julia — high-performance scientific computing. JIT via LLVM. Multiple dispatch.',
    installed: false, installPath: '/opt/uoc/julia/1.9', lspServer: 'julia-vscode',
    testFramework: 'Test.jl', syntaxChecker: 'JET.jl',
  },
  {
    id: 'mathematica', name: 'Wolfram Language',
    versions: ['wolframscript-13','wolframscript-14'], defaultVersion: 'wolframscript-13',
    extension: '.wl', colorKey: 'langPython', category: 'Scientific', compiler: 'wolframscript',
    description: 'Wolfram Language — symbolic + numeric + knowledge computation.',
    installed: false, installPath: '/opt/uoc/wolfram',
  },
  {
    id: 'fortran', name: 'Fortran', // already above — skip duplicate
    versions: ['F66','F77','F90','F95','F2003','F2008','F2018','F2023'], defaultVersion: 'F2018',
    extension: '.f90', colorKey: 'langAda', category: 'Scientific', compiler: 'gfortran',
    description: 'Fortran for scientific computing — HPC, numerical analysis.',
    installed: false, installPath: '/opt/uoc/fortran/f2018', testFramework: 'pFUnit',
  },

  // ══ HARDWARE / EMBEDDED ════════════════════════════════════════════════════
  {
    id: 'vhdl', name: 'VHDL',
    versions: ['VHDL-87','VHDL-93','VHDL-2002','VHDL-2008','VHDL-2019'], defaultVersion: 'VHDL-2008',
    extension: '.vhd', colorKey: 'langAda', category: 'Hardware', compiler: 'GHDL / ModelSim / Vivado',
    description: 'VHDL — FPGA and ASIC hardware description. All IEEE standards. GHDL simulator.',
    installed: false, installPath: '/opt/uoc/vhdl/ghdl',
    syntaxChecker: 'ghdl -s',
  },
  {
    id: 'verilog', name: 'Verilog / SystemVerilog',
    versions: ['Verilog-1995','Verilog-2001','SystemVerilog-2005','SystemVerilog-2012','SystemVerilog-2017'], defaultVersion: 'SystemVerilog-2012',
    extension: '.v', colorKey: 'langAda', category: 'Hardware', compiler: 'Icarus Verilog / Verilator / VCS',
    description: 'Verilog/SystemVerilog — digital circuit design. Icarus, Verilator, Yosys synthesis.',
    installed: false, installPath: '/opt/uoc/verilog/icarus',
    syntaxChecker: 'verilator --lint-only',
  },
  {
    id: 'chisel', name: 'Chisel (Scala HDL)',
    versions: ['3.5','3.6','6.0'], defaultVersion: '6.0',
    extension: '.scala', colorKey: 'langJava', category: 'Hardware', compiler: 'sbt + chisel3',
    description: 'Chisel — hardware construction language in Scala. Generates Verilog.',
    installed: false, installPath: '/opt/uoc/chisel', transpiler: 'Chisel → Verilog',
  },
  {
    id: 'arduino', name: 'Arduino / AVR',
    versions: ['avr-gcc-7','avr-gcc-12','avr-gcc-13','arduino-cli-0.35'], defaultVersion: 'avr-gcc-13',
    extension: '.ino', colorKey: 'langC', category: 'Embedded', compiler: 'avr-gcc / arduino-cli',
    description: 'Arduino sketch + avr-gcc for AVR/ARM microcontrollers. arduino-cli for CI.',
    installed: false, installPath: '/opt/uoc/arduino',
    syntaxChecker: 'arduino-cli compile --verify',
  },
  {
    id: 'cortexm', name: 'ARM Cortex-M / Bare Metal',
    versions: ['Cortex-M0','Cortex-M3','Cortex-M4','Cortex-M7','Cortex-M33','Cortex-M55'], defaultVersion: 'Cortex-M4',
    extension: '.c', colorKey: 'langC', category: 'Embedded', compiler: 'arm-none-eabi-gcc / Clang',
    description: 'ARM Cortex-M bare metal. arm-none-eabi-gcc, CMSIS, FreeRTOS. OpenOCD/JLink debug.',
    installed: false, installPath: '/opt/uoc/cortexm',
    runtime: 'arm-none-eabi / FreeRTOS',
  },
  {
    id: 'riscv', name: 'RISC-V Bare Metal',
    versions: ['RV32I','RV32IM','RV32IMAC','RV64GC'], defaultVersion: 'RV32IMAC',
    extension: '.c', colorKey: 'langC', category: 'Embedded', compiler: 'riscv64-unknown-elf-gcc',
    description: 'RISC-V bare metal. riscv64-unknown-elf-gcc. QEMU RISC-V emulation.',
    installed: false, installPath: '/opt/uoc/riscv',
  },
  {
    id: 'embedded_rust', name: 'Embedded Rust',
    versions: ['thumbv6m','thumbv7em-hf','riscv32imac'], defaultVersion: 'thumbv7em-hf',
    extension: '.rs', colorKey: 'langRust', category: 'Embedded', compiler: 'rustc (cross)',
    description: 'Rust for embedded — thumbv7em, riscv. no_std, embassy async runtime.',
    installed: false, installPath: '/opt/uoc/rust/embedded',
    runtime: 'bare metal / embassy',
  },
  {
    id: 'micropython', name: 'MicroPython',
    versions: ['1.21','1.22','1.23'], defaultVersion: '1.22',
    extension: '.py', colorKey: 'langPython', category: 'Embedded', compiler: 'mpy-cross / micropython',
    description: 'MicroPython — Python for microcontrollers (ESP32, RP2040, STM32). mpy-cross AOT.',
    installed: false, installPath: '/opt/uoc/micropython', runtime: 'micropython VM',
  },
  {
    id: 'tinygo', name: 'TinyGo',
    versions: ['0.30','0.31','0.32'], defaultVersion: '0.31',
    extension: '.go', colorKey: 'langGo', category: 'Embedded', compiler: 'tinygo (LLVM)',
    description: 'TinyGo — Go for microcontrollers and WASM. LLVM backend. AVR, ARM, RISC-V, WASM.',
    installed: false, installPath: '/opt/uoc/tinygo', runtime: 'tinygo runtime',
  },

  // ══ ESOTERIC / HISTORIC ════════════════════════════════════════════════════
  {
    id: 'brainfuck', name: 'Brainfuck',
    versions: ['bf-std','bfc-optimizing'], defaultVersion: 'bf-std',
    extension: '.bf', colorKey: 'langZsh', category: 'Esoteric', compiler: 'bf / bfc',
    description: 'Brainfuck — minimalist 8-instruction Turing-complete language.',
    installed: false, installPath: '/opt/uoc/esoteric/bf', interpreter: 'bf',
  },
  {
    id: 'whitespace', name: 'Whitespace',
    versions: ['0.3'], defaultVersion: '0.3',
    extension: '.ws', colorKey: 'langZsh', category: 'Esoteric', compiler: 'wspace',
    description: 'Whitespace — language using only spaces, tabs, newlines.',
    installed: false, installPath: '/opt/uoc/esoteric/whitespace', interpreter: 'wspace',
  },
  {
    id: 'befunge', name: 'Befunge',
    versions: ['Befunge-93','Befunge-98'], defaultVersion: 'Befunge-93',
    extension: '.bef', colorKey: 'langZsh', category: 'Esoteric', compiler: 'cfunge',
    description: 'Befunge — 2D grid-based stack language. Programs can modify themselves.',
    installed: false, installPath: '/opt/uoc/esoteric/befunge', interpreter: 'cfunge',
  },
  {
    id: 'malbolge', name: 'Malbolge',
    versions: ['1.0'], defaultVersion: '1.0',
    extension: '.mal', colorKey: 'langZsh', category: 'Esoteric', compiler: 'malbolge',
    description: 'Malbolge — intentionally designed to be nearly impossible to program in.',
    installed: false, installPath: '/opt/uoc/esoteric/malbolge', interpreter: 'malbolge',
  },
  {
    id: 'intercal', name: 'INTERCAL',
    versions: ['C-INTERCAL-0.30'], defaultVersion: 'C-INTERCAL-0.30',
    extension: '.i', colorKey: 'langZsh', category: 'Esoteric', compiler: 'ick',
    description: 'INTERCAL (1972) — satirical language. PLEASE modifier required.',
    installed: false, installPath: '/opt/uoc/esoteric/intercal', interpreter: 'ick',
  },
  {
    id: 'apl', name: 'APL / J / K / Q',
    versions: ['APL-GNU','J-9.4','K-9','Q-4.0'], defaultVersion: 'J-9.4',
    extension: '.j', colorKey: 'langZsh', category: 'Esoteric', compiler: 'jconsole / ngn/k',
    description: 'APL family — array-oriented languages. J (Iverson), K (Kx), Q (kdb+).',
    installed: false, installPath: '/opt/uoc/apl', interpreter: 'jconsole',
  },
  {
    id: 'smalltalk', name: 'Smalltalk',
    versions: ['Squeak-6.0','Pharo-11','GemStone-3.7'], defaultVersion: 'Pharo-11',
    extension: '.st', colorKey: 'langPython', category: 'Esoteric', compiler: 'pharo / squeak',
    description: 'Smalltalk — pure OOP, message passing. Pharo 11, Squeak, GemStone.',
    installed: false, installPath: '/opt/uoc/smalltalk', interpreter: 'pharo',
  },
  {
    id: 'forth', name: 'Forth',
    versions: ['Gforth-0.7','Gforth-0.7.3','ANS-Forth-94','Forth-2012'], defaultVersion: 'Gforth-0.7.3',
    extension: '.fs', colorKey: 'langZsh', category: 'Esoteric', compiler: 'gforth',
    description: 'Forth — stack-based language since 1970. Gforth, embedded Forth.',
    installed: false, installPath: '/opt/uoc/forth', interpreter: 'gforth',
  },
  {
    id: 'rexx', name: 'REXX / NetREXX',
    versions: ['REXX-ANSI','Regina-3.9','ooREXX-5.0','NetREXX-4.0'], defaultVersion: 'Regina-3.9',
    extension: '.rexx', colorKey: 'langZsh', category: 'Esoteric', compiler: 'regina / oorexx',
    description: 'REXX (1979, IBM) — scripting language. Regina Rexx, OpenObjectRexx, NetREXX.',
    installed: false, installPath: '/opt/uoc/rexx', interpreter: 'regina',
  },
  {
    id: 'snobol', name: 'SNOBOL / SPITBOL',
    versions: ['SNOBOL4-1.5','SPITBOL-4.0'], defaultVersion: 'SNOBOL4-1.5',
    extension: '.sno', colorKey: 'langZsh', category: 'Esoteric', compiler: 'snobol4',
    description: 'SNOBOL4 (1967, Bell Labs) — pattern matching. SPITBOL native code compiler.',
    installed: false, installPath: '/opt/uoc/snobol', interpreter: 'snobol4',
  },
];

// Deduplicate by id
const seen = new Set<string>();
const LANGUAGES_UNIQUE = LANGUAGES.filter(l => {
  if (seen.has(l.id)) return false;
  seen.add(l.id);
  return true;
});

export { LANGUAGES_UNIQUE as LANGUAGES_ALL };

export const TOOLS: Tool[] = [
  // ── Compilers ────────────────────────────────────────────────────────────
  { id: 'gcc',          name: 'GCC 13',           description: 'GNU Compiler Collection — C, C++, Ada, Go, Fortran, D, ObjC',       version: '13.2.0', installed: true,  path: '/opt/uoc/tools/gcc',            category: 'Compiler' },
  { id: 'clang',        name: 'Clang / LLVM 17',  description: 'LLVM compiler — C/C++/ObjC. Superior diagnostics, sanitizers',      version: '17.0.6', installed: true,  path: '/opt/uoc/tools/clang',          category: 'Compiler' },
  { id: 'tcc',          name: 'TCC (Tiny C)',      description: 'Tiny C Compiler — ultra-fast, minimal C89/C99',                    version: '0.9.27', installed: false, path: '/opt/uoc/tools/tcc',            category: 'Compiler' },
  { id: 'pcc',          name: 'PCC (Portable C)',  description: 'Portable C Compiler — classic AT&T lineage',                       version: '1.2.0',  installed: false, path: '/opt/uoc/tools/pcc',            category: 'Compiler' },
  { id: 'gnat',         name: 'GNAT Ada',          description: 'GNU Ada Translator — Ada 83-2022 compiler in GCC',                 version: '13.2.0', installed: true,  path: '/opt/uoc/tools/gnat',           category: 'Compiler' },
  { id: 'gfortran',     name: 'gfortran',          description: 'GNU Fortran Compiler — FORTRAN 77 to Fortran 2023',               version: '13.2.0', installed: false, path: '/opt/uoc/tools/gfortran',       category: 'Compiler' },
  { id: 'gnucobol',     name: 'GnuCOBOL',          description: 'GNU COBOL compiler — COBOL 60 to COBOL-2023',                     version: '3.2',    installed: false, path: '/opt/uoc/tools/gnucobol',       category: 'Compiler' },
  { id: 'fpc',          name: 'FPC (Free Pascal)', description: 'Free Pascal Compiler — Turbo Pascal, FPC 3.x, Delphi compat',     version: '3.2.2',  installed: false, path: '/opt/uoc/tools/fpc',            category: 'Compiler' },
  { id: 'gm2',          name: 'GM2 (Modula-2)',    description: 'GNU Modula-2 compiler',                                           version: '13.2.0', installed: false, path: '/opt/uoc/tools/gm2',            category: 'Compiler' },
  { id: 'dmd',          name: 'DMD (D lang)',       description: 'D Programming Language reference compiler',                       version: '2.106',  installed: false, path: '/opt/uoc/tools/dmd',            category: 'Compiler' },
  { id: 'ldc2',         name: 'LDC2 (D LLVM)',     description: 'LLVM-based D compiler',                                           version: '1.36',   installed: false, path: '/opt/uoc/tools/ldc2',           category: 'Compiler' },
  { id: 'ghc',          name: 'GHC (Haskell)',     description: 'Glasgow Haskell Compiler — all GHC versions',                    version: '9.6.4',  installed: false, path: '/opt/uoc/tools/ghc',            category: 'Compiler' },
  { id: 'ocamlopt',     name: 'OCaml native',      description: 'OCaml native code compiler (optimizing)',                         version: '5.0.0',  installed: false, path: '/opt/uoc/tools/ocamlopt',       category: 'Compiler' },
  { id: 'sbcl',         name: 'SBCL',              description: 'Steel Bank Common Lisp — high performance CL compiler',           version: '2.3.9',  installed: false, path: '/opt/uoc/tools/sbcl',           category: 'Compiler' },
  { id: 'kotlinc',      name: 'Kotlin (kotlinc)',  description: 'Kotlin/JVM and Kotlin/Native compiler',                           version: '1.9.22', installed: false, path: '/opt/uoc/tools/kotlinc',        category: 'Compiler' },
  { id: 'scalac',       name: 'Scala 3',           description: 'Scala 3 (Dotty) compiler',                                       version: '3.3.1',  installed: false, path: '/opt/uoc/tools/scalac',         category: 'Compiler' },
  { id: 'dotnet',       name: '.NET SDK',           description: '.NET 8 SDK — C#, F#, VB.NET compiler + runtime',                 version: '8.0.1',  installed: false, path: '/opt/uoc/tools/dotnet',         category: 'Compiler' },
  { id: 'mono',         name: 'Mono',               description: 'Open-source .NET implementation for Linux',                     version: '6.12.0', installed: false, path: '/opt/uoc/tools/mono',           category: 'Compiler' },
  { id: 'swiftc',       name: 'Swift (Linux)',      description: 'Swift compiler — Linux port',                                   version: '5.10.0', installed: false, path: '/opt/uoc/tools/swiftc',         category: 'Compiler' },
  // ── Linkers ──────────────────────────────────────────────────────────────
  { id: 'lld',          name: 'LLD Linker',        description: 'LLVM high-performance linker — LTO, cross-link',                  version: '17.0.6', installed: true,  path: '/opt/uoc/tools/lld',            category: 'Linker' },
  { id: 'gnuld',        name: 'GNU ld',            description: 'GNU BFD Linker — traditional Unix linker',                        version: '2.41',   installed: true,  path: '/opt/uoc/tools/ld',             category: 'Linker' },
  { id: 'gold',         name: 'GNU gold',          description: 'High-speed GNU ELF linker',                                      version: '1.16',   installed: true,  path: '/opt/uoc/tools/gold',           category: 'Linker' },
  { id: 'mold',         name: 'mold Linker',       description: 'Modern ultra-fast linker (fastest available)',                   version: '2.3.0',  installed: false, path: '/opt/uoc/tools/mold',           category: 'Linker' },
  // ── Runtime / libc ────────────────────────────────────────────────────────
  { id: 'musl',         name: 'musl libc',         description: 'Lightweight, standards-conformant C library (static linking)',    version: '1.2.4',  installed: true,  path: '/opt/uoc/tools/musl',           category: 'Runtime' },
  { id: 'glibc',        name: 'glibc',             description: 'GNU C Library — standard Linux C runtime',                       version: '2.37',   installed: true,  path: '/lib/x86_64-linux-gnu/libc.so', category: 'Runtime' },
  { id: 'libcxx',       name: 'libc++ (LLVM)',     description: 'LLVM C++ standard library',                                     version: '17.0.6', installed: true,  path: '/opt/uoc/tools/libc++',         category: 'Runtime' },
  { id: 'libstdcxx',    name: 'libstdc++ (GCC)',   description: 'GCC C++ standard library',                                      version: '13.2.0', installed: true,  path: '/usr/lib/libstdc++',            category: 'Runtime' },
  // ── Debuggers ─────────────────────────────────────────────────────────────
  { id: 'gdb',          name: 'GDB 14.1',          description: 'GNU Debugger — C/C++/Ada/Go/Rust. MI mode, TUI, Python scripting', version: '14.1',  installed: true,  path: '/opt/uoc/tools/gdb',            category: 'Debugger' },
  { id: 'lldb',         name: 'LLDB 17',           description: 'LLVM Debugger — Clang/Swift/Rust native. LLDB-MI for IDE',       version: '17.0.6', installed: true,  path: '/opt/uoc/tools/lldb',           category: 'Debugger' },
  { id: 'edb',          name: 'EDB',               description: 'OllyDbg-inspired x86/x64 debugger (Linux)',                      version: '1.3.0',  installed: false, path: '/opt/uoc/tools/edb',            category: 'Debugger' },
  { id: 'valgrind',     name: 'Valgrind',          description: 'Memory error detector, heap profiler, Callgrind CPU profiler',   version: '3.22.0', installed: false, path: '/opt/uoc/tools/valgrind',       category: 'Debugger' },
  { id: 'strace',       name: 'strace',            description: 'Linux system call tracer — debug subprocess behavior',           version: '6.5',    installed: true,  path: '/opt/uoc/tools/strace',         category: 'Debugger' },
  { id: 'ltrace',       name: 'ltrace',            description: 'Library call tracer for ELF executables',                       version: '0.7.3',  installed: true,  path: '/opt/uoc/tools/ltrace',         category: 'Debugger' },
  { id: 'rr',           name: 'rr (record/replay)',description: 'Mozilla time-travel debugger — record + deterministic replay',  version: '5.7.0',  installed: false, path: '/opt/uoc/tools/rr',             category: 'Debugger' },
  // ── Assemblers ────────────────────────────────────────────────────────────
  { id: 'nasm',         name: 'NASM 2.16',         description: 'Netwide Assembler — portable x86/x64 (AT&T + Intel)',            version: '2.16.1', installed: true,  path: '/opt/uoc/tools/nasm',           category: 'Assembler' },
  { id: 'yasm',         name: 'YASM',              description: 'YASM modular assembler — NASM + GAS + more',                    version: '1.3.0',  installed: true,  path: '/opt/uoc/tools/yasm',           category: 'Assembler' },
  { id: 'fasm',         name: 'FASM',              description: 'Flat Assembler — self-hosting, minimal, fast',                  version: '1.73.32',installed: false, path: '/opt/uoc/tools/fasm',           category: 'Assembler' },
  { id: 'gas',          name: 'GAS (GNU as)',       description: 'GNU Assembler — multi-arch (x86, ARM, RISC-V, MIPS, PPC)',     version: '2.41',   installed: true,  path: '/opt/uoc/tools/as',             category: 'Assembler' },
  // ── Disassemblers / Decompilers ────────────────────────────────────────────
  { id: 'radare2',      name: 'radare2',           description: 'Full-featured RE framework — disasm, hex, asm, scripting (r2)',  version: '5.9.4',  installed: false, path: '/opt/uoc/tools/r2',             category: 'RE / Disassembler' },
  { id: 'cutter',       name: 'Cutter (r2 GUI)',   description: 'Radare2-powered GUI for reverse engineering',                    version: '2.3.2',  installed: false, path: '/opt/uoc/tools/cutter',         category: 'RE / Disassembler' },
  { id: 'ghidra',       name: 'Ghidra 11',         description: 'NSA reverse engineering tool — decompiler, binary analysis',    version: '11.1',   installed: false, path: '/opt/uoc/tools/ghidra',         category: 'RE / Disassembler' },
  { id: 'retdec',       name: 'RetDec',            description: 'Retargetable decompiler — C decompilation from binary',         version: '5.0',    installed: false, path: '/opt/uoc/tools/retdec',         category: 'RE / Disassembler' },
  { id: 'objdump',      name: 'objdump',           description: 'GNU binary disassembler + section/symbol display',              version: '2.41',   installed: true,  path: '/opt/uoc/tools/objdump',        category: 'RE / Disassembler' },
  { id: 'readelf',      name: 'readelf',           description: 'ELF file analyzer — sections, symbols, program headers',       version: '2.41',   installed: true,  path: '/opt/uoc/tools/readelf',        category: 'RE / Disassembler' },
  { id: 'jadx',         name: 'jadx (APK/DEX)',    description: 'Android APK decompiler — DEX → Java/Kotlin source',           version: '1.4.7',  installed: false, path: '/opt/uoc/tools/jadx',           category: 'RE / Disassembler' },
  { id: 'cfr',          name: 'CFR (Java decomp)', description: 'Java .class and .jar decompiler — Java 17+ support',          version: '0.152',  installed: false, path: '/opt/uoc/tools/cfr',            category: 'RE / Disassembler' },
  // ── Cross-Compile ──────────────────────────────────────────────────────────
  { id: 'crosstoolng',  name: 'crosstool-NG',      description: 'Cross-toolchain generator: arm64, riscv64, mips, ppc64le',     version: '1.26.0', installed: true,  path: '/opt/uoc/tools/crosstool-ng',   category: 'Cross-Compile' },
  { id: 'qemu_user',    name: 'QEMU user-mode',    description: 'CPU emulation: arm64, arm32, riscv64, mips, ppc64 binaries',   version: '8.2.0',  installed: true,  path: '/opt/uoc/tools/qemu-*-static', category: 'Cross-Compile' },
  { id: 'mingw',        name: 'MinGW-w64',         description: 'GCC cross-compiler targeting Windows x64/x86',                 version: '11.0',   installed: false, path: '/opt/uoc/tools/mingw-w64',      category: 'Cross-Compile' },
  { id: 'osxcross',     name: 'osxcross',          description: 'macOS cross-toolchain for Linux — Clang for Darwin targets',   version: '14.2',   installed: false, path: '/opt/uoc/tools/osxcross',       category: 'Cross-Compile' },
  // ── Build Systems ──────────────────────────────────────────────────────────
  { id: 'cmake',        name: 'CMake 3.28',        description: 'Cross-platform build system generator',                        version: '3.28.1', installed: true,  path: '/opt/uoc/tools/cmake',          category: 'Build System' },
  { id: 'make',         name: 'GNU Make 4.4',       description: 'Classic build automation',                                    version: '4.4',    installed: true,  path: '/opt/uoc/tools/make',           category: 'Build System' },
  { id: 'ninja',        name: 'Ninja 1.11',         description: 'Small, fast build system for large codebases',               version: '1.11.1', installed: true,  path: '/opt/uoc/tools/ninja',          category: 'Build System' },
  { id: 'meson',        name: 'Meson 1.3',          description: 'Fast, user-friendly build system',                           version: '1.3.2',  installed: true,  path: '/opt/uoc/tools/meson',          category: 'Build System' },
  { id: 'bazel',        name: 'Bazel',              description: 'Google polyglot build + test system',                        version: '7.0.0',  installed: false, path: '/opt/uoc/tools/bazel',          category: 'Build System' },
  { id: 'scons',        name: 'SCons',              description: 'Python-based build system (autoconf replacement)',            version: '4.5.2',  installed: false, path: '/opt/uoc/tools/scons',          category: 'Build System' },
  { id: 'xmake',        name: 'xmake',             description: 'Lua-based cross-platform build tool + package manager',       version: '2.8.6',  installed: false, path: '/opt/uoc/tools/xmake',          category: 'Build System' },
  { id: 'cargo',        name: 'cargo (Rust)',       description: 'Rust build system + package manager',                        version: '1.75.0', installed: false, path: '/opt/uoc/tools/cargo',          category: 'Build System' },
  // ── Package Managers (C/C++) ────────────────────────────────────────────
  { id: 'vcpkg',        name: 'vcpkg',             description: 'Microsoft C++ package manager — 2000+ libraries',             version: 'latest', installed: false, path: '/opt/uoc/tools/vcpkg',          category: 'Package Manager' },
  { id: 'conan',        name: 'Conan 2',           description: 'C/C++ dependency manager',                                   version: '2.1.0',  installed: false, path: '/opt/uoc/tools/conan',          category: 'Package Manager' },
  { id: 'brew',         name: 'Homebrew (Linux)',   description: 'macOS package manager ported to Linux (Linuxbrew)',          version: 'latest', installed: false, path: '/home/uoc/.linuxbrew',          category: 'Package Manager' },
  // ── Binary Analysis ────────────────────────────────────────────────────────
  { id: 'binutils',     name: 'GNU Binutils',       description: 'Binary tools: as, ld, ar, nm, strip, ranlib, strings, size', version: '2.41',   installed: true,  path: '/opt/uoc/tools/binutils',       category: 'Binary Tools' },
  { id: 'file',         name: 'file (magic)',        description: 'Determine file type via magic number detection',            version: '5.44',   installed: true,  path: '/usr/bin/file',                 category: 'Binary Tools' },
  { id: 'strings',      name: 'strings',            description: 'Extract printable strings from binary files',               version: '2.41',   installed: true,  path: '/usr/bin/strings',              category: 'Binary Tools' },
  { id: 'hexdump',      name: 'hexdump / xxd',      description: 'Hex viewer with ASCII display',                             version: 'util-linux-2.38', installed: true, path: '/usr/bin/hexdump',     category: 'Binary Tools' },
  { id: 'patchelf',     name: 'patchelf',           description: 'Modify ELF binary RPATH, interpreter, needed libs',         version: '0.18.0', installed: false, path: '/opt/uoc/tools/patchelf',       category: 'Binary Tools' },
  { id: 'upx',          name: 'UPX',               description: 'Ultimate binary compressor — ELF/PE/Mach-O packing',        version: '4.2.2',  installed: false, path: '/opt/uoc/tools/upx',            category: 'Binary Tools' },
  // ── Code Quality / Syntax Checkers ─────────────────────────────────────────
  { id: 'clangformat',  name: 'clang-format',       description: 'Auto code formatter for C/C++/Java/JavaScript/CS',          version: '17.0.6', installed: true,  path: '/opt/uoc/tools/clang-format',   category: 'Code Quality' },
  { id: 'clangtidy',    name: 'clang-tidy',         description: 'C++ linter and static analysis (clang-based)',              version: '17.0.6', installed: true,  path: '/opt/uoc/tools/clang-tidy',     category: 'Code Quality' },
  { id: 'cppcheck',     name: 'cppcheck',           description: 'Static analysis for C/C++',                                 version: '2.13.0', installed: false, path: '/opt/uoc/tools/cppcheck',       category: 'Code Quality' },
  { id: 'shellcheck',   name: 'ShellCheck',         description: 'Static analysis for Bash/Sh/Zsh/Ksh scripts',              version: '0.10.0', installed: false, path: '/opt/uoc/tools/shellcheck',     category: 'Code Quality' },
  { id: 'ruff',         name: 'ruff (Python)',      description: 'Ultra-fast Python linter + formatter (Rust-based)',         version: '0.3.0',  installed: false, path: '/opt/uoc/tools/ruff',           category: 'Code Quality' },
  { id: 'pylsp',        name: 'pylsp',             description: 'Python Language Server — linting + completion',              version: '1.9.0',  installed: false, path: '/opt/uoc/tools/pylsp',          category: 'LSP' },
  // ── Profiling ──────────────────────────────────────────────────────────────
  { id: 'gprof',        name: 'gprof',             description: 'GNU profiling — call graph, flat profile',                   version: '2.41',   installed: true,  path: '/opt/uoc/tools/gprof',          category: 'Profiler' },
  { id: 'perf',         name: 'perf',              description: 'Linux performance analysis — CPU cycles, cache misses',      version: '6.6',    installed: false, path: '/opt/uoc/tools/perf',           category: 'Profiler' },
  { id: 'heaptrack',    name: 'heaptrack',         description: 'Heap memory profiler for Linux',                            version: '1.4.0',  installed: false, path: '/opt/uoc/tools/heaptrack',      category: 'Profiler' },
  // ── WebAssembly ────────────────────────────────────────────────────────────
  { id: 'wasm_tools',   name: 'wasm-tools',        description: 'wat2wasm, wasm2wat, wasm-opt, wasm-validate',               version: '1.0.58', installed: true,  path: '/opt/uoc/tools/wasm-tools',     category: 'WebAssembly' },
  { id: 'emscripten',   name: 'Emscripten',        description: 'LLVM → WebAssembly toolchain (C/C++ → WASM)',              version: '3.1.50', installed: false, path: '/opt/uoc/tools/emscripten',     category: 'WebAssembly' },
  { id: 'wasmtime',     name: 'wasmtime',          description: 'WASI runtime for server-side WebAssembly',                 version: '18.0.0', installed: false, path: '/opt/uoc/tools/wasmtime',       category: 'WebAssembly' },
  { id: 'wasmer',       name: 'wasmer',            description: 'Universal WebAssembly runtime',                             version: '4.2.6',  installed: false, path: '/opt/uoc/tools/wasmer',         category: 'WebAssembly' },
  // ── LSP Servers ─────────────────────────────────────────────────────────────
  { id: 'clangd',       name: 'clangd',            description: 'LSP for C/C++/ObjC — completion, diagnostics, references',  version: '17.0.6', installed: true,  path: '/opt/uoc/tools/clangd',         category: 'LSP' },
  { id: 'rust_analyzer',name: 'rust-analyzer',     description: 'Rust Language Server — full IDE features',                 version: '2024.1', installed: false, path: '/opt/uoc/tools/rust-analyzer',  category: 'LSP' },
  { id: 'gopls',        name: 'gopls',             description: 'Go Language Server — official',                             version: '0.15.2', installed: false, path: '/opt/uoc/tools/gopls',          category: 'LSP' },
  { id: 'jdtls',        name: 'jdtls (Java)',      description: 'Eclipse Java Development Tools LSP',                       version: '1.30.1', installed: false, path: '/opt/uoc/tools/jdtls',          category: 'LSP' },
  { id: 'metals',       name: 'Metals (Scala)',    description: 'Scala language server — BSP + LSP',                        version: '1.2.2',  installed: false, path: '/opt/uoc/tools/metals',         category: 'LSP' },
  { id: 'hls',          name: 'HLS (Haskell)',     description: 'Haskell Language Server',                                   version: '2.6.0',  installed: false, path: '/opt/uoc/tools/hls',            category: 'LSP' },
  { id: 'zls',          name: 'ZLS (Zig)',         description: 'Zig Language Server',                                       version: '0.12.0', installed: false, path: '/opt/uoc/tools/zls',            category: 'LSP' },
  { id: 'ada_ls',       name: 'ALS (Ada)',         description: 'Ada Language Server — AdaCore official',                   version: '23.0',   installed: false, path: '/opt/uoc/tools/ada_language_server', category: 'LSP' },
];

export const COMPILE_MODES = [
  { id: 'auto'   as CompileMode, label: 'Auto',      description: 'Automatic detection of language, version, and optimal flags.', icon: 'auto-fix-high' },
  { id: 'semi'   as CompileMode, label: 'Semi-Auto', description: 'Auto-detects language but prompts for version and flags.',      icon: 'tune' },
  { id: 'manual' as CompileMode, label: 'Manual',    description: 'Full control over compiler binary, flags, and output format.',  icon: 'terminal' },
];

export const ARCH_TARGETS = [
  // Native / x86
  { id: 'native',             label: 'Native (Current)',          triple: 'native' },
  { id: 'x86_64-linux-musl',  label: 'amd64 Linux (musl)',        triple: 'x86_64-linux-musl' },
  { id: 'x86_64-linux-gnu',   label: 'amd64 Linux (glibc)',       triple: 'x86_64-linux-gnu' },
  { id: 'i686-linux-musl',    label: 'i686 Linux (32-bit)',       triple: 'i686-linux-musl' },
  // ARM
  { id: 'aarch64-linux-musl', label: 'arm64 Linux (musl)',        triple: 'aarch64-linux-musl' },
  { id: 'aarch64-linux-gnu',  label: 'arm64 Linux (glibc)',       triple: 'aarch64-linux-gnu' },
  { id: 'arm-linux-musleabihf',label: 'arm32 Linux (hf musl)',   triple: 'arm-linux-musleabihf' },
  { id: 'arm-linux-gnueabihf', label: 'arm32 Linux (hf glibc)',  triple: 'arm-linux-gnueabihf' },
  // RISC-V
  { id: 'riscv64-linux-musl', label: 'RISC-V 64 Linux',          triple: 'riscv64-linux-musl' },
  { id: 'riscv32-elf',        label: 'RISC-V 32 Bare Metal',     triple: 'riscv32-unknown-elf' },
  // MIPS
  { id: 'mips-linux-musl',    label: 'MIPS Linux',               triple: 'mips-linux-musl' },
  { id: 'mipsel-linux-musl',  label: 'MIPSEL Linux (LE)',        triple: 'mipsel-linux-musl' },
  // PowerPC
  { id: 'ppc64le-linux-musl', label: 'PowerPC64LE Linux',        triple: 'powerpc64le-linux-musl' },
  { id: 'ppc64-linux-musl',   label: 'PowerPC64 Linux',          triple: 'powerpc64-linux-musl' },
  // s390x / IBM
  { id: 's390x-linux-gnu',    label: 'IBM s390x Linux (z-Arch)',triple: 's390x-linux-gnu' },
  // Windows
  { id: 'x86_64-w64-mingw32', label: 'amd64 Windows (MinGW)',   triple: 'x86_64-w64-mingw32' },
  { id: 'i686-w64-mingw32',   label: 'i686 Windows (MinGW)',    triple: 'i686-w64-mingw32' },
  { id: 'aarch64-windows',    label: 'arm64 Windows',           triple: 'aarch64-pc-windows-msvc' },
  // macOS (cross)
  { id: 'x86_64-apple-darwin',label: 'amd64 macOS (osxcross)', triple: 'x86_64-apple-darwin' },
  { id: 'aarch64-apple-darwin',label: 'arm64 macOS (osxcross)',triple: 'aarch64-apple-darwin' },
  // WebAssembly
  { id: 'wasm32-unknown',     label: 'WebAssembly 32',           triple: 'wasm32-unknown-unknown' },
  { id: 'wasm32-wasi',        label: 'WebAssembly WASI',         triple: 'wasm32-wasi' },
  { id: 'wasm64-unknown',     label: 'WebAssembly 64',           triple: 'wasm64-unknown-unknown' },
  // Embedded
  { id: 'avr-unknown',        label: 'AVR (Arduino)',            triple: 'avr-unknown-unknown' },
  { id: 'thumbv7em-none-eabi',label: 'ARM Cortex-M4 (Bare)',    triple: 'thumbv7em-none-eabi' },
  { id: 'thumbv6m-none-eabi', label: 'ARM Cortex-M0 (Bare)',    triple: 'thumbv6m-none-eabi' },
  { id: 'thumbv8m-none-eabi', label: 'ARM Cortex-M33 (TrustZone)',triple: 'thumbv8m.main-none-eabi' },
  // Raspberry Pi
  { id: 'aarch64-rpi4',       label: 'Raspberry Pi 4/5 (arm64)',triple: 'aarch64-linux-gnu' },
  { id: 'arm-rpi-zero',       label: 'Raspberry Pi Zero (arm32)',triple: 'arm-linux-gnueabihf' },
  // FPGA targets
  { id: 'fpga-vhdl',          label: 'FPGA (VHDL/Verilog)',     triple: 'fpga-synthesis' },
  // Android
  { id: 'aarch64-android',    label: 'Android arm64 (NDK)',     triple: 'aarch64-linux-android' },
  { id: 'x86_64-android',     label: 'Android x86_64 (NDK)',   triple: 'x86_64-linux-android' },
];

export const OPTIMIZATION_FLAGS = [
  { id: 'O0', label: '-O0 (Debug)',        description: 'No optimization. Maximum debug information.' },
  { id: 'O1', label: '-O1 (Basic)',        description: 'Basic optimizations without code size trade-offs.' },
  { id: 'O2', label: '-O2 (Standard)',     description: 'Standard optimizations. Recommended for production.' },
  { id: 'O3', label: '-O3 (Aggressive)',   description: 'Aggressive optimizations including vectorization.' },
  { id: 'Os', label: '-Os (Size)',         description: 'Optimize for binary size.' },
  { id: 'Oz', label: '-Oz (Min Size)',     description: 'Minimize binary size (Clang only).' },
  { id: 'Og', label: '-Og (Debug-Opt)',   description: 'Debugging-friendly optimization.' },
  { id: 'Ofast', label: '-Ofast (Fast)',  description: 'Ignore strict standards for maximum speed.' },
];

export const LANGUAGE_CATEGORIES = [
  'All', 'Systems', 'Scripting', 'Shell', 'JVM', 'Functional',
  'Web', '.NET', 'Database', 'Scientific', 'Hardware', 'Embedded', 'Esoteric',
];

export const CRYPTO_METHODS = [
  { id: 'none',       label: 'None',         desc: 'No encryption — raw source export' },
  { id: 'base64',     label: 'Base64',       desc: 'Encode source as Base64 (not secure)' },
  { id: 'xor',        label: 'XOR Cipher',   desc: 'Simple XOR obfuscation with passphrase' },
  { id: 'aes256',     label: 'AES-256 CBC',  desc: 'Strong AES-256 encryption with password' },
  { id: 'aes256gcm',  label: 'AES-256 GCM',  desc: 'AES-256 authenticated encryption' },
  { id: 'chacha20',   label: 'ChaCha20-Poly1305', desc: 'Modern stream cipher encryption' },
  { id: 'obfuscate',  label: 'Obfuscate',    desc: 'Strip comments and rename symbols' },
];

export const GIT_HOSTS = [
  { id: 'github',    label: 'GitHub',    icon: 'code',    base: 'https://github.com' },
  { id: 'gitlab',    label: 'GitLab',    icon: 'storage', base: 'https://gitlab.com' },
  { id: 'bitbucket', label: 'Bitbucket', icon: 'folder',  base: 'https://bitbucket.org' },
  { id: 'forgejo',   label: 'Forgejo',   icon: 'hub',     base: 'https://codeberg.org' },
  { id: 'sourcehut', label: 'Sourcehut', icon: 'code',    base: 'https://sr.ht' },
  { id: 'gitea',     label: 'Gitea',     icon: 'storage', base: '' },
  { id: 'custom',    label: 'Custom',    icon: 'dns',     base: '' },
];

export const EXTERNAL_EDITORS = [
  { id: 'nano',      label: 'nano',       cmd: 'nano',      icon: 'edit' },
  { id: 'vim',       label: 'vim',        cmd: 'vim',       icon: 'terminal' },
  { id: 'neovim',    label: 'neovim',     cmd: 'nvim',      icon: 'terminal' },
  { id: 'emacs',     label: 'emacs',      cmd: 'emacs',     icon: 'terminal' },
  { id: 'micro',     label: 'micro',      cmd: 'micro',     icon: 'edit' },
  { id: 'helix',     label: 'helix',      cmd: 'hx',        icon: 'edit' },
  { id: 'kakoune',   label: 'kakoune',    cmd: 'kak',       icon: 'terminal' },
  { id: 'kate',      label: 'kate (KDE)', cmd: 'kate',      icon: 'window' },
  { id: 'gedit',     label: 'gedit (GNOME)', cmd: 'gedit',  icon: 'window' },
  { id: 'leafpad',   label: 'leafpad',    cmd: 'leafpad',   icon: 'window' },
  { id: 'mousepad',  label: 'mousepad',   cmd: 'mousepad',  icon: 'window' },
  { id: 'kwrite',    label: 'KWrite',     cmd: 'kwrite',    icon: 'window' },
  { id: 'geany',     label: 'Geany',      cmd: 'geany',     icon: 'window' },
  { id: 'sublime',   label: 'Sublime Text',cmd: 'subl',     icon: 'edit' },
  { id: 'code',      label: 'VS Code',    cmd: 'code',      icon: 'code' },
  { id: 'codium',    label: 'VSCodium',   cmd: 'codium',    icon: 'code' },
  { id: 'zed',       label: 'Zed',        cmd: 'zed',       icon: 'code' },
];

export const TEST_FRAMEWORKS: Record<string, string[]> = {
  c:          ['CUnit', 'Check', 'Unity', 'Criterion', 'cmocka', 'tau'],
  cpp:        ['Google Test', 'Catch2', 'Boost.Test', 'doctest', 'CppUTest'],
  python3:    ['pytest', 'unittest', 'nose2', 'doctest', 'hypothesis'],
  rust:       ['cargo test', 'criterion', 'quickcheck', 'proptest'],
  go:         ['go test', 'testify', 'gocheck', 'gomock'],
  java:       ['JUnit 5', 'TestNG', 'Mockito', 'AssertJ'],
  kotlin:     ['JUnit 5', 'Kotest', 'MockK'],
  javascript: ['Jest', 'Mocha', 'Vitest', 'Jasmine', 'Playwright'],
  typescript: ['Jest', 'Vitest', 'Mocha'],
  ruby:       ['RSpec', 'Minitest', 'Test::Unit'],
  haskell:    ['HUnit', 'QuickCheck', 'Hspec', 'Tasty'],
  scala:      ['ScalaTest', 'Specs2', 'MUnit'],
  ada:        ['AUnit', 'AWSTesting'],
  elixir:     ['ExUnit', 'StreamData'],
  erlang:     ['EUnit', 'Common Test'],
  ocaml:      ['OUnit', 'Alcotest', 'QCheck'],
  fsharp:     ['xUnit', 'NUnit', 'Expecto'],
};

// Build system options
export const BUILD_SYSTEMS = [
  { id: 'make',    label: 'GNU Makefile',     desc: 'Classic build automation — all C/C++ projects', icon: 'build' },
  { id: 'cmake',   label: 'CMake',            desc: 'Cross-platform generator → Makefile/Ninja', icon: 'settings' },
  { id: 'meson',   label: 'Meson',            desc: 'Modern fast build system', icon: 'flash-on' },
  { id: 'ninja',   label: 'Ninja',            desc: 'Build backend — fastest incremental builds', icon: 'bolt' },
  { id: 'bazel',   label: 'Bazel',            desc: 'Google polyglot build system', icon: 'cloud' },
  { id: 'cargo',   label: 'Cargo (Rust)',     desc: 'Rust build + package manager', icon: 'inventory' },
  { id: 'gradle',  label: 'Gradle (JVM)',     desc: 'JVM build automation (Kotlin DSL)', icon: 'code' },
  { id: 'maven',   label: 'Maven (Java)',     desc: 'Java project management + build', icon: 'code' },
  { id: 'sbt',     label: 'sbt (Scala)',      desc: 'Scala Build Tool', icon: 'code' },
  { id: 'stack',   label: 'Stack (Haskell)', desc: 'Haskell build + package manager', icon: 'layers' },
  { id: 'dune',    label: 'Dune (OCaml)',     desc: 'OCaml/ReasonML build system', icon: 'code' },
  { id: 'mix',     label: 'Mix (Elixir)',     desc: 'Elixir project management + build', icon: 'code' },
  { id: 'xmake',   label: 'xmake',           desc: 'Lua-based cross-platform build', icon: 'code' },
  { id: 'vcpkg',   label: 'vcpkg + CMake',   desc: 'Microsoft C++ deps + build', icon: 'extension' },
  { id: 'conan',   label: 'Conan + CMake',   desc: 'C/C++ package manager + CMake', icon: 'extension' },
];

// Output targets for build
export const OUTPUT_TARGETS = [
  { id: 'elf',         label: 'ELF Binary',          desc: 'Native Linux executable (ELF64)', icon: 'memory' },
  { id: 'static',      label: 'Static Binary',        desc: 'Static musl binary — zero dependencies', icon: 'lock' },
  { id: 'static-pie',  label: 'Static PIE',           desc: 'ASLR-compatible static position-independent', icon: 'security' },
  { id: 'shared',      label: 'Shared Library (.so)', desc: 'Dynamic library — .so / .a', icon: 'link' },
  { id: 'object',      label: 'Object File (.o)',      desc: 'Relocatable object code', icon: 'extension' },
  { id: 'asm',         label: 'Assembly (.s)',         desc: 'Human-readable assembly output', icon: 'code' },
  { id: 'llvmir',      label: 'LLVM IR (.ll)',         desc: 'LLVM intermediate representation', icon: 'article' },
  { id: 'deb',         label: 'Debian Package (.deb)',  desc: 'Installable .deb for Debian/Ubuntu', icon: 'inventory' },
  { id: 'rpm',         label: 'RPM Package (.rpm)',    desc: 'Red Hat/Fedora/openSUSE package', icon: 'inventory' },
  { id: 'appimage',    label: 'AppImage',             desc: 'Universal Linux portable app', icon: 'apps' },
  { id: 'flatpak',     label: 'Flatpak',              desc: 'Sandboxed cross-distro bundle', icon: 'layers' },
  { id: 'snap',        label: 'Snap',                 desc: 'Canonical snap package', icon: 'category' },
  { id: 'wasm',        label: 'WebAssembly (.wasm)',   desc: 'Browser/WASI WebAssembly module', icon: 'web' },
  { id: 'wasi',        label: 'WASM+WASI',            desc: 'Server-side WebAssembly with WASI', icon: 'dns' },
  { id: 'ndk-so',      label: 'Android NDK (.so)',    desc: 'JNI native library for Android', icon: 'android' },
  { id: 'ios-fw',      label: 'iOS Framework',        desc: 'arm64+x86_64 universal framework', icon: 'apple' },
  { id: 'pe',          label: 'Windows PE (.exe)',     desc: 'PE32+ Windows executable (cross)', icon: 'computer' },
];
