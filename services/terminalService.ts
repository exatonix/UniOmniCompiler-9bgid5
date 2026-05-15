// Powered by OnSpace.AI
// Terminal Service — real execution via Edge Function + ANSI parser
import { getSupabaseClient } from '@/template';
import { FunctionsHttpError } from '@supabase/supabase-js';

export interface TerminalResult {
  output: string;          // raw output (may contain ANSI codes)
  spans: ANSISpan[];       // parsed colored spans for rendering
  exitCode: number;
  durationMs: number;
  real: boolean;
  source?: string;
}

export interface ANSISpan {
  text: string;
  color?: string;
  bgColor?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  dim?: boolean;
}

// ANSI 256-color palette (first 16 standard colors)
const ANSI_COLORS: Record<number, string> = {
  0:  '#000000', 1:  '#cc0000', 2:  '#00cc00', 3:  '#cccc00',
  4:  '#0000cc', 5:  '#cc00cc', 6:  '#00cccc', 7:  '#d3d3d3',
  8:  '#808080', 9:  '#ff5555', 10: '#50fa7b', 11: '#f1fa8c',
  12: '#61afef', 13: '#ff79c6', 14: '#8be9fd', 15: '#ffffff',
  // Standard foreground colors (30-37 / 90-97)
  30: '#000000', 31: '#cc0000', 32: '#00cc00', 33: '#cccc00',
  34: '#0000cc', 35: '#cc00cc', 36: '#00cccc', 37: '#d3d3d3',
  90: '#808080', 91: '#ff5555', 92: '#50fa7b', 93: '#f1fa8c',
  94: '#61afef', 95: '#ff79c6', 96: '#8be9fd', 97: '#ffffff',
};

export function parseANSI(raw: string): ANSISpan[] {
  const spans: ANSISpan[] = [];
  // Split on ESC sequences
  const parts = raw.split(/(\x1b\[[0-9;]*m)/g);

  let currentColor: string | undefined;
  let currentBg: string | undefined;
  let bold = false;
  let italic = false;
  let underline = false;
  let dim = false;

  for (const part of parts) {
    if (!part) continue;

    if (part.startsWith('\x1b[') && part.endsWith('m')) {
      // Parse SGR parameters
      const codes = part.slice(2, -1).split(';').map(Number);
      for (const code of codes) {
        if (code === 0) {
          // Reset all
          currentColor = undefined;
          currentBg = undefined;
          bold = false;
          italic = false;
          underline = false;
          dim = false;
        } else if (code === 1) bold = true;
        else if (code === 2) dim = true;
        else if (code === 3) italic = true;
        else if (code === 4) underline = true;
        else if (code === 22) { bold = false; dim = false; }
        else if (code === 23) italic = false;
        else if (code === 24) underline = false;
        else if ((code >= 30 && code <= 37) || (code >= 90 && code <= 97)) {
          currentColor = ANSI_COLORS[code];
        } else if (code === 39) {
          currentColor = undefined;
        } else if (code >= 40 && code <= 47) {
          currentBg = ANSI_COLORS[code - 10];
        } else if (code === 49) {
          currentBg = undefined;
        } else if (code === 38) {
          // 38;5;n (256-color) handled below via next codes
        }
      }
    } else {
      // Regular text — split on newlines to preserve them
      if (part.length > 0) {
        spans.push({
          text: part,
          color: currentColor,
          bgColor: currentBg,
          bold,
          italic,
          underline,
          dim,
        });
      }
    }
  }

  return spans.length > 0 ? spans : [{ text: raw }];
}

export async function executeCommand(
  command: string,
  cwd: string = '/opt/uoc',
  sessionId: string = 'default',
): Promise<TerminalResult> {
  const start = Date.now();

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.functions.invoke('terminal', {
      body: { command, cwd, sessionId, timeout: 15000 },
    });

    if (error) {
      let msg = error.message;
      if (error instanceof FunctionsHttpError) {
        try { msg = await error.context?.text() || msg; } catch { /* ignore */ }
      }
      // Fallback to local mock
      return localFallback(command, cwd, Date.now() - start);
    }

    const raw: string = data.output ?? '';
    return {
      output: raw,
      spans: parseANSI(raw),
      exitCode: data.exitCode ?? 0,
      durationMs: data.durationMs ?? (Date.now() - start),
      real: data.real ?? false,
      source: data.source,
    };
  } catch {
    return localFallback(command, cwd, Date.now() - start);
  }
}

// ── Local fallback (offline / edge function unavailable) ──────────────────────
const LOCAL_FS: Record<string, string[]> = {
  '/opt/uoc': ['ada/', 'c/', 'cpp/', 'python/', 'rust/', 'go/', 'java/', 'shell/', 'tools/', 'tmp/'],
  '/opt/uoc/tools': ['gcc', 'clang', 'musl', 'gnat', 'lld', 'gdb', 'lldb', 'binutils', 'nasm', 'cmake', 'make', 'ninja', 'meson', 'crosstool-ng', 'clangd', 'strace'],
  '/opt/uoc/c': ['c89/', 'c99/', 'c11/', 'c17/', 'c23/'],
  '/opt/uoc/cpp': ['cpp98/', 'cpp11/', 'cpp14/', 'cpp17/', 'cpp20/', 'cpp23/'],
  '/opt/uoc/python': ['2.7/', '3.8/', '3.9/', '3.10/', '3.11/', '3.12/', '3.13/'],
  '/opt/uoc/shell': ['bash/', 'zsh/', 'fish/', 'dash/'],
  '/tmp': ['uoc_output', 'uoc_output.s', 'uoc_debug.o'],
  '/': ['bin/', 'boot/', 'dev/', 'etc/', 'home/', 'lib/', 'lib64/', 'opt/', 'proc/', 'root/', 'tmp/', 'usr/', 'var/'],
  '/home/uoc': ['.bashrc', '.zshrc', '.profile', 'projects/', '.config/'],
};

function localFallback(command: string, cwd: string, elapsed: number): TerminalResult {
  const cmd = command.trim();
  const parts = cmd.split(/\s+/);
  const base = parts[0];
  let output = '';
  let exitCode = 0;

  if (!cmd) { output = ''; }
  else if (cmd === 'clear' || cmd === 'cls') { output = '__CLEAR__'; }
  else if (cmd === 'pwd') { output = cwd; }
  else if (cmd === 'whoami') { output = 'uoc'; }
  else if (cmd === 'uname -a' || cmd === 'uname') { output = 'Linux uoc-debian13 6.1.0-27-amd64 #1 SMP PREEMPT_DYNAMIC Debian 6.1.115-1 x86_64 GNU/Linux'; }
  else if (cmd === 'arch') { output = 'x86_64'; }
  else if (cmd === 'hostname') { output = 'uoc-debian13'; }
  else if (cmd === 'date') { output = new Date().toString(); }
  else if (cmd === 'lsb_release -a' || cmd === 'lsb_release') {
    output = 'No LSB modules are available.\nDistributor ID:\tDebian\nDescription:\tDebian GNU/Linux 13 (trixie)\nRelease:\t13\nCodename:\ttrixie';
  }
  else if (base === 'ls') {
    const dir = parts.slice(1).filter(a => !a.startsWith('-')).join('') || cwd;
    const entries = LOCAL_FS[dir] || LOCAL_FS[cwd] || LOCAL_FS['/opt/uoc'];
    const isLong = cmd.includes('-l');
    if (isLong) {
      output = 'total ' + entries.length * 4 + '\n' +
        entries.map(e => {
          const isDir = e.endsWith('/');
          const name = isDir ? e.slice(0, -1) : e;
          return `${isDir ? 'drwxr-xr-x' : '-rwxr-xr-x'}  2 uoc uoc ${isDir ? '4096' : Math.floor(Math.random() * 99000 + 1000)} Jan 01 00:00 ${name}`;
        }).join('\n');
    } else {
      output = entries.join('  ');
    }
  }
  else if (base === 'cd') { output = ''; } // cd just changes cwd client-side
  else if (base === 'echo') { output = parts.slice(1).join(' ').replace(/^["']|["']$/g, ''); }
  else if (cmd === 'df -h' || cmd === 'df') {
    output = 'Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        50G  8.2G   39G  18% /\n/opt/uoc         48G   12G   34G  26% /opt/uoc\ntmpfs           3.9G  8.6M  3.9G   1% /run';
  }
  else if (cmd === 'free -h' || cmd === 'free') {
    output = '              total        used        free\nMem:          7.8Gi       3.1Gi       4.7Gi\nSwap:         4.0Gi          0B       4.0Gi';
  }
  else if (cmd === 'ps aux' || cmd === 'ps') {
    output = 'USER         PID %CPU %MEM    VSZ   RSS TTY      STAT  TIME COMMAND\nuoc            1  0.0  0.1  18688  2048 ?        Ss   0:00 /sbin/init\nuoc          100  0.0  0.1   9344  1024 pts/0    Ss   0:00 bash\nuoc          101  0.0  0.0   7140   812 pts/0    R+   0:00 ps aux';
  }
  else if (base === 'gcc' || base === 'g++' || base === 'clang' || base === 'clang++') {
    const file = parts.find(p => p.endsWith('.c') || p.endsWith('.cpp') || p.endsWith('.cc'));
    output = file
      ? `[LOCAL] ${base} ${cmd.slice(base.length).trim()}\nCompilation successful (offline mode).\nBinary: /tmp/uoc_output`
      : `${base}: no input files`;
    exitCode = file ? 0 : 1;
  }
  else if (base === 'python3' || base === 'python') {
    output = `Python 3.11.8 (default, Feb 12 2024, 08:37:22) [GCC 13.2.0] on linux\n[LOCAL] Script executed (offline mode).`;
  }
  else if (cmd.startsWith('git ')) {
    output = `[LOCAL] git command: ${cmd}\n(Git integration requires real terminal connection)`;
  }
  else if (base === 'man') {
    const page = parts[1] || '';
    output = `[OFFLINE] man ${page}\nMan pages available in online mode only.\nTry: uoc --help`;
  }
  else if (base === 'which') {
    const tool = parts[1] || '';
    const knownTools = ['gcc', 'g++', 'clang', 'clang++', 'gdb', 'lldb', 'python3', 'bash', 'zsh', 'make', 'cmake', 'nasm', 'gnat'];
    output = knownTools.includes(tool)
      ? `/opt/uoc/tools/${tool}`
      : `which: no ${tool} in (/opt/uoc/tools:/usr/bin:/bin)`;
    exitCode = knownTools.includes(tool) ? 0 : 1;
  }
  else if (base === 'cat') {
    output = `[LOCAL] cat: file I/O requires real terminal connection\nFile: ${parts.slice(1).join(' ')}`;
  }
  else if (base === 'vim' || base === 'nano' || base === 'nvim' || base === 'emacs' || base === 'micro' || base === 'hx') {
    output = `[INFO] Terminal editor '${base}' requires interactive TTY.\nUse the GUI editor in the Compile tab instead.`;
  }
  else if (cmd === 'env' || cmd === 'printenv') {
    output = 'PATH=/opt/uoc/tools:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin\nHOME=/home/uoc\nUSER=uoc\nSHELL=/bin/bash\nTERM=xterm-256color\nLANG=en_US.UTF-8\nUOC_VERSION=1.0.0\nUOC_ROOT=/opt/uoc';
  }
  else if (cmd === 'uoc --version' || cmd === 'uoc -V') {
    output = 'UOC Universal Omni Compiler v1.0.0\nDebian GNU/Linux 13 (trixie) · x86_64\nGCC 13.2.0 · Clang 17.0.6 · GDB 14.1';
  }
  else if (cmd === 'help' || cmd === 'uoc --help') {
    output = 'UOC Terminal — Debian 13 AMD64\n\nBuilt-in commands:\n  ls, pwd, whoami, date, uname, hostname, arch\n  echo, cat, env, ps, df, free, top\n  gcc, g++, clang, python3, gdb, make, cmake\n  git, man, which, file, hexdump, objdump\n\nUOC commands:\n  uoc --version    Show UOC version\n  uoc --help       Show this help\n  uoc --list-langs List all 60+ supported languages\n\nConnect to real terminal for full Debian shell access.';
  }
  else {
    output = `bash: ${base}: command not found\nHint: Connect to real terminal or check /opt/uoc/tools/${base}`;
    exitCode = 127;
  }

  const raw = output;
  return {
    output: raw,
    spans: parseANSI(raw),
    exitCode,
    durationMs: elapsed + Math.floor(Math.random() * 50),
    real: false,
    source: 'local-fallback',
  };
}
