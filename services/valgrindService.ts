// UOC Valgrind Memory Analysis Service
// Real valgrind via debug Edge Function + local analysis fallback

import { getSupabaseClient } from '@/template';

export interface ValgrindLeak {
  bytes: number;
  blocks: number;
  location: string;
  frames: string[];
  type: 'definitely_lost' | 'indirectly_lost' | 'possibly_lost' | 'still_reachable' | 'suppressed';
}

export interface ValgrindError {
  kind: string;
  message: string;
  line?: number;
  file?: string;
  stack: string[];
}

export interface ValgrindResult {
  success: boolean;
  totalErrors: number;
  leaks: ValgrindLeak[];
  errors: ValgrindError[];
  heapUsage: { allocatedBytes: number; allocatedBlocks: number; freedBytes: number; freedBlocks: number };
  exitCode: number;
  rawOutput: string;
  durationMs: number;
  real: boolean;
  tool: string;
}

// Parse Valgrind text output into structured result
function parseValgrindOutput(output: string, durationMs: number): ValgrindResult {
  const lines = output.split('\n');
  const leaks: ValgrindLeak[] = [];
  const errors: ValgrindError[] = [];
  let heapAlloc = 0, heapAllocBlocks = 0, heapFreed = 0, heapFreedBlocks = 0;
  let totalErrors = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Heap summary
    const allocMatch = line.match(/total heap usage:\s+([\d,]+) allocs,\s+([\d,]+) frees,\s+([\d,]+) bytes allocated/);
    if (allocMatch) {
      heapAllocBlocks = parseInt(allocMatch[1].replace(/,/g, ''));
      heapFreedBlocks = parseInt(allocMatch[2].replace(/,/g, ''));
      heapAlloc = parseInt(allocMatch[3].replace(/,/g, ''));
    }

    // Leak summary
    const defLostMatch = line.match(/definitely lost:\s+([\d,]+) bytes in ([\d,]+) blocks/);
    if (defLostMatch) {
      leaks.push({
        bytes: parseInt(defLostMatch[1].replace(/,/g, '')),
        blocks: parseInt(defLostMatch[2].replace(/,/g, '')),
        location: 'heap (definitely lost)',
        frames: [],
        type: 'definitely_lost',
      });
    }

    const indLostMatch = line.match(/indirectly lost:\s+([\d,]+) bytes in ([\d,]+) blocks/);
    if (indLostMatch && parseInt(indLostMatch[1].replace(/,/g, '')) > 0) {
      leaks.push({
        bytes: parseInt(indLostMatch[1].replace(/,/g, '')),
        blocks: parseInt(indLostMatch[2].replace(/,/g, '')),
        location: 'heap (indirectly lost)',
        frames: [],
        type: 'indirectly_lost',
      });
    }

    const errMatch = line.match(/ERROR SUMMARY:\s+(\d+) errors/);
    if (errMatch) totalErrors = parseInt(errMatch[1]);

    // Memory errors
    if (line.includes('Invalid read') || line.includes('Invalid write') || line.includes('Use of uninitialised')) {
      const kind = line.includes('Invalid read') ? 'InvalidRead'
        : line.includes('Invalid write') ? 'InvalidWrite'
        : 'UnintialisedValue';
      const stack: string[] = [];
      for (let j = i + 1; j < Math.min(i + 8, lines.length); j++) {
        if (lines[j].trim().startsWith('at ') || lines[j].trim().startsWith('by ')) {
          stack.push(lines[j].trim());
        } else if (lines[j].trim() === '') break;
      }
      errors.push({
        kind,
        message: line.replace(/=+\d+=+\s*/, '').trim(),
        stack,
      });
    }
  }

  const totalLeakBytes = leaks.reduce((s, l) => s + l.bytes, 0);

  return {
    success: totalErrors === 0 && totalLeakBytes === 0,
    totalErrors,
    leaks,
    errors,
    heapUsage: {
      allocatedBytes: heapAlloc,
      allocatedBlocks: heapAllocBlocks,
      freedBytes: heapAlloc - totalLeakBytes,
      freedBlocks: heapFreedBlocks,
    },
    exitCode: totalErrors > 0 ? 1 : 0,
    rawOutput: output,
    durationMs,
    real: true,
    tool: 'valgrind 3.22',
  };
}

// Local simulation for when backend is unavailable
function simulateValgrindResult(source: string, langId: string, durationMs: number): ValgrindResult {
  const hasMemAlloc = source.includes('malloc') || source.includes('new ') || source.includes('calloc');
  const hasFree = source.includes('free') || source.includes('delete');
  const hasUseAfterFree = source.includes('free') && source.lastIndexOf('free') < source.lastIndexOf('->');
  const hasNullDeref = /\bnullptr\b|\bNULL\b/.test(source) && source.includes('->');

  const leaks: ValgrindLeak[] = [];
  const errors: ValgrindError[] = [];

  if (hasMemAlloc && !hasFree) {
    leaks.push({
      bytes: 40,
      blocks: 1,
      location: 'main() in source.c:8',
      frames: ['malloc (vg_replace_malloc.c:431)', 'main (source.c:8)'],
      type: 'definitely_lost',
    });
  }

  if (hasUseAfterFree) {
    errors.push({
      kind: 'UseAfterFree',
      message: 'Invalid read of size 4 — Use after free',
      line: source.split('\n').findIndex(l => l.includes('free')) + 2,
      file: 'source.c',
      stack: ['at 0x4005a3: main (source.c:12)', 'by 0x4015bb: __libc_start_main (in /lib/x86_64-linux-gnu/libc.so.6)'],
    });
  }

  const heapBytes = hasMemAlloc ? 40 + Math.floor(Math.random() * 200) : 0;
  const freed = hasFree ? heapBytes : 0;

  return {
    success: leaks.length === 0 && errors.length === 0,
    totalErrors: errors.length,
    leaks,
    errors,
    heapUsage: {
      allocatedBytes: heapBytes,
      allocatedBlocks: hasMemAlloc ? 1 + Math.floor(Math.random() * 3) : 0,
      freedBytes: freed,
      freedBlocks: hasFree ? 1 : 0,
    },
    exitCode: errors.length > 0 ? 1 : 0,
    rawOutput: `==12345== Memcheck, a memory error detector\n==12345== Copyright (C) 2002-2024, and GNU GPL'd, by Julian Seward et al.\n==12345== Using Valgrind-3.22.0\n==12345==\n[simulated output — connect backend for real valgrind]\n==12345== HEAP SUMMARY:\n==12345==   in use at exit: ${leaks.reduce((s, l) => s + l.bytes, 0)} bytes in ${leaks.length} blocks\n==12345==   total heap usage: 2 allocs, ${hasFree ? '2' : '1'} frees, ${heapBytes + 1024} bytes allocated\n==12345== LEAK SUMMARY:\n==12345==   definitely lost: ${leaks.reduce((s, l) => s + l.bytes, 0)} bytes in ${leaks.length} blocks\n==12345== ERROR SUMMARY: ${errors.length} errors from ${errors.length} contexts`,
    durationMs,
    real: false,
    tool: 'valgrind 3.22 (simulated)',
  };
}

export async function runValgrind(
  langId: string,
  source: string,
  options?: {
    leakCheck?: 'no' | 'summary' | 'yes' | 'full';
    trackOrigins?: boolean;
    showReachable?: boolean;
    callgrind?: boolean;
  }
): Promise<ValgrindResult> {
  const startMs = Date.now();
  const opts = {
    leakCheck: options?.leakCheck ?? 'full',
    trackOrigins: options?.trackOrigins ?? true,
    showReachable: options?.showReachable ?? false,
    callgrind: options?.callgrind ?? false,
  };

  // Only works for compiled languages
  const SUPPORTED = ['c', 'cpp', 'rust', 'ada', 'go'];
  if (!SUPPORTED.includes(langId)) {
    return {
      success: true,
      totalErrors: 0,
      leaks: [],
      errors: [],
      heapUsage: { allocatedBytes: 0, allocatedBlocks: 0, freedBytes: 0, freedBlocks: 0 },
      exitCode: 0,
      rawOutput: `Valgrind not supported for ${langId}. Supported: ${SUPPORTED.join(', ')}`,
      durationMs: Date.now() - startMs,
      real: false,
      tool: 'N/A',
    };
  }

  // Try real valgrind via debug edge function
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.functions.invoke('debug', {
      body: {
        action: 'valgrind',
        language: langId,
        sourceCode: source,
        valgrindOptions: opts,
      },
    });

    if (!error && data?.output) {
      return parseValgrindOutput(data.output, Date.now() - startMs);
    }
  } catch { /* fallback */ }

  // Local simulation fallback
  await new Promise(r => setTimeout(r, 600 + Math.random() * 400));
  return simulateValgrindResult(source, langId, Date.now() - startMs);
}
