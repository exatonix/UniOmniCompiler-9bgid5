// Powered by OnSpace.AI
// LSP Diagnostics Panel
import React, { useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, Radius, FontFamily } from '@/constants/theme';
import { LSPDiagnostic } from '@/services/compilerService';

interface Props {
  diagnostics: LSPDiagnostic[];
  isActive: boolean;
}

const SEV_CONFIG = {
  error:   { icon: 'error',          color: Colors.error,   label: 'Error' },
  warning: { icon: 'warning',        color: Colors.warning, label: 'Warning' },
  info:    { icon: 'info',           color: Colors.info,    label: 'Info' },
  hint:    { icon: 'lightbulb',      color: Colors.textMuted, label: 'Hint' },
} as const;

type Filter = 'all' | 'error' | 'warning' | 'info' | 'hint';

export function LSPPanel({ diagnostics, isActive }: Props) {
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = filter === 'all' ? diagnostics : diagnostics.filter((d) => d.severity === filter);

  const counts = {
    error:   diagnostics.filter((d) => d.severity === 'error').length,
    warning: diagnostics.filter((d) => d.severity === 'warning').length,
    info:    diagnostics.filter((d) => d.severity === 'info').length,
    hint:    diagnostics.filter((d) => d.severity === 'hint').length,
  };

  if (!isActive) {
    return (
      <View style={styles.inactive}>
        <MaterialIcons name="wifi-off" size={16} color={Colors.textMuted} />
        <Text style={styles.inactiveText}>LSP server inactive — enable LSP toggle to run diagnostics</Text>
      </View>
    );
  }

  if (diagnostics.length === 0) {
    return (
      <View style={styles.empty}>
        <MaterialIcons name="check-circle" size={20} color={Colors.success} />
        <Text style={styles.emptyText}>No diagnostics — code looks clean</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <MaterialIcons name="wifi" size={14} color={Colors.secondary} />
        <Text style={styles.title}>LSP Diagnostics</Text>
        <Text style={styles.serverInfo}>clangd 17.0.6</Text>
      </View>

      {/* Severity filter chips */}
      <View style={styles.filters}>
        {(['all', 'error', 'warning', 'info', 'hint'] as Filter[]).map((f) => {
          const count = f === 'all' ? diagnostics.length : counts[f];
          const cfg = f !== 'all' ? SEV_CONFIG[f] : null;
          return (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={[styles.filterChip, filter === f && styles.filterChipActive]}
            >
              {cfg ? (
                <MaterialIcons name={cfg.icon as any} size={12} color={filter === f ? cfg.color : Colors.textMuted} />
              ) : null}
              <Text style={[styles.filterText, filter === f && { color: cfg ? cfg.color : Colors.primary }]}>
                {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)} ({count})
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={(_, i) => `lsp${i}`}
        style={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const cfg = SEV_CONFIG[item.severity];
          return (
            <View style={[styles.diagRow, { borderLeftColor: cfg.color }]}>
              <MaterialIcons name={cfg.icon as any} size={14} color={cfg.color} style={styles.diagIcon} />
              <View style={styles.diagBody}>
                <View style={styles.diagTop}>
                  <Text style={[styles.diagLoc]}>
                    Line {item.line}:{item.column}
                  </Text>
                  {item.code ? (
                    <View style={[styles.codeTag, { backgroundColor: cfg.color + '22' }]}>
                      <Text style={[styles.codeTagText, { color: cfg.color }]}>{item.code}</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.diagMsg}>{item.message}</Text>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    maxHeight: 220,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.bgElevated,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    color: Colors.secondary,
    fontSize: FontSizes.sm,
    fontWeight: '700',
    flex: 1,
  },
  serverInfo: {
    color: Colors.textMuted,
    fontSize: FontSizes.xs,
    fontFamily: FontFamily.mono,
  },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    gap: 4,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    flexWrap: 'wrap',
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.pill,
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.bgSecondary,
    borderColor: Colors.secondary,
  },
  filterText: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
  },
  list: { maxHeight: 140 },
  diagRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border + '44',
    borderLeftWidth: 3,
    gap: 8,
  },
  diagIcon: { marginTop: 2 },
  diagBody: { flex: 1 },
  diagTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  diagLoc: {
    color: Colors.textMuted,
    fontSize: FontSizes.xs,
    fontFamily: FontFamily.mono,
  },
  codeTag: {
    borderRadius: Radius.sm,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  codeTagText: {
    fontSize: 10,
    fontWeight: '700',
    fontFamily: FontFamily.mono,
  },
  diagMsg: {
    color: Colors.textPrimary,
    fontSize: FontSizes.xs,
    lineHeight: 16,
  },
  inactive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: Spacing.md,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  inactiveText: {
    color: Colors.textMuted,
    fontSize: FontSizes.xs,
    flex: 1,
  },
  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: Spacing.md,
    backgroundColor: Colors.success + '11',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.success + '33',
  },
  emptyText: {
    color: Colors.success,
    fontSize: FontSizes.xs,
  },
});
