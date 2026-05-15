// Powered by OnSpace.AI
// Compile History Screen — full compile log from OnSpace Cloud
import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator, Alert
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, Radius, FontFamily } from '@/constants/theme';
import { useHistory } from '@/hooks/useHistory';
import { HistoryRecord } from '@/services/historyService';
import { exportHistoryCSV } from '@/services/projectService';
import { useSettings } from '@/hooks/useSettings';

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const LANG_ICONS: Record<string, string> = {
  c: 'code', cpp: 'code', ada: 'engineering', python3: 'terminal',
  rust: 'memory', go: 'speed', java: 'coffee', bash: 'terminal', zsh: 'terminal',
};

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { records, loading, refresh, deleteRecord, clearAll } = useHistory();
  const { activeTheme } = useSettings();
  const [selected, setSelected] = useState<HistoryRecord | null>(null);

  useEffect(() => { refresh(); }, []);

  const handleClearAll = () => {
    Alert.alert('Clear All History', 'Delete all compile records? This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear All', style: 'destructive', onPress: clearAll },
    ]);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Record', 'Remove this compile record?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteRecord(id) },
    ]);
  };

  const handleExport = () => {
    if (records.length === 0) {
      Alert.alert('No History', 'Compile something first to export history.');
      return;
    }
    exportHistoryCSV(records);
  };

  if (selected) {
    return (
      <View style={[styles.root, { paddingTop: insets.top, backgroundColor: activeTheme.bg }]}>
        <View style={[styles.header, { backgroundColor: activeTheme.bgSecondary, borderBottomColor: activeTheme.border }]}>
          <Pressable onPress={() => setSelected(null)} style={styles.backBtn}>
            <MaterialIcons name="arrow-back" size={18} color={activeTheme.primary} />
          </Pressable>
          <Text style={[styles.title, { color: activeTheme.text }]}>Compile Detail</Text>
          <View style={[styles.exitBadge, { backgroundColor: selected.success ? Colors.success + '22' : Colors.error + '22' }]}>
            <Text style={[styles.exitText, { color: selected.success ? Colors.success : Colors.error }]}>
              Exit {selected.exit_code}
            </Text>
          </View>
        </View>
        <FlatList
          data={[
            ['Language',     selected.language_name + ' ' + selected.version],
            ['Mode',         selected.mode],
            ['Arch Target',  selected.arch_target],
            ['Optimization', selected.optimization],
            ['Duration',     selected.duration_ms + 'ms'],
            ['Compiled At',  new Date(selected.compiled_at).toLocaleString()],
            ['Exit Code',    String(selected.exit_code)],
          ]}
          keyExtractor={([k]) => k}
          contentContainerStyle={styles.detailList}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={() => (
            <>
              <Text style={[styles.detailSection, { color: activeTheme.secondary }]}>COMMAND LINE</Text>
              <View style={[styles.codeBlock, { backgroundColor: activeTheme.bgElevated }]}>
                <Text style={[styles.codeText, { color: activeTheme.string, fontFamily: FontFamily.mono }]}>
                  {selected.command_line || '(not recorded)'}
                </Text>
              </View>
              <Text style={[styles.detailSection, { color: activeTheme.secondary }]}>METADATA</Text>
            </>
          )}
          renderItem={({ item: [k, v] }) => (
            <View style={[styles.detailRow, { borderBottomColor: activeTheme.border + '44' }]}>
              <Text style={[styles.detailKey, { color: activeTheme.textMuted }]}>{k}</Text>
              <Text style={[styles.detailVal, { color: activeTheme.text }]}>{v}</Text>
            </View>
          )}
          ListFooterComponent={() => (
            <>
              <Text style={[styles.detailSection, { color: activeTheme.secondary }]}>OUTPUT</Text>
              <View style={[styles.codeBlock, { backgroundColor: activeTheme.bgElevated }]}>
                <Text style={[styles.codeText, { color: activeTheme.text, fontFamily: FontFamily.mono }]}>
                  {selected.stdout || '(no output)'}
                </Text>
              </View>
              <Text style={[styles.detailSection, { color: activeTheme.secondary }]}>SOURCE CODE</Text>
              <View style={[styles.codeBlock, { backgroundColor: activeTheme.bgElevated }]}>
                <Text style={[styles.codeText, { color: activeTheme.string, fontFamily: FontFamily.mono }]}>
                  {selected.source_code || '(not recorded)'}
                </Text>
              </View>
            </>
          )}
        />
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: activeTheme.bg }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: activeTheme.bgSecondary, borderBottomColor: activeTheme.border }]}>
        <MaterialIcons name="history" size={18} color={activeTheme.primary} />
        <Text style={[styles.title, { color: activeTheme.text }]}>Compile History</Text>
        <Pressable onPress={handleExport} style={styles.iconBtn}>
          <MaterialIcons name="file-download" size={20} color={activeTheme.secondary} />
        </Pressable>
        <Pressable onPress={refresh} style={styles.iconBtn}>
          <MaterialIcons name="refresh" size={20} color={activeTheme.textMuted} />
        </Pressable>
        <Pressable onPress={handleClearAll} style={styles.iconBtn}>
          <MaterialIcons name="delete-sweep" size={20} color={Colors.error} />
        </Pressable>
      </View>

      {loading && records.length === 0 ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={activeTheme.primary} size="large" />
          <Text style={[styles.loadingText, { color: activeTheme.textMuted }]}>Loading history...</Text>
        </View>
      ) : records.length === 0 ? (
        <View style={styles.emptyBox}>
          <MaterialIcons name="history" size={48} color={activeTheme.textMuted} />
          <Text style={[styles.emptyTitle, { color: activeTheme.text }]}>No compile history yet</Text>
          <Text style={[styles.emptyDesc, { color: activeTheme.textMuted }]}>
            Compile a file in the GUI tab to start recording history
          </Text>
        </View>
      ) : (
        <FlatList
          data={records}
          keyExtractor={(r) => r.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={() => (
            <Text style={[styles.listMeta, { color: activeTheme.textMuted }]}>
              {records.length} records · tap to inspect
            </Text>
          )}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => setSelected(item)}
              style={[styles.card, { backgroundColor: activeTheme.bgCard, borderColor: activeTheme.border }]}
            >
              <View style={styles.cardLeft}>
                <View style={[styles.langDot, { backgroundColor: item.success ? Colors.success + '22' : Colors.error + '22' }]}>
                  <MaterialIcons
                    name={(LANG_ICONS[item.language] || 'code') as any}
                    size={16}
                    color={item.success ? Colors.success : Colors.error}
                  />
                </View>
                <View style={styles.cardInfo}>
                  <Text style={[styles.cardLang, { color: activeTheme.text }]}>
                    {item.language_name} <Text style={{ color: activeTheme.textMuted }}>{item.version}</Text>
                  </Text>
                  <Text style={[styles.cardMeta, { color: activeTheme.textMuted }]}>
                    {item.mode} · {item.arch_target} · {item.optimization}
                  </Text>
                </View>
              </View>
              <View style={styles.cardRight}>
                <Text style={[styles.cardTime, { color: activeTheme.textMuted }]}>{timeAgo(item.compiled_at)}</Text>
                <View style={[styles.exitPill, { backgroundColor: item.success ? Colors.success + '22' : Colors.error + '22' }]}>
                  <Text style={[styles.exitPillText, { color: item.success ? Colors.success : Colors.error }]}>
                    {item.duration_ms}ms
                  </Text>
                </View>
                <Pressable onPress={() => handleDelete(item.id)} hitSlop={8}>
                  <MaterialIcons name="close" size={14} color={activeTheme.textMuted} />
                </Pressable>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root:     { flex: 1 },
  header:   { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: Spacing.md, paddingVertical: Spacing.md, borderBottomWidth: 1 },
  backBtn:  { padding: 4 },
  title:    { flex: 1, fontSize: FontSizes.base, fontWeight: '700' },
  iconBtn:  { padding: 4 },
  loadingBox: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { fontSize: FontSizes.sm },
  emptyBox: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: Spacing.xl },
  emptyTitle: { fontSize: FontSizes.lg, fontWeight: '700' },
  emptyDesc: { fontSize: FontSizes.sm, textAlign: 'center', lineHeight: 20 },
  listContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  listMeta: { fontSize: FontSizes.xs, marginBottom: Spacing.sm, fontFamily: FontFamily.mono },
  card: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderRadius: Radius.md, borderWidth: 1, padding: Spacing.md, marginBottom: Spacing.sm,
  },
  cardLeft:  { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  langDot:   { width: 34, height: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  cardInfo:  { flex: 1 },
  cardLang:  { fontSize: FontSizes.sm, fontWeight: '700' },
  cardMeta:  { fontSize: FontSizes.xs, fontFamily: FontFamily.mono, marginTop: 2 },
  cardRight: { alignItems: 'flex-end', gap: 4 },
  cardTime:  { fontSize: FontSizes.xs },
  exitPill:  { borderRadius: Radius.pill, paddingHorizontal: 6, paddingVertical: 2 },
  exitPillText: { fontSize: 10, fontWeight: '700', fontFamily: FontFamily.mono },
  exitBadge: { borderRadius: Radius.pill, paddingHorizontal: 8, paddingVertical: 3 },
  exitText:  { fontSize: FontSizes.xs, fontWeight: '700' },
  detailList: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  detailSection: { fontSize: FontSizes.xs, fontWeight: '700', letterSpacing: 1, marginTop: Spacing.lg, marginBottom: Spacing.sm },
  detailRow: { flexDirection: 'row', paddingVertical: 8, borderBottomWidth: 1 },
  detailKey: { width: 110, fontSize: FontSizes.xs, fontFamily: FontFamily.mono },
  detailVal: { flex: 1, fontSize: FontSizes.xs },
  codeBlock: { borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.sm },
  codeText:  { fontSize: FontSizes.xs, lineHeight: 18 },
});
