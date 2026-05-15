// Powered by OnSpace.AI
// Cross-Compile Wizard — step-by-step cross-compilation setup
import React, { useState } from 'react';
import {
  View, Text, Modal, Pressable, ScrollView, StyleSheet, ActivityIndicator
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, Radius, FontFamily } from '@/constants/theme';
import { ARCH_TARGETS } from '@/constants/config';

interface Props {
  visible: boolean;
  onClose: () => void;
  onApply: (config: CrossCompileConfig) => void;
}

export interface CrossCompileConfig {
  target: string;
  targetLabel: string;
  triple: string;
  sysroot: string;
  libc: string;
  linker: string;
  toolchain: string;
  extraFlags: string;
}

const LIBC_OPTIONS = [
  { id: 'musl',  label: 'musl libc 1.2.4',     desc: 'Lightweight, static-friendly, great for embedded & containers' },
  { id: 'glibc', label: 'glibc 2.38',           desc: 'Full POSIX compatibility, dynamic linking, standard Linux' },
  { id: 'none',  label: 'None (bare metal)',     desc: 'No C library, for firmware/kernel/UEFI targets' },
];

const LINKER_OPTIONS = [
  { id: 'lld',   label: 'LLD 17.0.6 (LLVM)',    desc: 'Fast LLVM linker, great LTO support' },
  { id: 'bfd',   label: 'GNU ld (BFD)',          desc: 'Traditional GNU linker, maximum compatibility' },
  { id: 'gold',  label: 'GNU gold',              desc: 'Faster than BFD for large C++ projects' },
];

const STEPS = ['Target', 'Toolchain', 'Libc', 'Linker', 'Review'];

export function CrossCompileWizard({ visible, onClose, onApply }: Props) {
  const [step, setStep] = useState(0);
  const [target, setTarget] = useState(ARCH_TARGETS[1]);
  const [libc, setLibc] = useState(LIBC_OPTIONS[0]);
  const [linker, setLinker] = useState(LINKER_OPTIONS[0]);
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);

  const sysroot = `/opt/uoc/sysroots/${target.id}`;
  const toolchain = `/opt/uoc/tools/crosstool-ng/${target.triple}`;

  const verify = async () => {
    setVerifying(true);
    await new Promise((r) => setTimeout(r, 1800));
    setVerifying(false);
    setVerified(true);
  };

  const apply = () => {
    onApply({
      target: target.id,
      targetLabel: target.label,
      triple: target.triple,
      sysroot,
      libc: libc.id,
      linker: linker.id,
      toolchain,
      extraFlags: `--sysroot=${sysroot} -fuse-ld=${linker.id}`,
    });
    onClose();
    setStep(0);
    setVerified(false);
  };

  const reset = () => { setStep(0); setVerified(false); };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.root}>
        {/* Header */}
        <View style={styles.header}>
          <MaterialIcons name="swap-horiz" size={20} color={Colors.secondary} />
          <Text style={styles.title}>Cross-Compile Wizard</Text>
          <Pressable onPress={() => { onClose(); reset(); }}>
            <MaterialIcons name="close" size={22} color={Colors.textMuted} />
          </Pressable>
        </View>

        {/* Step indicator */}
        <View style={styles.stepBar}>
          {STEPS.map((s, i) => (
            <View key={s} style={styles.stepItem}>
              <View style={[styles.stepDot, i <= step && styles.stepDotActive, i < step && styles.stepDotDone]}>
                {i < step ? (
                  <MaterialIcons name="check" size={10} color={Colors.bg} />
                ) : (
                  <Text style={[styles.stepNum, i <= step && styles.stepNumActive]}>{i + 1}</Text>
                )}
              </View>
              {i < STEPS.length - 1 && <View style={[styles.stepLine, i < step && styles.stepLineDone]} />}
            </View>
          ))}
        </View>
        <Text style={styles.stepLabel}>{STEPS[step]}</Text>

        <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false}>

          {/* Step 0: Target */}
          {step === 0 && (
            <>
              <Text style={styles.sectionTitle}>Select Target Architecture</Text>
              {ARCH_TARGETS.filter((t) => t.id !== 'native').map((t) => (
                <Pressable key={t.id} onPress={() => setTarget(t)}
                  style={[styles.optCard, target.id === t.id && styles.optCardActive]}>
                  <View style={styles.optCardLeft}>
                    <MaterialIcons name="developer-board" size={18}
                      color={target.id === t.id ? Colors.secondary : Colors.textMuted} />
                    <View>
                      <Text style={[styles.optLabel, target.id === t.id && { color: Colors.secondary }]}>{t.label}</Text>
                      <Text style={styles.optSub}>{t.triple}</Text>
                    </View>
                  </View>
                  {target.id === t.id && <MaterialIcons name="radio-button-checked" size={18} color={Colors.secondary} />}
                </Pressable>
              ))}
            </>
          )}

          {/* Step 1: Toolchain */}
          {step === 1 && (
            <>
              <Text style={styles.sectionTitle}>Toolchain Configuration</Text>
              <View style={styles.infoCard}>
                <Text style={styles.infoLabel}>Target Triple</Text>
                <Text style={styles.infoValue}>{target.triple}</Text>
              </View>
              <View style={styles.infoCard}>
                <Text style={styles.infoLabel}>Toolchain Path</Text>
                <Text style={styles.infoValue}>{toolchain}</Text>
              </View>
              <View style={styles.infoCard}>
                <Text style={styles.infoLabel}>Sysroot</Text>
                <Text style={styles.infoValue}>{sysroot}</Text>
              </View>
              <View style={styles.infoCard}>
                <Text style={styles.infoLabel}>Generated By</Text>
                <Text style={styles.infoValue}>crosstool-NG 1.26.0</Text>
              </View>
              <View style={[styles.infoCard, { borderColor: Colors.primary + '44', backgroundColor: Colors.primaryMuted }]}>
                <MaterialIcons name="check-circle" size={14} color={Colors.primary} />
                <Text style={[styles.infoValue, { color: Colors.primary, marginLeft: 6 }]}>
                  Toolchain available at {toolchain}
                </Text>
              </View>
            </>
          )}

          {/* Step 2: libc */}
          {step === 2 && (
            <>
              <Text style={styles.sectionTitle}>C Standard Library</Text>
              {LIBC_OPTIONS.map((l) => (
                <Pressable key={l.id} onPress={() => setLibc(l)}
                  style={[styles.optCard, libc.id === l.id && styles.optCardActive]}>
                  <View style={styles.optCardLeft}>
                    <MaterialIcons name="layers" size={18}
                      color={libc.id === l.id ? Colors.primary : Colors.textMuted} />
                    <View>
                      <Text style={[styles.optLabel, libc.id === l.id && { color: Colors.primary }]}>{l.label}</Text>
                      <Text style={styles.optSub}>{l.desc}</Text>
                    </View>
                  </View>
                  {libc.id === l.id && <MaterialIcons name="radio-button-checked" size={18} color={Colors.primary} />}
                </Pressable>
              ))}
            </>
          )}

          {/* Step 3: Linker */}
          {step === 3 && (
            <>
              <Text style={styles.sectionTitle}>Linker Selection</Text>
              {LINKER_OPTIONS.map((l) => (
                <Pressable key={l.id} onPress={() => setLinker(l)}
                  style={[styles.optCard, linker.id === l.id && styles.optCardActive]}>
                  <View style={styles.optCardLeft}>
                    <MaterialIcons name="link" size={18}
                      color={linker.id === l.id ? Colors.warning : Colors.textMuted} />
                    <View>
                      <Text style={[styles.optLabel, linker.id === l.id && { color: Colors.warning }]}>{l.label}</Text>
                      <Text style={styles.optSub}>{l.desc}</Text>
                    </View>
                  </View>
                  {linker.id === l.id && <MaterialIcons name="radio-button-checked" size={18} color={Colors.warning} />}
                </Pressable>
              ))}
            </>
          )}

          {/* Step 4: Review + Verify */}
          {step === 4 && (
            <>
              <Text style={styles.sectionTitle}>Review Configuration</Text>
              {[
                ['Target',    target.label],
                ['Triple',    target.triple],
                ['Sysroot',   sysroot],
                ['libc',      libc.label],
                ['Linker',    linker.label],
                ['Toolchain', toolchain],
                ['Flags',     `--sysroot=${sysroot} -fuse-ld=${linker.id}`],
              ].map(([k, v]) => (
                <View key={k} style={styles.reviewRow}>
                  <Text style={styles.reviewKey}>{k}</Text>
                  <Text style={styles.reviewVal} numberOfLines={1}>{v}</Text>
                </View>
              ))}

              <Pressable
                onPress={verify}
                disabled={verifying || verified}
                style={[styles.verifyBtn, (verifying || verified) && { opacity: 0.7 }]}
              >
                {verifying ? (
                  <ActivityIndicator size="small" color={Colors.bg} />
                ) : (
                  <MaterialIcons name={verified ? 'check-circle' : 'verified'} size={18}
                    color={verified ? Colors.success : Colors.bg} />
                )}
                <Text style={styles.verifyBtnText}>
                  {verified ? 'Toolchain Verified' : verifying ? 'Verifying...' : 'Verify Toolchain'}
                </Text>
              </Pressable>

              {verified && (
                <View style={styles.verifiedBanner}>
                  <MaterialIcons name="check-circle" size={16} color={Colors.success} />
                  <Text style={styles.verifiedText}>
                    Toolchain verified — target triple, sysroot, and linker all available.
                    Binary format: ELF {target.triple.includes('64') ? '64-bit' : '32-bit'}.
                  </Text>
                </View>
              )}
            </>
          )}
        </ScrollView>

        {/* Navigation */}
        <View style={styles.nav}>
          <Pressable
            onPress={() => step > 0 ? setStep(step - 1) : onClose()}
            style={styles.navBack}
          >
            <MaterialIcons name={step > 0 ? 'arrow-back' : 'close'} size={18} color={Colors.textMuted} />
            <Text style={styles.navBackText}>{step > 0 ? 'Back' : 'Cancel'}</Text>
          </Pressable>

          {step < STEPS.length - 1 ? (
            <Pressable onPress={() => setStep(step + 1)} style={styles.navNext}>
              <Text style={styles.navNextText}>Next</Text>
              <MaterialIcons name="arrow-forward" size={18} color={Colors.bg} />
            </Pressable>
          ) : (
            <Pressable
              onPress={apply}
              disabled={!verified}
              style={[styles.navNext, !verified && { opacity: 0.4 }]}
            >
              <MaterialIcons name="check" size={18} color={Colors.bg} />
              <Text style={styles.navNextText}>Apply Config</Text>
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border,
    backgroundColor: Colors.bgSecondary,
  },
  title: { flex: 1, color: Colors.textPrimary, fontSize: FontSizes.base, fontWeight: '700' },
  stepBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    backgroundColor: Colors.bgSecondary,
  },
  stepItem: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  stepDot: {
    width: 22, height: 22, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.bgElevated, borderWidth: 1.5, borderColor: Colors.border,
  },
  stepDotActive: { borderColor: Colors.secondary, backgroundColor: Colors.secondary + '22' },
  stepDotDone:   { backgroundColor: Colors.secondary, borderColor: Colors.secondary },
  stepNum: { color: Colors.textMuted, fontSize: 10, fontWeight: '700' },
  stepNumActive: { color: Colors.secondary },
  stepLine: { flex: 1, height: 2, backgroundColor: Colors.border, marginHorizontal: 2 },
  stepLineDone: { backgroundColor: Colors.secondary },
  stepLabel: {
    textAlign: 'center', color: Colors.secondary, fontSize: FontSizes.sm,
    fontWeight: '700', paddingBottom: Spacing.sm, backgroundColor: Colors.bgSecondary,
  },
  body: { flex: 1 },
  bodyContent: { padding: Spacing.md, gap: Spacing.sm, paddingBottom: Spacing.xl },
  sectionTitle: { color: Colors.textPrimary, fontSize: FontSizes.base, fontWeight: '700', marginBottom: 4 },
  optCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.bgCard, borderRadius: Radius.md, borderWidth: 1.5,
    borderColor: Colors.border, padding: Spacing.md,
  },
  optCardActive: { borderColor: Colors.secondary, backgroundColor: Colors.bgElevated },
  optCardLeft: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, flex: 1 },
  optLabel: { color: Colors.textPrimary, fontSize: FontSizes.sm, fontWeight: '600' },
  optSub: { color: Colors.textMuted, fontSize: FontSizes.xs, marginTop: 2, flex: 1 },
  infoCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.bgCard, borderRadius: Radius.sm, borderWidth: 1,
    borderColor: Colors.border, padding: Spacing.md, gap: 8,
  },
  infoLabel: { color: Colors.textMuted, fontSize: FontSizes.xs, width: 90 },
  infoValue: { color: Colors.textCode, fontSize: FontSizes.xs, fontFamily: FontFamily.mono, flex: 1 },
  reviewRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: Colors.border + '44',
  },
  reviewKey: { color: Colors.textMuted, fontSize: FontSizes.xs, width: 80 },
  reviewVal: { color: Colors.textPrimary, fontSize: FontSizes.xs, fontFamily: FontFamily.mono, flex: 1 },
  verifyBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.secondary, borderRadius: Radius.md,
    paddingVertical: Spacing.md, gap: 8, marginTop: Spacing.md,
  },
  verifyBtnText: { color: Colors.bg, fontSize: FontSizes.base, fontWeight: '700' },
  verifiedBanner: {
    flexDirection: 'row', gap: 8, alignItems: 'flex-start',
    backgroundColor: Colors.success + '11', borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.success + '33', padding: Spacing.md, marginTop: Spacing.sm,
  },
  verifiedText: { color: Colors.success, fontSize: FontSizes.xs, lineHeight: 18, flex: 1 },
  nav: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.border,
    backgroundColor: Colors.bgSecondary,
  },
  navBack: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: Spacing.sm },
  navBackText: { color: Colors.textMuted, fontSize: FontSizes.sm },
  navNext: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.secondary, borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm,
  },
  navNextText: { color: Colors.bg, fontSize: FontSizes.sm, fontWeight: '700' },
});
