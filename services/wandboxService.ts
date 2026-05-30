// UOC Wandbox Validator Service
// Fetches real compiler list from Wandbox API, caches locally, exposes availability status

import { LANGUAGES_ALL } from '@/constants/config';

export interface WandboxCompiler {
  name: string;
  language: string;
  displayName: string;
  version: string;
  compilerOptionRaw: boolean;
  runtimeOptionRaw: boolean;
  switches: unknown[];
}

export interface LangAvailability {
  langId: string;
  available: boolean;
  compiler?: string;
  version?: string;
  checkedAt: Date;
}

// Internal cache
let _cache: Map<string, LangAvailability> = new Map();
let _lastFetch: Date | null = null;
let _rawList: WandboxCompiler[] = [];
let _fetching = false;

// Wandbox lang-name → UOC lang-id mapping
const WAND_TO_UOC: Record<string, string[]> = {
  'C':                ['c'],
  'C++':              ['cpp'],
  'Ada':              ['ada'],
  'Python':           ['python3', 'python2'],
  'Rust':             ['rust'],
  'Go':               ['go'],
  'Java':             ['java'],
  'Kotlin':           ['kotlin'],
  'Scala':            ['scala'],
  'Haskell':          ['haskell'],
  'OCaml':            ['ocaml'],
  'Erlang':           ['erlang'],
  'Elixir':           ['elixir'],
  'F#':               ['fsharp'],
  'C#':               ['csharp'],
  'Swift':            ['swift'],
  'Ruby':             ['ruby'],
  'Perl':             ['perl'],
  'Lua':              ['lua'],
  'JavaScript':       ['javascript'],
  'TypeScript':       ['typescript'],
  'R':                ['r'],
  'PHP':              ['php'],
  'Pascal':           ['pascal'],
  'Nim':              ['nim'],
  'Crystal':          ['crystal'],
  'Common Lisp':      ['lisp'],
  'Scheme':           ['scheme'],
  'Racket':           ['racket'],
  'Prolog':           ['prolog'],
  'Bash script':      ['bash'],
  'SQL':              ['sql'],
  'Assembly':         ['assembly'],
  'D':                ['d'],
  'Groovy':           ['groovy'],
  'Clojure':          ['clojure'],
};

// Prebuilt known-available fallback (used offline)
const KNOWN_AVAILABLE = new Set([
  'c', 'cpp', 'ada', 'python3', 'rust', 'go', 'java', 'kotlin', 'scala',
  'haskell', 'ocaml', 'erlang', 'elixir', 'fsharp', 'csharp', 'swift', 'ruby',
  'perl', 'lua', 'javascript', 'typescript', 'r', 'php', 'pascal', 'nim',
  'crystal', 'lisp', 'scheme', 'racket', 'prolog', 'bash', 'sql', 'd',
  'groovy', 'clojure',
]);

export async function fetchWandboxCompilers(): Promise<WandboxCompiler[]> {
  if (_fetching) return _rawList;
  if (_lastFetch && Date.now() - _lastFetch.getTime() < 3600000) return _rawList; // 1h cache

  _fetching = true;
  try {
    const res = await fetch('https://wandbox.org/api/list.json', {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    _rawList = Array.isArray(data) ? data : [];
    _lastFetch = new Date();
    _buildCache();
    return _rawList;
  } catch {
    // Return known list if fetch fails
    _rawList = [];
    _lastFetch = new Date();
    _buildCacheFallback();
    return [];
  } finally {
    _fetching = false;
  }
}

function _buildCache() {
  _cache = new Map();
  const langToCompilers: Record<string, WandboxCompiler[]> = {};

  for (const wc of _rawList) {
    const key = wc.language ?? '';
    if (!langToCompilers[key]) langToCompilers[key] = [];
    langToCompilers[key].push(wc);
  }

  for (const [wandLang, uocIds] of Object.entries(WAND_TO_UOC)) {
    const compilers = langToCompilers[wandLang] ?? [];
    const best = compilers.find(c => !c.name.includes('head')) ?? compilers[0];
    for (const uocId of uocIds) {
      _cache.set(uocId, {
        langId: uocId,
        available: compilers.length > 0,
        compiler: best?.name,
        version: best?.version,
        checkedAt: new Date(),
      });
    }
  }

  // Fill remaining langs
  for (const lang of LANGUAGES_ALL) {
    if (!_cache.has(lang.id)) {
      _cache.set(lang.id, {
        langId: lang.id,
        available: KNOWN_AVAILABLE.has(lang.id),
        checkedAt: new Date(),
      });
    }
  }
}

function _buildCacheFallback() {
  _cache = new Map();
  for (const lang of LANGUAGES_ALL) {
    _cache.set(lang.id, {
      langId: lang.id,
      available: KNOWN_AVAILABLE.has(lang.id),
      checkedAt: new Date(),
    });
  }
}

export function getLangAvailability(langId: string): LangAvailability | undefined {
  return _cache.get(langId);
}

export function isLangAvailable(langId: string): boolean {
  const entry = _cache.get(langId);
  if (!entry) return KNOWN_AVAILABLE.has(langId);
  return entry.available;
}

export function getAvailabilityMap(): Map<string, LangAvailability> {
  return _cache;
}

export function getWandboxCompilers(langId: string): string[] {
  return _rawList
    .filter(c => {
      const wandLang = c.language ?? '';
      const uocIds = WAND_TO_UOC[wandLang] ?? [];
      return uocIds.includes(langId);
    })
    .map(c => c.name);
}

export function isCacheStale(): boolean {
  if (!_lastFetch) return true;
  return Date.now() - _lastFetch.getTime() > 3600000;
}

export function getCacheAge(): string {
  if (!_lastFetch) return 'not fetched';
  const ms = Date.now() - _lastFetch.getTime();
  if (ms < 60000) return `${Math.floor(ms / 1000)}s ago`;
  if (ms < 3600000) return `${Math.floor(ms / 60000)}m ago`;
  return `${Math.floor(ms / 3600000)}h ago`;
}
