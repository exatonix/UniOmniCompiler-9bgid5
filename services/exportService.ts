// UOC Export Service — APK / DEB / Source download + real file export
import { Platform, Linking, Share } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';

// ── APK Download ─────────────────────────────────────────────────────────────
// Points to the OnSpace build download page or direct APK
export async function downloadAPK(): Promise<{ error: string | null }> {
  try {
    // OnSpace generates APK — link to download flow
    const APK_URL = 'https://onspace.ai/download/apk'; // Placeholder; real URL via OnSpace download
    const supported = await Linking.canOpenURL(APK_URL);
    if (supported) {
      await Linking.openURL(APK_URL);
      return { error: null };
    }
    return { error: 'Cannot open download URL on this device' };
  } catch (e: any) {
    return { error: e.message };
  }
}

// ── DEB Package Download ─────────────────────────────────────────────────────
export async function downloadDeb(): Promise<{ error: string | null }> {
  try {
    const DEB_URL = 'https://onspace.ai/download/deb';
    await Linking.openURL(DEB_URL);
    return { error: null };
  } catch (e: any) {
    return { error: e.message };
  }
}

// ── Source Code Export ───────────────────────────────────────────────────────
export async function exportSourceCode(opts: {
  sourceCode: string;
  language: string;
  filename?: string;
  includeProject?: boolean;
}): Promise<{ error: string | null; path?: string }> {
  const extMap: Record<string, string> = {
    c: 'c', cpp: 'cpp', ada: 'adb', python3: 'py', python2: 'py',
    rust: 'rs', go: 'go', java: 'java', kotlin: 'kt', scala: 'scala',
    bash: 'sh', javascript: 'js', typescript: 'ts', ruby: 'rb',
    perl: 'pl', lua: 'lua', r: 'R', php: 'php', haskell: 'hs',
    csharp: 'cs', swift: 'swift', ocaml: 'ml',
  };
  const ext = extMap[opts.language] ?? 'txt';
  const filename = opts.filename ?? `uoc_export.${ext}`;

  try {
    if (Platform.OS === 'web') {
      // Web: trigger download via share
      await Share.share({ message: opts.sourceCode, title: filename });
      return { error: null };
    }

    // Mobile: write to documents directory
    const dir = FileSystem.documentDirectory ?? FileSystem.cacheDirectory ?? '';
    const path = dir + filename;
    await FileSystem.writeAsStringAsync(path, opts.sourceCode, { encoding: FileSystem.EncodingType.UTF8 });

    // Share to allow saving to device
    await Share.share({ url: path, message: `UOC Source: ${filename}`, title: filename });
    return { error: null, path };
  } catch (e: any) {
    // Fallback: share as text
    try {
      await Share.share({ message: opts.sourceCode, title: filename });
      return { error: null };
    } catch (e2: any) {
      return { error: e2.message };
    }
  }
}

// ── Full Project Export (ZIP-like via JSON bundle) ───────────────────────────
export async function exportProjectBundle(opts: {
  sourceCode: string;
  language: string;
  languageName: string;
  version: string;
  optimization: string;
  archTarget: string;
  extraFlags: string;
  name?: string;
}): Promise<{ error: string | null }> {
  const bundle = {
    uoc_version: '1.0.0',
    exported_at: new Date().toISOString(),
    platform: 'Debian GNU/Linux 13 (trixie) amd64',
    project: {
      name: opts.name ?? `uoc_${opts.language}_project`,
      language: opts.language,
      language_name: opts.languageName,
      version: opts.version,
      optimization: opts.optimization,
      arch_target: opts.archTarget,
      extra_flags: opts.extraFlags,
    },
    files: [
      { path: `src/main.${_ext(opts.language)}`, content: opts.sourceCode },
      { path: 'build.sh', content: _buildScript(opts) },
      { path: 'Makefile', content: _makefile(opts) },
      { path: 'README.md', content: _readme(opts) },
    ],
    dependencies: _deps(opts.language),
  };

  const json = JSON.stringify(bundle, null, 2);
  const filename = `uoc_${opts.language}_${Date.now()}.uocproject`;

  try {
    const dir = FileSystem.documentDirectory ?? '';
    const path = dir + filename;
    await FileSystem.writeAsStringAsync(path, json, { encoding: FileSystem.EncodingType.UTF8 });
    await Share.share({ url: path, message: `UOC Project Bundle: ${filename}`, title: filename });
    return { error: null };
  } catch {
    try {
      await Share.share({ message: json, title: filename });
      return { error: null };
    } catch (e: any) {
      return { error: e.message };
    }
  }
}

// ── Import Project Bundle ────────────────────────────────────────────────────
export async function importProjectBundle(json: string): Promise<{
  sourceCode: string;
  language: string;
  languageName: string;
  version: string;
  optimization: string;
  archTarget: string;
  extraFlags: string;
  error: string | null;
}> {
  try {
    const bundle = JSON.parse(json);
    const mainFile = bundle.files?.find((f: any) => f.path?.startsWith('src/main'));
    return {
      sourceCode: mainFile?.content ?? '',
      language: bundle.project?.language ?? 'c',
      languageName: bundle.project?.language_name ?? 'C',
      version: bundle.project?.version ?? 'C17',
      optimization: bundle.project?.optimization ?? 'O2',
      archTarget: bundle.project?.arch_target ?? 'native',
      extraFlags: bundle.project?.extra_flags ?? '',
      error: null,
    };
  } catch (e: any) {
    return { sourceCode: '', language: 'c', languageName: 'C', version: 'C17', optimization: 'O2', archTarget: 'native', extraFlags: '', error: e.message };
  }
}

// ── Snippets Backup / Restore ────────────────────────────────────────────────
const SNIPPETS_BACKUP_KEY = 'uoc_snippets_backup_v1';

export async function backupSnippetsLocally(snippetsJson: string): Promise<{ error: string | null }> {
  try {
    const backup = { backed_up_at: new Date().toISOString(), data: JSON.parse(snippetsJson) };
    await AsyncStorage.setItem(SNIPPETS_BACKUP_KEY, JSON.stringify(backup));
    return { error: null };
  } catch (e: any) {
    return { error: e.message };
  }
}

export async function restoreSnippetsLocally(): Promise<{ data: string | null; error: string | null }> {
  try {
    const raw = await AsyncStorage.getItem(SNIPPETS_BACKUP_KEY);
    if (!raw) return { data: null, error: 'No local backup found' };
    const backup = JSON.parse(raw);
    return { data: JSON.stringify(backup.data), error: null };
  } catch (e: any) {
    return { data: null, error: e.message };
  }
}

// ── Android SAF File Picker (via expo-document-picker fallback) ──────────────
export async function pickFileAndRead(): Promise<{ content: string; filename: string; error: string | null }> {
  try {
    // Try document picker
    const DocumentPicker = require('expo-document-picker');
    const result = await DocumentPicker.getDocumentAsync({
      type: ['text/plain', 'text/x-c', 'text/x-c++', 'application/json', '*/*'],
      copyToCacheDirectory: true,
    });
    if (result.canceled || !result.assets?.[0]) {
      return { content: '', filename: '', error: 'No file selected' };
    }
    const asset = result.assets[0];
    const content = await FileSystem.readAsStringAsync(asset.uri, { encoding: FileSystem.EncodingType.UTF8 });
    return { content, filename: asset.name ?? 'unknown', error: null };
  } catch (e: any) {
    return { content: '', filename: '', error: `File picker unavailable: ${e.message}` };
  }
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function _ext(lang: string): string {
  const m: Record<string, string> = { c: 'c', cpp: 'cpp', ada: 'adb', python3: 'py', rust: 'rs', go: 'go', java: 'java', kotlin: 'kt', bash: 'sh', javascript: 'js', typescript: 'ts', haskell: 'hs', csharp: 'cs', swift: 'swift' };
  return m[lang] ?? lang;
}

function _buildScript(opts: any): string {
  const m: Record<string, string> = {
    c: `#!/bin/bash\ngcc -std=c17 -${opts.optimization} -Wall ${opts.extraFlags} -o build/main src/main.c\necho "Build OK: build/main"`,
    cpp: `#!/bin/bash\ng++ -std=c++17 -${opts.optimization} -Wall ${opts.extraFlags} -o build/main src/main.cpp\necho "Build OK: build/main"`,
    python3: `#!/bin/bash\npython3 src/main.py\necho "Run OK"`,
    rust: `#!/bin/bash\nrustc -C opt-level=${opts.optimization.replace('O', '')} ${opts.extraFlags} -o build/main src/main.rs\necho "Build OK: build/main"`,
    go: `#!/bin/bash\ngo build -o build/main ./src/\necho "Build OK: build/main"`,
    java: `#!/bin/bash\njavac -d build src/main.java\necho "Build OK: build/"`,
  };
  return m[opts.language] ?? `#!/bin/bash\necho "Build for ${opts.language} not configured"`;
}

function _makefile(opts: any): string {
  return `# UOC Makefile — ${opts.language_name ?? opts.language} ${opts.version}\n# Generated by UOC v1.0.0\n\nCC = ${opts.language === 'cpp' ? 'g++' : opts.language === 'rust' ? 'rustc' : 'gcc'}\nCFLAGS = -${opts.optimization} -Wall ${opts.extraFlags}\nSRC = src/main.${_ext(opts.language)}\nOUT = build/main\n\nall: $(OUT)\n\n$(OUT): $(SRC)\n\t$(CC) $(CFLAGS) -o $(OUT) $(SRC)\n\nclean:\n\trm -f $(OUT)\n\nrun: $(OUT)\n\t./$(OUT)\n\n.PHONY: all clean run\n`;
}

function _readme(opts: any): string {
  return `# UOC Project — ${opts.language_name ?? opts.language}\n\nGenerated by **UniOmniCompiler (UOC) v1.0.0**\n\n## Build\n\`\`\`bash\nbash build.sh\n# or\nmake\n\`\`\`\n\n## Requirements\n- ${opts.language === 'c' || opts.language === 'cpp' ? 'GCC 13+ / Clang 17+' : opts.language === 'rust' ? 'rustc 1.76+' : opts.language === 'python3' ? 'Python 3.11+' : opts.language === 'go' ? 'Go 1.21+' : opts.language === 'java' ? 'OpenJDK 21+' : 'See language docs'}\n- Target: ${opts.archTarget ?? 'native'}\n- Optimization: -${opts.optimization ?? 'O2'}\n\n## License\nProprietary — All Rights Reserved\n`;
}

function _deps(lang: string): Record<string, string> {
  const m: Record<string, Record<string, string>> = {
    c: { gcc: '>= 13.2.0', musl: '>= 1.2.4', glibc: '>= 2.37' },
    cpp: { 'g++': '>= 13.2.0', 'libstdc++': '>= 13' },
    python3: { python3: '>= 3.11' },
    rust: { rustc: '>= 1.76.0', cargo: '>= 1.76.0' },
    go: { go: '>= 1.21' },
    java: { openjdk: '>= 21' },
    kotlin: { kotlin: '>= 2.0', jvm: '>= 21' },
  };
  return m[lang] ?? {};
}
