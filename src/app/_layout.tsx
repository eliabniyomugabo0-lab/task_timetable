import { StatusBar } from 'expo-status-bar';
import { Stack } from 'expo-router';
import React from 'react';
import { useColorScheme, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { resolveDark, darkTheme, lightTheme } from '../theme';
import { useSettingsStore } from '../store/settings';

export default function RootLayout() {
  const mode = useSettingsStore((s) => s.settings.themeMode);
  const system = useColorScheme();
  const dark = resolveDark(mode, system);
  const theme = dark ? darkTheme : lightTheme;

  return (
    <SafeAreaProvider>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.bg },
          animation: Platform.OS === 'web' ? undefined : 'fade',
        }}
      >
        <Stack.Screen name="(app)" />
        <Stack.Screen name="task/[id]" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
