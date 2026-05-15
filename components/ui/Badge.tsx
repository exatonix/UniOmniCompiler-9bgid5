// Powered by OnSpace.AI
import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSizes, Spacing, Radius } from '@/constants/theme';

interface Props {
  label: string;
  color?: string;
  small?: boolean;
}

export const Badge = memo(({ label, color = Colors.primary, small }: Props) => (
  <View style={[styles.badge, { borderColor: color + '55', backgroundColor: color + '18' }]}>
    <Text style={[styles.text, { color }, small && styles.small]}>{label}</Text>
  </View>
));

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: FontSizes.xs,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  small: {
    fontSize: 10,
  },
});
