// Powered by OnSpace.AI
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AlertProvider } from '@/template';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { HistoryProvider } from '@/contexts/HistoryContext';
import { BookmarksProvider } from '@/contexts/BookmarksContext';

export default function RootLayout() {
  return (
    <AlertProvider>
      <SafeAreaProvider>
        <SettingsProvider>
          <HistoryProvider>
            <BookmarksProvider>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(tabs)" />
              </Stack>
            </BookmarksProvider>
          </HistoryProvider>
        </SettingsProvider>
      </SafeAreaProvider>
    </AlertProvider>
  );
}
