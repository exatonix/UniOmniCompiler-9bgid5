// Powered by OnSpace.AI
import { MaterialIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform } from 'react-native';
import { Colors } from '@/constants/theme';
import { useSettings } from '@/hooks/useSettings';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { activeTheme } = useSettings();

  const tabBarStyle = {
    height: Platform.select({ ios: insets.bottom + 56, android: insets.bottom + 56, default: 64 }),
    paddingTop: 6,
    paddingBottom: Platform.select({ ios: insets.bottom + 6, android: insets.bottom + 6, default: 6 }),
    backgroundColor: activeTheme.bgSecondary,
    borderTopWidth: 1,
    borderTopColor: activeTheme.border,
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle,
        tabBarActiveTintColor: activeTheme.primary,
        tabBarInactiveTintColor: activeTheme.textMuted,
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index"    options={{ title: 'GUI',     tabBarIcon: ({ color, size }) => <MaterialIcons name="dashboard"  size={size} color={color} /> }} />
      <Tabs.Screen name="cli"      options={{ title: 'CLI',     tabBarIcon: ({ color, size }) => <MaterialIcons name="terminal"   size={size} color={color} /> }} />
      <Tabs.Screen name="viewer"   options={{ title: 'Viewer',  tabBarIcon: ({ color, size }) => <MaterialIcons name="memory"     size={size} color={color} /> }} />
      <Tabs.Screen name="history"  options={{ title: 'History', tabBarIcon: ({ color, size }) => <MaterialIcons name="history"    size={size} color={color} /> }} />
      <Tabs.Screen name="docs"     options={{ title: 'Docs',    tabBarIcon: ({ color, size }) => <MaterialIcons name="menu-book"  size={size} color={color} /> }} />
      <Tabs.Screen name="settings" options={{ title: 'Config',  tabBarIcon: ({ color, size }) => <MaterialIcons name="settings"   size={size} color={color} /> }} />
    </Tabs>
  );
}
