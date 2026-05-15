// Powered by OnSpace.AI
import React, { memo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, Radius } from '@/constants/theme';
import { COMPILE_MODES, CompileMode } from '@/constants/config';

interface Props {
  selected: CompileMode;
  onSelect: (m: CompileMode) => void;
}

export const ModeSelector = memo(({ selected, onSelect }: Props) => (
  <View style={styles.row}>
    {COMPILE_MODES.map((m) => {
      const active = selected === m.id;
      return (
        <Pressable
          key={m.id}
          onPress={() => onSelect(m.id)}
          style={({ pressed }) => [
            styles.btn,
            active && styles.btnActive,
            pressed && { opacity: 0.75 },
          ]}
        >
          <MaterialIcons
            name={m.icon as any}
            size={16}
            color={active ? Colors.bg : Colors.textSecondary}
          />
          <Text style={[styles.label, active && styles.labelActive]}>{m.label}</Text>
        </Pressable>
      );
    })}
  </View>
));

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    backgroundColor: Colors.bgElevated,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  btn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    gap: 4,
  },
  btnActive: {
    backgroundColor: Colors.primary,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: FontSizes.sm,
    fontWeight: '600',
  },
  labelActive: {
    color: Colors.bg,
  },
});
