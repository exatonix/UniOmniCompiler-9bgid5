// Powered by OnSpace.AI
// Test Runner — multi-language test execution panel
import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, Pressable, TextInput, StyleSheet, ActivityIndicator
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, Radius, FontFamily } from '@/constants/theme';
import { TEST_FRAMEWORKS } from '@/constants/config';

export interface TestCase {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'pass' | 'fail' | 'skip';
  durationMs?: number;
  output?: string;
  error?: string;
}

interface Props {
  language: string;
  sourceCode: string;
  theme: any;
}

const MOCK_TESTS: Record<string, TestCase[]> = {
  c: [
    { id: 't1', name: 'test_addition',       status: 'pending' },
    { id: 't2', name: 'test_subtraction',    status: 'pending' },
    { id: 't3', name: 'test_null_ptr',       status: 'pending' },
    { id: 't4', name: 'test_buffer_bounds',  status: 'pending' },
    { id: 't5', name: 'test_malloc_free',    status: 'pending' },
  ],
  cpp: [
    { id: 't1', name: 'TestVectorPush',      status: 'pending' },
    { id: 't2', name: 'TestSortAlgorithm',   status: 'pending' },
    { id: 't3', name: 'TestStringFormat',    status: 'pending' },
    { id: 't4', name: 'TestExceptionCatch',  status: 'pending' },
  ],
  python3: [
    { id: 't1', name: 'test_greeting',       status: 'pending' },
    { id: 't2', name: 'test_list_evens',     status: 'pending' },
    { id: 't3', name: 'test_type_hints',     status: 'pending' },
    { id: 't4', name: 'test_edge_cases',     status: 'pending' },
  ],
  rust: [
    { id: 't1', name: 'test_sum_range',      status: 'pending' },
    { id: 't2', name: 'test_ownership',      status: 'pending' },
    { id: 't3', name: 'test_borrow_check',   status: 'pending' },
  ],
  default: [
    { id: 't1', name: 'test_main',           status: 'pending' },
    { id: 't2', name: 'test_output',         status: 'pending' },
    { id: 't3', name: 'test_exit_code',      status: 'pending' },
  ],
};

async function runMockTests(cases: TestCase[]): Promise<TestCase[]> {
  const results: TestCase[] = [];
  for (const tc of cases) {
    await new Promise(r => setTimeout(r, 200 + Math.random() * 400));
    const pass = Math.random() > 0.25;
    results.push({
      ...tc,
      status: pass ? 'pass' : 'fail',
      durationMs: Math.floor(10 + Math.random() * 90),
      output: pass ? `[PASS] ${tc.name} — assertion ok` : undefined,
      error: pass ? undefined : `[FAIL] ${tc.name}: expected 42 got ${Math.floor(Math.random()*100)}`,
    });
  }
  return results;
}

export function TestRunner({ language, sourceCode, theme }: Props) {
  const [framework, setFramework] = useState<string>(
    (TEST_FRAMEWORKS[language] ?? TEST_FRAMEWORKS['c'])[0]
  );
  const [tests, setTests] = useState<TestCase[]>([]);
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [filter, setFilter] = useState<'all'|'pass'|'fail'>('all');
  const [customTest, setCustomTest] = useState('');

  const frameworks = TEST_FRAMEWORKS[language] ?? TEST_FRAMEWORKS['c'];

  const runTests = useCallback(async () => {
    setRunning(true);
    setLog([]);
    const initial = (MOCK_TESTS[language] ?? MOCK_TESTS['default']).map(t => ({ ...t, status: 'running' as const }));
    setTests(initial);
    setLog([`[RUN ] ${framework} test runner starting...`, `[INFO] Language: ${language}`]);

    const result = await runMockTests(initial);
    setTests(result);
    const passed = result.filter(t => t.status === 'pass').length;
    const failed = result.filter(t => t.status === 'fail').length;
    setLog(prev => [
      ...prev,
      ...result.map(t => t.status === 'pass'
        ? `[PASS] ${t.name} (${t.durationMs}ms)`
        : `[FAIL] ${t.name} — ${t.error}`),
      '',
      `[DONE] ${passed}/${result.length} passed, ${failed} failed`,
      `[TIME] ${result.reduce((a, t) => a + (t.durationMs ?? 0), 0)}ms total`,
    ]);
    setRunning(false);
  }, [language, framework]);

  const passed  = tests.filter(t => t.status === 'pass').length;
  const failed  = tests.filter(t => t.status === 'fail').length;
  const pending = tests.filter(t => t.status === 'pending' || t.status === 'running').length;
  const total   = tests.length;

  const filtered = filter === 'all' ? tests
    : filter === 'pass' ? tests.filter(t => t.status === 'pass')
    : tests.filter(t => t.status === 'fail');

  const statusColor = (s: TestCase['status']) => {
    if (s === 'pass')    return theme.primary;
    if (s === 'fail')    return theme.error;
    if (s === 'running') return theme.warning;
    return theme.textMuted;
  };
  const statusIcon = (s: TestCase['status']) => {
    if (s === 'pass')    return 'check-circle';
    if (s === 'fail')    return 'cancel';
    if (s === 'running') return 'hourglass-empty';
    if (s === 'skip')    return 'skip-next';
    return 'radio-button-unchecked';
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.bgElevated, borderBottomColor: theme.border }]}>
        <MaterialIcons name="science" size={16} color={theme.secondary} />
        <Text style={[styles.title, { color: theme.secondary }]}>Test Runner</Text>
        {total > 0 && (
          <View style={styles.statsRow}>
            <Text style={[styles.stat, { color: theme.primary }]}>{passed}✓</Text>
            <Text style={[styles.stat, { color: theme.error }]}>{failed}✗</Text>
            <Text style={[styles.stat, { color: theme.textMuted }]}>{pending}…</Text>
          </View>
        )}
      </View>

      {/* Framework picker */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={[styles.fwBar, { borderBottomColor: theme.border }]}>
        {frameworks.map(fw => (
          <Pressable key={fw} onPress={() => setFramework(fw)}
            style={[styles.fwChip,
              { backgroundColor: theme.bgElevated, borderColor: theme.border },
              fw === framework && { borderColor: theme.secondary, backgroundColor: theme.secondary + '22' }]}>
            <Text style={[styles.fwText, { color: fw === framework ? theme.secondary : theme.textMuted }]}>{fw}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Custom test input */}
      <View style={[styles.customRow, { borderBottomColor: theme.border }]}>
        <TextInput
          value={customTest}
          onChangeText={setCustomTest}
          placeholder="Add test name (optional)..."
          placeholderTextColor={theme.textMuted}
          style={[styles.customInput, { color: theme.text, backgroundColor: theme.bgElevated, borderColor: theme.border, fontFamily: FontFamily.mono }]}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      {/* Filter + Run button */}
      <View style={styles.actionsRow}>
        {['all','pass','fail'].map(f => (
          <Pressable key={f} onPress={() => setFilter(f as any)}
            style={[styles.filterBtn, filter === f && { backgroundColor: theme.primary + '22', borderColor: theme.primary }]}>
            <Text style={[styles.filterText, { color: filter === f ? theme.primary : theme.textMuted }]}>{f}</Text>
          </Pressable>
        ))}
        <Pressable onPress={runTests} disabled={running}
          style={[styles.runBtn, { backgroundColor: running ? theme.bgElevated : theme.primary }]}>
          {running
            ? <ActivityIndicator size="small" color={theme.primary} />
            : <MaterialIcons name="play-circle-filled" size={16} color={theme.bg} />}
          <Text style={[styles.runBtnText, { color: running ? theme.primary : theme.bg }]}>
            {running ? 'Running...' : 'Run Tests'}
          </Text>
        </Pressable>
      </View>

      {/* Test list */}
      {filtered.length > 0 && (
        <ScrollView style={styles.testList} showsVerticalScrollIndicator={false}>
          {filtered.map(tc => (
            <View key={tc.id} style={[styles.testRow, { borderBottomColor: theme.border + '44' }]}>
              <MaterialIcons name={statusIcon(tc.status) as any} size={16} color={statusColor(tc.status)} />
              <View style={styles.testInfo}>
                <Text style={[styles.testName, { color: theme.text, fontFamily: FontFamily.mono }]}>{tc.name}</Text>
                {tc.error && <Text style={[styles.testError, { color: theme.error }]}>{tc.error}</Text>}
              </View>
              {tc.durationMs != null && (
                <Text style={[styles.testDuration, { color: theme.textMuted }]}>{tc.durationMs}ms</Text>
              )}
            </View>
          ))}
        </ScrollView>
      )}

      {/* Log output */}
      {log.length > 0 && (
        <ScrollView style={[styles.logBox, { backgroundColor: theme.bgElevated, borderTopColor: theme.border }]}
          showsVerticalScrollIndicator={false}>
          {log.map((line, i) => (
            <Text key={i} style={[styles.logLine, { color: theme.text, fontFamily: FontFamily.mono }]}>
              {line}
            </Text>
          ))}
        </ScrollView>
      )}

      {/* Progress bar */}
      {total > 0 && (
        <View style={[styles.progress, { backgroundColor: theme.bgElevated }]}>
          <View style={[styles.progressPass, { flex: passed, backgroundColor: theme.primary }]} />
          <View style={[styles.progressFail, { flex: Math.max(failed, 0), backgroundColor: theme.error }]} />
          <View style={[styles.progressPend, { flex: Math.max(pending, 0), backgroundColor: theme.textMuted }]} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { borderRadius: Radius.md, borderWidth: 1, overflow: 'hidden' },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1,
  },
  title: { flex: 1, fontSize: FontSizes.sm, fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: 8 },
  stat: { fontSize: FontSizes.xs, fontWeight: '700', fontFamily: FontFamily.mono },
  fwBar: { maxHeight: 44, borderBottomWidth: 1, paddingHorizontal: Spacing.sm, paddingVertical: 6 },
  fwChip: {
    borderRadius: Radius.pill, paddingHorizontal: 10, paddingVertical: 4,
    marginRight: 6, borderWidth: 1,
  },
  fwText: { fontSize: FontSizes.xs, fontWeight: '600' },
  customRow: { borderBottomWidth: 1, paddingHorizontal: Spacing.md, paddingVertical: 6 },
  customInput: {
    borderRadius: Radius.sm, paddingHorizontal: Spacing.sm, paddingVertical: 6,
    borderWidth: 1, fontSize: FontSizes.xs,
  },
  actionsRow: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: Spacing.sm },
  filterBtn: {
    borderRadius: Radius.pill, paddingHorizontal: 10, paddingVertical: 4,
    borderWidth: 1, borderColor: Colors.border,
  },
  filterText: { fontSize: FontSizes.xs, fontWeight: '600', textTransform: 'capitalize' },
  runBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, borderRadius: Radius.sm, paddingVertical: 8,
  },
  runBtnText: { fontSize: FontSizes.sm, fontWeight: '700' },
  testList: { maxHeight: 180 },
  testRow: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    paddingHorizontal: Spacing.md, paddingVertical: 6, borderBottomWidth: 1,
  },
  testInfo: { flex: 1 },
  testName: { fontSize: FontSizes.xs, lineHeight: 18 },
  testError: { fontSize: 10, marginTop: 2 },
  testDuration: { fontSize: 10, fontFamily: FontFamily.mono, marginTop: 2 },
  logBox: { maxHeight: 100, borderTopWidth: 1, padding: Spacing.sm },
  logLine: { fontSize: 10, lineHeight: 16 },
  progress: { height: 4, flexDirection: 'row' },
  progressPass: { height: 4 },
  progressFail: { height: 4 },
  progressPend: { height: 4 },
});
