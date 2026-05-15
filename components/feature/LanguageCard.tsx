// Powered by OnSpace.AI
import React, { memo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, Radius } from '@/constants/theme';
import { Language } from '@/constants/config';
import { Badge } from '@/components/ui/Badge';

interface Props {
  lang: Language;
  selected: boolean;
  onPress: () => void;
}

const LANG_COLOR_MAP: Record<string, string> = {
  langC:      Colors.langC,
  langCpp:    Colors.langCpp,
  langPython: Colors.langPython,
  langAda:    Colors.langAda,
  langRust:   Colors.langRust,
  langGo:     Colors.langGo,
  langJava:   Colors.langJava,
  langZsh:    Colors.langZsh,
};

export const LanguageCard = memo(({ lang, selected, onPress }: Props) => {
  const accent = LANG_COLOR_MAP[lang.colorKey] || Colors.primary;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        selected && { borderColor: accent, backgroundColor: accent + '14' },
        pressed && { opacity: 0.8 },
      ]}
    >
      <View style={styles.top}>
        <View style={[styles.dot, { backgroundColor: accent }]} />
        <Text style={[styles.name, selected && { color: accent }]}>{lang.name}</Text>
        {lang.installed ? (
          <MaterialIcons name="check-circle" size={14} color={Colors.success} />
        ) : (
          <MaterialIcons name="cloud-download" size={14} color={Colors.textMuted} />
        )}
      </View>
      <Text style={styles.compiler}>{lang.compiler}</Text>
      <View style={styles.row}>
        <Badge label={lang.defaultVersion} color={accent} small />
        <Text style={styles.vCount}>+{lang.versions.length - 1} more</Text>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    width: 140,
    marginRight: Spacing.sm,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  name: {
    color: Colors.textPrimary,
    fontSize: FontSizes.base,
    fontWeight: '700',
    flex: 1,
  },
  compiler: {
    color: Colors.textMuted,
    fontSize: FontSizes.xs,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  vCount: {
    color: Colors.textMuted,
    fontSize: 10,
  },
});
