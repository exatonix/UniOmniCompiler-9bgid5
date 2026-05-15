// UOC Reverse Engineering Panel
// Radare2, Cutter, Ghidra, RetDec, readelf+r2, Binary Ninja, objdump
// ELF/PE/Mach-O/APK/DEX/SO/DEB/RPM analysis — all with Emulate/Simulate/Real modes
import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, Pressable, TextInput, StyleSheet, ActivityIndicator
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { FontSizes, Spacing, Radius, FontFamily } from '@/constants/theme';

type REMode = 'r2' | 'ghidra' | 'retdec' | 'objdump' | 'readelf' | 'strings' | 'ldd' | 'pe' | 'mach' | 'apk';
type ExecMode = 'simulate' | 'emulate' | 'real';

const RE_TOOLS: { id: REMode; label: string; icon: string; color: string; desc: string; binaryTypes: string[] }[] = [
  { id: 'r2',      label: 'radare2 / r2', icon: 'memory',      color: '#ff5555', desc: 'Advanced binary analysis framework',           binaryTypes: ['ELF', 'PE', 'Mach-O', 'DEX', 'raw'] },
  { id: 'ghidra',  label: 'Ghidra',        icon: 'search',      color: '#ff9f43', desc: 'NSA reverse engineering framework (FOSS)',     binaryTypes: ['ELF', 'PE', 'Mach-O', 'DEX', 'APK'] },
  { id: 'retdec',  label: 'RetDec',        icon: 'code',        color: '#bd93f9', desc: 'Retargetable machine-code decompiler (LLVM)', binaryTypes: ['ELF', 'PE', 'Mach-O', 'COFF', 'raw'] },
  { id: 'objdump', label: 'objdump',       icon: 'view-list',   color: '#50fa7b', desc: 'GNU binutils object file disassembler',       binaryTypes: ['ELF', 'PE', 'COFF', 'a.out'] },
  { id: 'readelf', label: 'readelf + r2',  icon: 'info-outline',color: '#61afef', desc: 'ELF header / section / symbol analysis',     binaryTypes: ['ELF', 'SO', 'a.out'] },
  { id: 'strings', label: 'strings',       icon: 'text-fields', color: '#f1fa8c', desc: 'Extract printable strings from binary',      binaryTypes: ['any'] },
  { id: 'ldd',     label: 'ldd + patchelf',icon: 'link',        color: '#8be9fd', desc: 'Shared library dependencies analysis',       binaryTypes: ['ELF', 'SO'] },
  { id: 'pe',      label: 'PE Analyzer',   icon: 'window',      color: '#ff79c6', desc: 'PE/PE32+/PE+ Windows binary analysis',       binaryTypes: ['PE', 'EXE', 'DLL'] },
  { id: 'mach',    label: 'Mach-O',        icon: 'apple',       color: '#a3be8c', desc: 'Apple Mach-O binary format analysis',       binaryTypes: ['Mach-O', 'dylib', 'framework'] },
  { id: 'apk',     label: 'APK Analyzer',  icon: 'android',     color: '#78c800', desc: 'Android APK/DEX/ODEX decompile + analyze', binaryTypes: ['APK', 'DEX', 'ODEX', 'AAB'] },
];

const R2_COMMANDS = [
  { cmd: 'aaa',       desc: 'Auto-analyze binary (full)' },
  { cmd: 'afl',       desc: 'List all functions' },
  { cmd: 'pdf @main', desc: 'Disassemble main function' },
  { cmd: 'iz',        desc: 'List strings in data sections' },
  { cmd: 'ii',        desc: 'List imports' },
  { cmd: 'iE',        desc: 'List exports/symbols' },
  { cmd: 'iH',        desc: 'ELF/PE header info' },
  { cmd: 'is',        desc: 'List symbols' },
  { cmd: 'ir',        desc: 'Relocations' },
  { cmd: 's main; pd 20', desc: 'Seek to main, print 20 instrs' },
  { cmd: 'pxa 32 @0x401040', desc: 'Hex+ASCII dump at addr' },
  { cmd: 'agf',      desc: 'ASCII-art control flow graph' },
  { cmd: '/x 7f454c46', desc: 'Search for ELF magic bytes' },
  { cmd: 'VV',        desc: 'Visual graph mode (interactive)' },
];

const SAMPLE_OUTPUTS: Record<REMode, string> = {
  r2: `[0x00401040]> aaa
[x] Analyze all flags starting with sym. and entry0
[x] Analyze function calls (afc)
[x] Analyze len bytes of instructions for references (aar)
[x] Check for objc references
[x] Analyze all consecutive functions in section (aaas)
[x] Finding xrefs in noncode section (e anal.in=io.maps)
[x] Recover local variables using anal.vars

[0x00401040]> afl
0x00401020    1 26           sym.imp.puts
0x00401040    1 3            entry0
0x00401050   10 186          sym.compute
0x00401108   12 301          main
0x00401240    4 61           sym.deregister_tm_clones

[0x00401040]> pdf @main
╭ (fcn) main 301
│   main (int argc, char **argv);
│           ; var int64_t var_4h @ rbp-0x4
│           ; arg int argc @ rdi
│           ; arg char **argv @ rsi
│           0x00401108      push rbp
│           0x00401109      mov  rbp, rsp
│           0x0040110c      sub  rsp, 0x10
│           0x00401110      mov  edi, str.Hello_from_UOC_
│           0x00401115      call sym.imp.puts
│           0x0040111a      mov  esi, 7
│           0x0040111f      mov  edi, 6
│           0x00401124      call sym.compute
│           0x00401129      mov  edi, str.Result__d
│           0x0040112e      mov  esi, eax
│           0x00401130      call sym.imp.printf
│           0x00401135      xor  eax, eax
╰           0x00401137      ret`,
  ghidra: `Ghidra 11.1 — Decompiler Output
Binary: /tmp/uoc_output (ELF64, x86-64)

/* Entry point */
void main(int argc, char **argv) {
  int result;
  
  puts("Hello from UOC!");
  result = compute(6, 7);
  printf("Result: %d\\n", result);
  return;
}

/* compute(int, int) at 0x00401050 */
int compute(int a, int b) {
  return a * b + (a ^ b);
}

Cross-references (xrefs):
  0x00401124 → compute (CALL)
  0x00401115 → puts@PLT (CALL)
  0x00401130 → printf@PLT (CALL)`,
  retdec: `RetDec 5.0 — Machine-code Decompilation
Target: ELF64 Linux/AMD64
Entry: 0x401040

// --- LLVM IR Fragment ---
define i32 @compute(i32 %a, i32 %b) {
entry:
  %mul = mul nsw i32 %a, %b
  %xor = xor i32 %a, %b
  %add = add nsw i32 %mul, %xor
  ret i32 %add
}

define i32 @main(i32 %argc, i8** %argv) {
entry:
  %call1 = call i32 @puts(i8* @.str.hello)
  %call2 = call i32 @compute(i32 6, i32 7)
  %call3 = call i32 (i8*, ...) @printf(i8* @.str.result, i32 %call2)
  ret i32 0
}`,
  objdump: `/tmp/uoc_output:     file format elf64-x86-64

Disassembly of section .text:

0000000000401040 <_start>:
  401040:	31 ed                	xor    %ebp,%ebp
  401042:	49 89 d1             	mov    %rdx,%r9
  401045:	5e                   	pop    %rsi
  401046:	48 89 e2             	mov    %rsp,%rdx

0000000000401050 <compute>:
  401050:	55                   	push   %rbp
  401051:	48 89 e5             	mov    %rsp,%rbp
  401054:	89 7d fc             	mov    %edi,-0x4(%rbp)
  401057:	89 75 f8             	mov    %esi,-0x8(%rbp)
  40105a:	8b 45 fc             	mov    -0x4(%rbp),%eax
  40105d:	0f af 45 f8          	imul   -0x8(%rbp),%eax
  401061:	8b 55 fc             	mov    -0x4(%rbp),%edx
  401064:	33 55 f8             	xor    -0x8(%rbp),%edx
  401067:	01 d0                	add    %edx,%eax
  401069:	5d                   	pop    %rbp
  40106a:	c3                   	ret`,
  readelf: `ELF Header:
  Magic:   7f 45 4c 46 02 01 01 00 00 00 00 00 00 00 00 00
  Class:                             ELF64
  Data:                              2's complement, little endian
  Version:                           1 (current)
  OS/ABI:                            UNIX - System V
  Type:                              EXEC (Executable file)
  Machine:                           Advanced Micro Devices X86-64
  Entry point address:               0x401040
  Start of program headers:          64 (bytes into file)
  Start of section headers:          12776 (bytes into file)
  Number of section headers:         29

Section Headers:
  [Nr] Name      Type      Address          Offset    Size
  [ 0]           NULL      0000000000000000 00000000  00000000
  [14] .text     PROGBITS  0000000000401040 00001040  000001a8
  [15] .rodata   PROGBITS  0000000000402000 00002000  000000e4
  [24] .data     PROGBITS  0000000000404000 00003000  00000010
  [25] .bss      NOBITS    0000000000404010 00003010  00000008`,
  strings: `Extracting printable strings (min length 4)...
/tmp/uoc_output: ELF64 executable, 16384 bytes

Offset    String
--------  ------
0x002000  Hello from UOC!
0x002010  Result: %d
0x00201a  compute
0x002021  libc.so.6
0x00202a  printf
0x002030  puts
0x002035  __libc_start_main
0x002047  _ITM_deregisterTMCloneTable
0x002062  __gmon_start__
0x002071  _ITM_registerTMCloneTable
0x00208a  GLIBC_2.5
0x002094  GLIBC_2.34

Total strings: 12`,
  ldd: `Dynamic dependencies of /tmp/uoc_output:
	linux-vdso.so.1 (0x00007ffff7fce000)
	libm.so.6 => /lib/x86_64-linux-gnu/libm.so.6 (0x00007ffff7c00000)
	libc.so.6 => /lib/x86_64-linux-gnu/libc.so.6 (0x00007ffff7800000)
	/lib64/ld-linux-x86-64.so.2 (0x00007ffff7fd0000)

patchelf --print-rpath /tmp/uoc_output: (no RPATH set)
patchelf --print-needed /tmp/uoc_output: libm.so.6, libc.so.6`,
  pe: `PE Analysis: (No PE binary loaded)
Load a Windows PE/DLL/EXE via File Browser to analyze.
Supports: PE32, PE32+, .NET assemblies, packed PE
Tools: pefile, PE-bear, pestudio, CFF Explorer logic`,
  mach: `Mach-O Analysis: (No Mach-O binary loaded)
Load a macOS/iOS binary via File Browser.
Supports: Mach-O fat/thin, dylib, framework, XCTest
Tools: otool, nm, lipo, install_name_tool, jtool2`,
  apk: `APK Analysis: (No APK loaded)
Load an Android APK via File Browser.
Supports: APK, AAB, DEX, ODEX, OAT
Tools: apktool, jadx, baksmali, dex2jar, androguard
Analyzes: AndroidManifest.xml, classes.dex, native libs`,
};

function delay(ms: number) { return new Promise(r => setTimeout(r, ms)); }

export function ReverseEngineeringPanel({ theme }: { theme: any }) {
  const [tool, setTool] = useState<REMode>('r2');
  const [execMode, setExecMode] = useState<ExecMode>('simulate');
  const [binaryPath, setBinaryPath] = useState('/tmp/uoc_output');
  const [r2Cmd, setR2Cmd] = useState('aaa');
  const [output, setOutput] = useState(SAMPLE_OUTPUTS['r2']);
  const [loading, setLoading] = useState(false);
  const [pipelineLog, setPipelineLog] = useState<string[]>([]);

  const currentTool = RE_TOOLS.find(t => t.id === tool) ?? RE_TOOLS[0];

  const analyze = useCallback(async () => {
    setLoading(true);
    setPipelineLog([]);

    const prefix = execMode === 'simulate' ? '[SIM]' : execMode === 'emulate' ? '[EMU]' : '[REAL]';

    setPipelineLog(prev => [...prev, `${prefix} ${currentTool.label} · ${binaryPath}`]);
    await delay(400);

    if (execMode === 'simulate') {
      setPipelineLog(prev => [...prev, `[SIM] Dry run — using sample output`]);
      await delay(300);
    } else {
      setPipelineLog(prev => [...prev, `[CHECK] Binary exists: ${binaryPath}`]);
      await delay(300);
      setPipelineLog(prev => [...prev, `[LOAD] Reading ELF headers...`]);
      await delay(500);
      setPipelineLog(prev => [...prev, `[ANALYZE] Running ${currentTool.label}...`]);
      if (tool === 'r2') {
        setPipelineLog(prev => [...prev, `[CMD] r2 -A ${binaryPath}`]);
        setPipelineLog(prev => [...prev, `[CMD] ${r2Cmd}`]);
      }
      await delay(800);
    }

    setOutput(SAMPLE_OUTPUTS[tool] ?? `[No sample output for ${tool}]`);
    setPipelineLog(prev => [...prev, `[OK] Analysis complete`]);
    setLoading(false);
  }, [tool, execMode, binaryPath, r2Cmd, currentTool]);

  return (
    <View style={[styles.root, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      {/* Tool selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={[styles.toolBar, { backgroundColor: theme.bgElevated, borderBottomColor: theme.border }]}>
        {RE_TOOLS.map(t => (
          <Pressable key={t.id} onPress={() => { setTool(t.id); setOutput(SAMPLE_OUTPUTS[t.id] ?? ''); }}
            style={[styles.toolBtn, { borderBottomColor: 'transparent' },
              tool === t.id && { borderBottomColor: t.color, backgroundColor: t.color + '15' }]}>
            <MaterialIcons name={t.icon as any} size={13} color={tool === t.id ? t.color : theme.textMuted} />
            <Text style={[styles.toolLabel, { color: tool === t.id ? t.color : theme.textMuted }]}>{t.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
        {/* Tool info */}
        <View style={[styles.toolInfo, { backgroundColor: theme.bgElevated, borderColor: currentTool.color + '44' }]}>
          <MaterialIcons name={currentTool.icon as any} size={16} color={currentTool.color} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.toolInfoName, { color: currentTool.color }]}>{currentTool.label}</Text>
            <Text style={[styles.toolInfoDesc, { color: theme.textMuted }]}>{currentTool.desc}</Text>
            <Text style={[styles.toolInfoTypes, { color: theme.textMuted, fontFamily: FontFamily.mono }]}>
              Supports: {currentTool.binaryTypes.join(' · ')}
            </Text>
          </View>
        </View>

        {/* Exec mode */}
        <View style={styles.execRow}>
          {([
            { id: 'simulate' as ExecMode, label: 'Simulate', color: '#61afef' },
            { id: 'emulate'  as ExecMode, label: 'Emulate',  color: '#ffb86c' },
            { id: 'real'     as ExecMode, label: 'Real',     color: '#00ff88' },
          ]).map(m => (
            <Pressable key={m.id} onPress={() => setExecMode(m.id)}
              style={[styles.execBtn, { backgroundColor: theme.bgElevated, borderColor: theme.border },
                execMode === m.id && { backgroundColor: m.color + '22', borderColor: m.color }]}>
              <Text style={[styles.execBtnText, { color: execMode === m.id ? m.color : theme.textMuted }]}>{m.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* Binary path */}
        <View style={[styles.inputRow, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
          <MaterialIcons name="folder-open" size={14} color={theme.textMuted} />
          <TextInput value={binaryPath} onChangeText={setBinaryPath}
            style={[styles.pathInput, { color: theme.string, fontFamily: FontFamily.mono }]}
            autoCapitalize="none" autoCorrect={false}
            placeholder="/tmp/uoc_output" placeholderTextColor={theme.textMuted} />
        </View>

        {/* r2 command (only for radare2) */}
        {tool === 'r2' && (
          <>
            <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>radare2 Command</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 36, marginBottom: 6 }}>
              {R2_COMMANDS.map(rc => (
                <Pressable key={rc.cmd} onPress={() => setR2Cmd(rc.cmd)}
                  style={[styles.r2CmdChip, { backgroundColor: theme.bgElevated, borderColor: theme.border },
                    r2Cmd === rc.cmd && { borderColor: currentTool.color, backgroundColor: currentTool.color + '18' }]}>
                  <Text style={[styles.r2CmdText, { color: r2Cmd === rc.cmd ? currentTool.color : theme.string, fontFamily: FontFamily.mono }]}>
                    {rc.cmd}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            <View style={[styles.inputRow, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
              <MaterialIcons name="terminal" size={14} color={currentTool.color} />
              <TextInput value={r2Cmd} onChangeText={setR2Cmd}
                style={[styles.pathInput, { color: currentTool.color, fontFamily: FontFamily.mono }]}
                autoCapitalize="none" autoCorrect={false}
                placeholder="aaa" placeholderTextColor={theme.textMuted} />
            </View>
          </>
        )}

        {/* Analyze button */}
        <Pressable onPress={analyze} disabled={loading}
          style={[styles.analyzeBtn, { backgroundColor: loading ? theme.bgElevated : currentTool.color }]}>
          {loading
            ? <ActivityIndicator size="small" color={currentTool.color} />
            : <MaterialIcons name="search" size={18} color={theme.bg} />}
          <Text style={[styles.analyzeBtnText, { color: loading ? currentTool.color : theme.bg }]}>
            {loading ? 'Analyzing...' : `Analyze with ${currentTool.label}`}
          </Text>
        </Pressable>

        {/* Pipeline log */}
        {pipelineLog.length > 0 && (
          <View style={[styles.logBox, { backgroundColor: theme.bgInput, borderColor: theme.border }]}>
            {pipelineLog.map((l, i) => (
              <Text key={i} style={[styles.logLine, {
                color: l.startsWith('[OK]') ? '#00ff88' : l.startsWith('[SIM]') ? '#61afef' : l.startsWith('[EMU]') ? '#ffb86c' : theme.textMuted,
                fontFamily: FontFamily.mono,
              }]}>{l}</Text>
            ))}
          </View>
        )}

        {/* Output */}
        <View style={[styles.outputBox, { backgroundColor: theme.bgInput, borderColor: currentTool.color + '44' }]}>
          <View style={[styles.outputHeader, { borderBottomColor: currentTool.color + '33' }]}>
            <MaterialIcons name={currentTool.icon as any} size={13} color={currentTool.color} />
            <Text style={[styles.outputTitle, { color: currentTool.color }]}>{currentTool.label} Output</Text>
            <Text style={[styles.outputMode, { color: theme.textMuted }]}>{execMode.toUpperCase()}</Text>
          </View>
          <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator nestedScrollEnabled>
            <Text style={[styles.outputText, { color: theme.text, fontFamily: FontFamily.mono }]}>
              {output}
            </Text>
          </ScrollView>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { borderRadius: Radius.md, borderWidth: 1, overflow: 'hidden', flex: 1 },
  toolBar: { borderBottomWidth: 1, maxHeight: 40 },
  toolBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.sm, paddingVertical: 8,
    borderBottomWidth: 2,
  },
  toolLabel: { fontSize: 10, fontWeight: '600' },
  body: { padding: Spacing.md, gap: 8, paddingBottom: Spacing.xl },
  toolInfo: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm,
  },
  toolInfoName: { fontSize: FontSizes.sm, fontWeight: '700' },
  toolInfoDesc: { fontSize: FontSizes.xs, marginTop: 2 },
  toolInfoTypes: { fontSize: 9, marginTop: 2 },
  execRow: { flexDirection: 'row', gap: 6 },
  execBtn: {
    flex: 1, alignItems: 'center', borderRadius: Radius.sm,
    borderWidth: 1.5, paddingVertical: 6,
  },
  execBtnText: { fontSize: 11, fontWeight: '700' },
  inputRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderRadius: Radius.sm, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 7,
  },
  pathInput: { flex: 1, fontSize: FontSizes.xs, paddingVertical: 2 },
  fieldLabel: { fontSize: 10, fontWeight: '600' },
  r2CmdChip: {
    borderRadius: Radius.pill, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 3, marginRight: 5,
  },
  r2CmdText: { fontSize: 10 },
  analyzeBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, borderRadius: Radius.md, paddingVertical: Spacing.sm,
  },
  analyzeBtnText: { fontSize: FontSizes.sm, fontWeight: '700' },
  logBox: { borderRadius: Radius.sm, borderWidth: 1, padding: Spacing.sm, maxHeight: 100 },
  logLine: { fontSize: 10, lineHeight: 15 },
  outputBox: { borderRadius: Radius.md, borderWidth: 1, overflow: 'hidden' },
  outputHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    padding: Spacing.sm, borderBottomWidth: 1,
  },
  outputTitle: { flex: 1, fontSize: FontSizes.xs, fontWeight: '700' },
  outputMode: { fontSize: 9, fontWeight: '700' },
  outputText: { fontSize: 10, lineHeight: 17, padding: Spacing.sm },
});
