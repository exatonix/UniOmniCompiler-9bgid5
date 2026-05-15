// Powered by OnSpace.AI
// Language Installer UI — manage language installs with progress simulation
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { FontSizes, Spacing, Radius, FontFamily } from '@/constants/theme';
import { LANGUAGES, LANGUAGE_CATEGORIES, Language } from '@/constants/config';
import { fetchInstalledLanguages, installLanguage, uninstallLanguage } from '@/services/snippetsService';
import { getDeviceId } from '@/services/settingsService';

interface Props { theme: any; }

const INSTALL_SIZES: Record<string, string> = {
  c: '48 MB', cpp: '52 MB', ada: '124 MB', rust: '680 MB', go: '340 MB',
  python3: '28 MB', python2: '22 MB', java: '210 MB', kotlin: '85 MB',
  scala: '180 MB', haskell: '820 MB', ocaml: '95 MB', swift: '420 MB',
  csharp: '310 MB', javascript: '42 MB', typescript: '48 MB',
  ruby: '35 MB', perl: '18 MB', lua: '12 MB', bash: '4 MB', zsh: '6 MB',
  default: '40 MB',
};

export function LanguageInstaller({ theme }: Props) {
  const [installed, setInstalled] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [installing, setInstalling] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState('All');
  const [deviceId, setDeviceId] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    (async () => {
      const id = await getDeviceId();
      setDeviceId(id);
      const { data } = await fetchInstalledLanguages(id);
      // Merge with hardcoded installed ones
      const base: Record<string, string> = {};
      for (const lang of LANGUAGES) {
        if (lang.installed) base[lang.id] = lang.defaultVersion;
      }
      setInstalled({ ...base, ...data });
      setLoading(false);
    })();
  }, []);

  const handleInstall = useCallback(async (lang: Language) => {
    setInstalling(prev => ({ ...prev, [lang.id]: 0 }));
    // Simulate download progress
    for (let pct = 10; pct <= 90; pct += 15) {
      await new Promise(r => setTimeout(r, 200));
      setInstalling(prev => ({ ...prev, [lang.id]: pct }));
    }
    await installLanguage(deviceId, lang.id, lang.defaultVersion);
    setInstalling(prev => { const n = { ...prev }; delete n[lang.id]; return n; });
    setInstalled(prev => ({ ...prev, [lang.id]: lang.defaultVersion }));
  }, [deviceId]);

  const handleUninstall = useCallback(async (lang: Language) => {
    if (lang.installed) return; // Can't uninstall system ones
    await uninstallLanguage(deviceId, lang.id);
    setInstalled(prev => { const n = { ...prev }; delete n[lang.id]; return n; });
  }, [deviceId]);

  const filtered = LANGUAGES.filter(l => {
    const catMatch = filter === 'All' || l.category === filter;
    const searchMatch = !search || l.name.toLowerCase().includes(search.toLowerCase()) || l.id.includes(search.toLowerCase());
    return catMatch && searchMatch;
  });

  const installedCount = Object.keys(installed).length;

  return (
    <View style={[styles.root, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <View style={[styles.header, { backgroundColor: theme.bgElevated, borderBottomColor: theme.border }]}>
        <MaterialIcons name="download" size={16} color={theme.secondary} />
        <Text style={[styles.title, { color: theme.text }]}>Language Installer</Text>
        <View style={[styles.countBadge, { backgroundColor: theme.primary + '22' }]}>
          <Text style={[styles.countText, { color: theme.primary }]}>{installedCount} installed</Text>
        </View>
      </View>

      {/* Category filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={[styles.catBar, { borderBottomColor: theme.border }]}>
        {LANGUAGE_CATEGORIES.map(cat => (
          <Pressable key={cat} onPress={() => setFilter(cat)}
            style={[styles.catChip, { backgroundColor: theme.bgElevated, borderColor: theme.border },
              filter === cat && { borderColor: theme.secondary, backgroundColor: theme.secondary + '22' }]}>
            <Text style={[styles.catChipText, { color: filter === cat ? theme.secondary : theme.textMuted }]}>{cat}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {loading ? (
        <ActivityIndicator color={theme.secondary} style={{ margin: Spacing.xl }} />
      ) : (
        <ScrollView style={styles.list} contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false} nestedScrollEnabled>
          {filtered.map(lang => {
            const isInstalled = !!installed[lang.id];
            const isInstalling = lang.id in installing;
            const progress = installing[lang.id] ?? 0;
            const isSystem = lang.installed;
            const size = INSTALL_SIZES[lang.id] || INSTALL_SIZES.default;

            return (
              <View key={lang.id} style={[styles.langRow, { borderBottomColor: theme.border + '44' }]}>
                <View style={styles.langInfo}>
                  <View style={styles.langNameRow}>
                    <Text style={[styles.langName, { color: theme.text }]}>{lang.name}</Text>
                    {isSystem && (
                      <View style={[styles.systemTag, { backgroundColor: theme.primary + '22' }]}>
                        <Text style={[styles.systemTagText, { color: theme.primary }]}>System</Text>
                      </View>
                    )}
                    {isInstalled && !isSystem && (
                      <View style={[styles.installedTag, { backgroundColor: theme.secondary + '22' }]}>
                        <MaterialIcons name="check-circle" size={10} color={theme.secondary} />
                        <Text style={[styles.installedTagText, { color: theme.secondary }]}>{installed[lang.id]}</Text>
                      </View>
                    )}
                  </View>
                  <Text style={[styles.langDesc, { color: theme.textMuted }]} numberOfLines={1}>
                    {lang.compiler} · {lang.category} · {size}
                  </Text>
                  {isInstalling && (
                    <View style={[styles.progressBar, { backgroundColor: theme.bgElevated }]}>
                      <View style={[styles.progressFill, { width: `${progress}%` as any, backgroundColor: theme.secondary }]} />
                    </View>
                  )}
                </View>
                <View style={styles.langActions}>
                  {isInstalled ? (
                    isSystem ? (
                      <View style={[styles.btn, { backgroundColor: theme.primary + '11', borderColor: theme.primary + '44' }]}>
                        <MaterialIcons name="lock" size={13} color={theme.primary} />
                        <Text style={[styles.btnText, { color: theme.primary }]}>Built-in</Text>
                      </View>
                    ) : (
                      <Pressable onPress={() => handleUninstall(lang)}
                        style={[styles.btn, { backgroundColor: theme.error ? theme.error + '18' : '#ff555518', borderColor: theme.error ? theme.error + '44' : '#ff555544' }]}>
                        <MaterialIcons name="delete" size={13} color={theme.error || '#ff5555'} />
                        <Text style={[styles.btnText, { color: theme.error || '#ff5555' }]}>Remove</Text>
                      </Pressable>
                    )
                  ) : isInstalling ? (
                    <View style={[styles.btn, { backgroundColor: theme.secondary + '11', borderColor: theme.secondary + '44' }]}>
                      <ActivityIndicator size="small" color={theme.secondary} />
                      <Text style={[styles.btnText, { color: theme.secondary }]}>{progress}%</Text>
                    </View>
                  ) : (
                    <Pressable onPress={() => handleInstall(lang)}
                      style={[styles.btn, { backgroundColor: theme.secondary + '22', borderColor: theme.secondary }]}>
                      <MaterialIcons name="download" size={13} color={theme.secondary} />
                      <Text style={[styles.btnText, { color: theme.secondary }]}>Install</Text>
                    </Pressable>
                  )}
                </View>
              </View>
            );
          })}
        </ScrollView>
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
  countBadge: { borderRadius: Radius.pill, paddingHorizontal: 8, paddingVertical: 2 },
  countText: { fontSize: 10, fontWeight: '700' },
  catBar: { maxHeight: 40, borderBottomWidth: 1, paddingHorizontal: Spacing.sm, paddingVertical: 4 },
  catChip: {
    borderRadius: Radius.pill, paddingHorizontal: 10, paddingVertical: 4,
    marginRight: 6, borderWidth: 1,
  },
  catChipText: { fontSize: 10, fontWeight: '600' },
  list: { maxHeight: 400 },
  listContent: { paddingBottom: Spacing.md },
  langRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, borderBottomWidth: 1,
  },
  langInfo: { flex: 1, gap: 2 },
  langNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  langName: { fontSize: FontSizes.sm, fontWeight: '700' },
  systemTag: { borderRadius: Radius.pill, paddingHorizontal: 6, paddingVertical: 2 },
  systemTagText: { fontSize: 9, fontWeight: '700' },
  installedTag: { flexDirection: 'row', alignItems: 'center', gap: 2, borderRadius: Radius.pill, paddingHorizontal: 6, paddingVertical: 2 },
  installedTagText: { fontSize: 9, fontWeight: '700' },
  langDesc: { fontSize: 10, fontFamily: FontFamily.mono },
  progressBar: { height: 4, borderRadius: Radius.pill, marginTop: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: Radius.pill },
  langActions: { marginLeft: Spacing.sm },
  btn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: Radius.sm, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 4,
    minWidth: 72, justifyContent: 'center',
  },
  btnText: { fontSize: 10, fontWeight: '700' },
});
