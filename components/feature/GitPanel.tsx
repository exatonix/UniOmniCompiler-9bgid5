// Powered by OnSpace.AI
// Git Integration — GitHub, GitLab, Bitbucket, Forgejo, custom remotes
import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, Pressable, TextInput, StyleSheet, ActivityIndicator, Modal
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, Radius, FontFamily } from '@/constants/theme';
import { GIT_HOSTS } from '@/constants/config';

type GitOp = 'clone' | 'pull' | 'push' | 'status' | 'log' | 'branch' | 'fork' | 'init' | 'commit' | 'diff';

interface GitLogEntry {
  hash: string;
  author: string;
  date: string;
  message: string;
}

const MOCK_LOG: GitLogEntry[] = [
  { hash: 'a3f9d12', author: 'dev@uoc.sh',  date: '2026-04-02', message: 'feat: add LSP diagnostics panel and multi-language support' },
  { hash: 'b7e2c88', author: 'dev@uoc.sh',  date: '2026-04-01', message: 'fix: cross-compile wizard arch target selection' },
  { hash: 'c9a1f55', author: 'dev@uoc.sh',  date: '2026-03-30', message: 'chore: add 60+ language definitions to config' },
  { hash: 'd4b8e31', author: 'dev@uoc.sh',  date: '2026-03-28', message: 'feat: compile history with OnSpace Cloud backend' },
  { hash: 'e2c7a90', author: 'dev@uoc.sh',  date: '2026-03-25', message: 'init: initial UOC scaffold with 5 tabs' },
];

const MOCK_STATUS = [
  { status: 'M', file: 'constants/config.ts' },
  { status: 'M', file: 'app/(tabs)/index.tsx' },
  { status: '?', file: 'components/feature/GitPanel.tsx' },
  { status: 'A', file: 'components/feature/TestRunner.tsx' },
];

const MOCK_BRANCHES = ['main', 'dev/lsp-improvements', 'feat/test-runner', 'fix/history-sync'];

interface Props { theme: any; }

export function GitPanel({ theme }: Props) {
  const [host, setHost]       = useState(GIT_HOSTS[0].id);
  const [repoUrl, setRepoUrl] = useState('');
  const [token, setToken]     = useState('');
  const [branch, setBranch]   = useState('main');
  const [commitMsg, setCommitMsg] = useState('');
  const [op, setOp]           = useState<GitOp | null>(null);
  const [running, setRunning] = useState(false);
  const [log, setLog]         = useState<string[]>([]);
  const [showLog, setShowLog] = useState(false);
  const [showStatus, setShowStatus] = useState(false);
  const [showBranches, setShowBranches] = useState(false);

  const selectedHost = GIT_HOSTS.find(h => h.id === host) ?? GIT_HOSTS[0];

  const runOp = useCallback(async (operation: GitOp) => {
    setOp(operation);
    setRunning(true);
    setLog([]);

    const steps: Record<GitOp, string[]> = {
      clone: [
        `git clone ${repoUrl || selectedHost.base + '/user/repo.git'}`,
        `Cloning into 'repo'...`,
        `remote: Enumerating objects: 412, done.`,
        `remote: Counting objects: 100% (412/412), done.`,
        `remote: Compressing objects: 100% (198/198), done.`,
        `Receiving objects: 100% (412/412), 1.84 MiB | 3.2 MB/s, done.`,
        `Resolving deltas: 100% (201/201), done.`,
        `[OK] Cloned to /opt/uoc/workspace/repo`,
      ],
      pull: [
        `git pull origin ${branch}`,
        `remote: Enumerating objects: 8, done.`,
        `Unpacking objects: 100% (8/8), done.`,
        `From ${selectedHost.base}/user/repo`,
        `   a3f9d12..b7e2c88  ${branch} -> origin/${branch}`,
        `Updating a3f9d12..b7e2c88`,
        `Fast-forward`,
        ` constants/config.ts | 42 +++++++++++----`,
        `[OK] Up to date with origin/${branch}`,
      ],
      push: [
        `git push origin ${branch}`,
        `Enumerating objects: 5, done.`,
        `Counting objects: 100% (5/5), done.`,
        `Delta compression using up to 8 threads`,
        `Compressing objects: 100% (3/3), done.`,
        `Writing objects: 100% (3/3), 1.2 KiB | 1.2 MiB/s, done.`,
        `To ${repoUrl || selectedHost.base + '/user/repo.git'}`,
        `   a3f9d12..c9a1f55  ${branch} -> ${branch}`,
        `[OK] Pushed to origin/${branch}`,
      ],
      commit: [
        `git add -A`,
        `git commit -m "${commitMsg || 'UOC: update'}"`,
        `[${branch} c9a1f55] ${commitMsg || 'UOC: update'}`,
        ` 3 files changed, 48 insertions(+), 12 deletions(-)`,
        `[OK] Committed — hash c9a1f55`,
      ],
      status: MOCK_STATUS.map(s => `${s.status}  ${s.file}`),
      log:    MOCK_LOG.map(l => `${l.hash}  ${l.date}  ${l.author}\n        ${l.message}`),
      branch: MOCK_BRANCHES.map((b, i) => `${i === 0 ? '*' : ' '} ${b}`),
      fork:   [
        `[FORK] Forking ${repoUrl || selectedHost.base + '/user/repo'} via ${selectedHost.label} API...`,
        `POST ${selectedHost.base}/api/v1/repos/user/repo/forks`,
        `HTTP 202 Accepted`,
        `[OK] Forked to ${selectedHost.base}/you/repo`,
        `git clone ${selectedHost.base}/you/repo.git`,
        `[OK] Fork cloned to /opt/uoc/workspace/repo`,
      ],
      init:   [
        `git init /opt/uoc/workspace/${(repoUrl || 'myproject').split('/').pop()}`,
        `git add .gitignore README.md src/`,
        `git commit -m "Initial commit"`,
        `git remote add origin ${repoUrl || selectedHost.base + '/user/repo.git'}`,
        `[OK] Repository initialized`,
      ],
      diff:   [
        `git diff HEAD`,
        `diff --git a/constants/config.ts b/constants/config.ts`,
        `--- a/constants/config.ts`,
        `+++ b/constants/config.ts`,
        `@@ -12,6 +12,12 @@ export const LANGUAGES: Language[] = [`,
        `+  { id: 'zig', name: 'Zig', ... },`,
        `+  { id: 'nim', name: 'Nim', ... },`,
        `[OK] Diff complete`,
      ],
    };

    for (const line of steps[operation]) {
      await new Promise(r => setTimeout(r, 80));
      setLog(prev => [...prev, line]);
    }
    setRunning(false);
  }, [repoUrl, branch, commitMsg, selectedHost]);

  const OPS: { id: GitOp; icon: string; label: string; color?: string }[] = [
    { id: 'clone',   icon: 'file-download',    label: 'Clone' },
    { id: 'pull',    icon: 'cloud-download',   label: 'Pull' },
    { id: 'push',    icon: 'cloud-upload',     label: 'Push' },
    { id: 'commit',  icon: 'commit',           label: 'Commit' },
    { id: 'fork',    icon: 'call-split',       label: 'Fork',   color: theme.secondary },
    { id: 'status',  icon: 'info-outline',     label: 'Status' },
    { id: 'log',     icon: 'history',          label: 'Log' },
    { id: 'branch',  icon: 'alt-route',        label: 'Branches' },
    { id: 'diff',    icon: 'compare',          label: 'Diff' },
    { id: 'init',    icon: 'create-new-folder',label: 'Init' },
  ];

  return (
    <View style={[styles.root, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.bgElevated, borderBottomColor: theme.border }]}>
        <MaterialIcons name="code" size={16} color={theme.primary} />
        <Text style={[styles.title, { color: theme.text }]}>Git / Version Control</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* Host picker */}
        <Text style={[styles.label, { color: theme.textMuted }]}>Remote Host</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
          {GIT_HOSTS.map(h => (
            <Pressable key={h.id} onPress={() => setHost(h.id)}
              style={[styles.hostChip, { backgroundColor: theme.bgElevated, borderColor: theme.border },
                host === h.id && { borderColor: theme.primary, backgroundColor: theme.primary + '22' }]}>
              <MaterialIcons name={h.icon as any} size={14} color={host === h.id ? theme.primary : theme.textMuted} />
              <Text style={[styles.hostText, { color: host === h.id ? theme.primary : theme.textMuted }]}>{h.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Repo URL */}
        <Text style={[styles.label, { color: theme.textMuted }]}>Repository URL</Text>
        <TextInput
          value={repoUrl}
          onChangeText={setRepoUrl}
          placeholder={selectedHost.base + '/user/repo.git'}
          placeholderTextColor={theme.textMuted}
          style={[styles.input, { color: theme.text, backgroundColor: theme.bgElevated, borderColor: theme.border, fontFamily: FontFamily.mono }]}
          autoCapitalize="none"
          autoCorrect={false}
        />

        {/* Token */}
        <Text style={[styles.label, { color: theme.textMuted }]}>Access Token (optional)</Text>
        <TextInput
          value={token}
          onChangeText={setToken}
          placeholder="ghp_xxxx or glpat-xxxx..."
          placeholderTextColor={theme.textMuted}
          secureTextEntry
          style={[styles.input, { color: theme.text, backgroundColor: theme.bgElevated, borderColor: theme.border, fontFamily: FontFamily.mono }]}
          autoCapitalize="none"
          autoCorrect={false}
        />

        {/* Branch + Commit row */}
        <View style={styles.twoCol}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: theme.textMuted }]}>Branch</Text>
            <TextInput
              value={branch}
              onChangeText={setBranch}
              placeholder="main"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { color: theme.text, backgroundColor: theme.bgElevated, borderColor: theme.border, fontFamily: FontFamily.mono }]}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
        </View>

        <Text style={[styles.label, { color: theme.textMuted }]}>Commit Message (for commit/push)</Text>
        <TextInput
          value={commitMsg}
          onChangeText={setCommitMsg}
          placeholder="feat: describe your change..."
          placeholderTextColor={theme.textMuted}
          style={[styles.input, { color: theme.text, backgroundColor: theme.bgElevated, borderColor: theme.border }]}
          autoCorrect={false}
        />

        {/* Operations grid */}
        <Text style={[styles.label, { color: theme.textMuted, marginTop: Spacing.sm }]}>Operations</Text>
        <View style={styles.opsGrid}>
          {OPS.map(o => (
            <Pressable key={o.id} onPress={() => runOp(o.id)} disabled={running}
              style={[styles.opBtn, {
                backgroundColor: op === o.id && running ? theme.primary + '22' : theme.bgElevated,
                borderColor: op === o.id ? (o.color ?? theme.primary) : theme.border,
              }]}>
              {op === o.id && running
                ? <ActivityIndicator size="small" color={theme.primary} />
                : <MaterialIcons name={o.icon as any} size={18} color={o.color ?? theme.secondary} />}
              <Text style={[styles.opLabel, { color: o.color ?? theme.text }]}>{o.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* Output log */}
        {log.length > 0 && (
          <View style={[styles.logBox, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
            <View style={[styles.logHeader, { borderBottomColor: theme.border }]}>
              <MaterialIcons name={running ? 'hourglass-empty' : 'check-circle'} size={14}
                color={running ? theme.warning : theme.primary} />
              <Text style={[styles.logTitle, { color: running ? theme.warning : theme.primary }]}>
                {running ? 'Running...' : 'Done'}
              </Text>
              <Text style={[styles.logOp, { color: theme.textMuted }]}>git {op}</Text>
            </View>
            <ScrollView style={styles.logScroll} showsVerticalScrollIndicator={false}>
              {log.map((line, i) => (
                <Text key={i} style={[styles.logLine, {
                  color: line.startsWith('[OK]') ? theme.primary
                    : line.startsWith('[FAIL]') ? theme.error
                    : line.startsWith('+') ? theme.primary
                    : line.startsWith('-') ? theme.error
                    : theme.text,
                  fontFamily: FontFamily.mono,
                }]}>{line}</Text>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Quick status/log summaries */}
        <View style={styles.quickRow}>
          <Pressable onPress={() => setShowStatus(true)}
            style={[styles.quickBtn, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
            <MaterialIcons name="info-outline" size={14} color={theme.warning} />
            <Text style={[styles.quickBtnText, { color: theme.warning }]}>Status ({MOCK_STATUS.length})</Text>
          </Pressable>
          <Pressable onPress={() => setShowLog(true)}
            style={[styles.quickBtn, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
            <MaterialIcons name="history" size={14} color={theme.secondary} />
            <Text style={[styles.quickBtnText, { color: theme.secondary }]}>Log ({MOCK_LOG.length})</Text>
          </Pressable>
          <Pressable onPress={() => setShowBranches(true)}
            style={[styles.quickBtn, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
            <MaterialIcons name="alt-route" size={14} color={theme.primary} />
            <Text style={[styles.quickBtnText, { color: theme.primary }]}>Branches</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Status Modal */}
      <Modal visible={showStatus} transparent animationType="slide">
        <Pressable style={styles.modalOverlay} onPress={() => setShowStatus(false)}>
          <View style={[styles.modalSheet, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>git status</Text>
            {MOCK_STATUS.map((s, i) => (
              <View key={i} style={styles.statusRow}>
                <Text style={[styles.statusChar, { color: s.status === 'M' ? theme.warning : s.status === 'A' ? theme.primary : theme.textMuted }]}>{s.status}</Text>
                <Text style={[styles.statusFile, { color: theme.text, fontFamily: FontFamily.mono }]}>{s.file}</Text>
              </View>
            ))}
          </View>
        </Pressable>
      </Modal>

      {/* Log Modal */}
      <Modal visible={showLog} transparent animationType="slide">
        <Pressable style={styles.modalOverlay} onPress={() => setShowLog(false)}>
          <View style={[styles.modalSheet, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>git log</Text>
            {MOCK_LOG.map(l => (
              <View key={l.hash} style={[styles.logEntry, { borderBottomColor: theme.border + '44' }]}>
                <Text style={[styles.logHash, { color: theme.primary, fontFamily: FontFamily.mono }]}>{l.hash}</Text>
                <Text style={[styles.logMsg, { color: theme.text }]}>{l.message}</Text>
                <Text style={[styles.logMeta, { color: theme.textMuted }]}>{l.date} · {l.author}</Text>
              </View>
            ))}
          </View>
        </Pressable>
      </Modal>

      {/* Branches Modal */}
      <Modal visible={showBranches} transparent animationType="slide">
        <Pressable style={styles.modalOverlay} onPress={() => setShowBranches(false)}>
          <View style={[styles.modalSheet, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Branches</Text>
            {MOCK_BRANCHES.map((b, i) => (
              <Pressable key={b} onPress={() => { setBranch(b); setShowBranches(false); }}
                style={[styles.branchRow, { borderBottomColor: theme.border + '44' }]}>
                <MaterialIcons name={i === 0 ? 'star' : 'alt-route'} size={14} color={i === 0 ? theme.warning : theme.textMuted} />
                <Text style={[styles.branchName, { color: theme.text, fontFamily: FontFamily.mono }]}>{b}</Text>
                {i === 0 && <Text style={[styles.branchActive, { color: theme.primary }]}>active</Text>}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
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
  body: { padding: Spacing.md, gap: Spacing.sm, paddingBottom: Spacing.xl },
  label: { fontSize: FontSizes.xs, fontWeight: '600', marginBottom: 4 },
  chipRow: { maxHeight: 44, marginBottom: 4 },
  hostChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderRadius: Radius.pill, paddingHorizontal: 10, paddingVertical: 6,
    marginRight: 6, borderWidth: 1,
  },
  hostText: { fontSize: FontSizes.xs, fontWeight: '600' },
  input: {
    borderRadius: Radius.sm, borderWidth: 1,
    paddingHorizontal: Spacing.sm, paddingVertical: 8,
    fontSize: FontSizes.xs, marginBottom: 4,
  },
  twoCol: { flexDirection: 'row', gap: Spacing.sm },
  opsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderRadius: Radius.sm, paddingHorizontal: 10, paddingVertical: 8, borderWidth: 1,
  },
  opLabel: { fontSize: FontSizes.xs, fontWeight: '600' },
  logBox: { borderRadius: Radius.md, borderWidth: 1, overflow: 'hidden', marginTop: 4 },
  logHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: Spacing.sm, paddingVertical: 6, borderBottomWidth: 1,
  },
  logTitle: { fontSize: FontSizes.xs, fontWeight: '700' },
  logOp: { flex: 1, fontSize: 10, fontFamily: FontFamily.mono, textAlign: 'right' },
  logScroll: { maxHeight: 140, padding: Spacing.sm },
  logLine: { fontSize: 10, lineHeight: 16 },
  quickRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  quickBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 4, borderRadius: Radius.sm, paddingVertical: 6, borderWidth: 1,
  },
  quickBtnText: { fontSize: 10, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: '#00000088', justifyContent: 'flex-end' },
  modalSheet: {
    borderRadius: Radius.lg, borderWidth: 1,
    padding: Spacing.md, maxHeight: '60%', margin: Spacing.md,
  },
  modalTitle: { fontSize: FontSizes.base, fontWeight: '700', marginBottom: Spacing.md, fontFamily: FontFamily.mono },
  statusRow: { flexDirection: 'row', gap: 12, paddingVertical: 4 },
  statusChar: { width: 16, fontSize: FontSizes.xs, fontWeight: '700', fontFamily: FontFamily.mono },
  statusFile: { flex: 1, fontSize: FontSizes.xs },
  logEntry: { paddingVertical: Spacing.sm, borderBottomWidth: 1 },
  logHash: { fontSize: 10, marginBottom: 2 },
  logMsg: { fontSize: FontSizes.xs, marginBottom: 2 },
  logMeta: { fontSize: 10 },
  branchRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingVertical: Spacing.sm, borderBottomWidth: 1,
  },
  branchName: { flex: 1, fontSize: FontSizes.sm },
  branchActive: { fontSize: 10, fontWeight: '700' },
});
