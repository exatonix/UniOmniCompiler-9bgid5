// Powered by OnSpace.AI
import React, { memo } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Colors, FontSizes, Spacing, Radius, FontFamily } from '@/constants/theme';
import { CompileResult } from '@/services/compilerService';

interface Props {
  result: CompileResult | null;
  isCompiling: boolean;
}

export const TerminalOutput = memo(({ result, isCompiling }: Props) => {
  if (isCompiling) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.dot} />
          <View style={[styles.dot, { backgroundColor: Colors.warning }]} />
          <View style={[styles.dot, { backgroundColor: Colors.success }]} />
          <Text style={styles.headerTitle}>terminal — uoc</Text>
        </View>
        <View style={styles.body}>
          <Text style={styles.compiling}>{'> '}Compiling</Text>
          <Text style={styles.blink}>{'|'}</Text>
        </View>
      </View>
    );
  }

  if (!result) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.dot} />
          <View style={[styles.dot, { backgroundColor: Colors.warning }]} />
          <View style={[styles.dot, { backgroundColor: Colors.success }]} />
          <Text style={styles.headerTitle}>terminal — uoc</Text>
        </View>
        <View style={styles.body}>
          <Text style={styles.prompt}>{'uoc $ '}<Text style={styles.cursor}>_</Text></Text>
          <Text style={styles.hint}>Press Compile to start.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.dot} />
        <View style={[styles.dot, { backgroundColor: Colors.warning }]} />
        <View style={[styles.dot, { backgroundColor: Colors.success }]} />
        <Text style={styles.headerTitle}>
          terminal — uoc [{result.success ? 'OK' : 'FAIL'}] {result.durationMs}ms
        </Text>
      </View>
      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {/* Command */}
        <Text style={styles.prompt}>{'$ '}{result.commandLine}</Text>

        {/* Stdout */}
        {result.stdout.split('\n').map((line, i) => (
          <Text key={`out-${i}`} style={styles.stdout}>{line}</Text>
        ))}

        {/* Warnings */}
        {result.warnings.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>── WARNINGS ──</Text>
            {result.warnings.map((w, i) => (
              <Text key={`warn-${i}`} style={styles.warning}>{w}</Text>
            ))}
          </>
        )}

        {/* LSP Diagnostics */}
        {result.lspDiagnostics && result.lspDiagnostics.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>── LSP DIAGNOSTICS ──</Text>
            {result.lspDiagnostics.map((d, i) => (
              <View key={`lsp-${i}`} style={styles.lspRow}>
                <Text style={[styles.lspSeverity, {
                  color: d.severity === 'error' ? Colors.error
                       : d.severity === 'warning' ? Colors.warning
                       : d.severity === 'info' ? Colors.info
                       : Colors.textMuted,
                }]}>
                  [{d.severity.toUpperCase()}]
                </Text>
                <Text style={styles.lspPos}> L{d.line}:{d.column} </Text>
                <Text style={styles.lspMsg}>{d.message}</Text>
              </View>
            ))}
          </>
        )}

        {/* Exit code */}
        <Text style={[styles.exitCode, { color: result.success ? Colors.primary : Colors.error }]}>
          {'\n'}[Process exited with code {result.exitCode}]
        </Text>
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.bgInput,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgElevated,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.error,
  },
  headerTitle: {
    color: Colors.textMuted,
    fontSize: FontSizes.xs,
    fontFamily: FontFamily.mono,
    marginLeft: 6,
  },
  body: {
    padding: Spacing.sm,
    flex: 1,
  },
  prompt: {
    color: Colors.primary,
    fontSize: FontSizes.xs,
    fontFamily: FontFamily.mono,
    marginBottom: 4,
  },
  cursor: {
    color: Colors.primary,
  },
  hint: {
    color: Colors.textMuted,
    fontSize: FontSizes.xs,
    fontFamily: FontFamily.mono,
  },
  compiling: {
    color: Colors.secondary,
    fontSize: FontSizes.sm,
    fontFamily: FontFamily.mono,
  },
  blink: {
    color: Colors.primary,
    fontSize: FontSizes.sm,
    fontFamily: FontFamily.mono,
  },
  stdout: {
    color: Colors.textPrimary,
    fontSize: FontSizes.xs,
    fontFamily: FontFamily.mono,
    lineHeight: 18,
  },
  warning: {
    color: Colors.warning,
    fontSize: FontSizes.xs,
    fontFamily: FontFamily.mono,
    lineHeight: 18,
  },
  sectionLabel: {
    color: Colors.textMuted,
    fontSize: FontSizes.xs,
    fontFamily: FontFamily.mono,
    marginVertical: 6,
  },
  lspRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 2,
  },
  lspSeverity: {
    fontSize: FontSizes.xs,
    fontFamily: FontFamily.mono,
    fontWeight: '600',
  },
  lspPos: {
    color: Colors.secondary,
    fontSize: FontSizes.xs,
    fontFamily: FontFamily.mono,
  },
  lspMsg: {
    color: Colors.textSecondary,
    fontSize: FontSizes.xs,
    fontFamily: FontFamily.mono,
    flex: 1,
  },
  exitCode: {
    fontSize: FontSizes.xs,
    fontFamily: FontFamily.mono,
    fontWeight: '600',
    marginTop: 4,
  },
});
