// Powered by OnSpace.AI
import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, Radius } from '@/constants/theme';
import { Tool } from '@/constants/config';

interface Props {
  tool: Tool;
}

export const ToolRow = memo(({ tool }: Props) => (
  <View style={styles.row}>
    <View style={[styles.status, { backgroundColor: tool.installed ? Colors.success + '22' : Colors.textMuted + '22' }]}>
      <MaterialIcons
        name={tool.installed ? 'check' : 'cloud-download'}
        size={14}
        color={tool.installed ? Colors.success : Colors.textMuted}
      />
    </View>
    <View style={styles.info}>
      <View style={styles.nameRow}>
        <Text style={styles.name}>{tool.name}</Text>
        <Text style={styles.version}>v{tool.version}</Text>
        <View style={styles.cat}>
          <Text style={styles.catText}>{tool.category}</Text>
        </View>
      </View>
      <Text style={styles.desc}>{tool.description}</Text>
      <Text style={styles.path}>{tool.path}</Text>
    </View>
  </View>
));

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    alignItems: 'flex-start',
  },
  status: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    marginBottom: 4,
  },
  name: {
    color: Colors.textPrimary,
    fontSize: FontSizes.base,
    fontWeight: '700',
  },
  version: {
    color: Colors.textMuted,
    fontSize: FontSizes.xs,
    fontFamily: 'Courier New',
  },
  cat: {
    backgroundColor: Colors.primaryMuted,
    borderRadius: Radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 1,
  },
  catText: {
    color: Colors.primary,
    fontSize: 10,
    fontWeight: '600',
  },
  desc: {
    color: Colors.textSecondary,
    fontSize: FontSizes.sm,
    lineHeight: 18,
    marginBottom: 4,
  },
  path: {
    color: Colors.textMuted,
    fontSize: FontSizes.xs,
    fontFamily: 'Courier New',
  },
});
