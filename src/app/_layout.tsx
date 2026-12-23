import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { CelebrationHost } from '@/components/celebration-host';
import { Colors } from '@/constants/theme';
import { HabitsProvider, useHabits } from '@/hooks/use-habits';
import { useHeaderOptions } from '@/hooks/use-header-options';

SplashScreen.preventAutoHideAsync();

function Navigator() {
  const { loaded, settings } = useHabits();
  const header = useHeaderOptions();
  // Wait for storage so returning users never flash the onboarding screen.
  if (!loaded) return null;

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!settings.onboarded}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
        <Stack.Protected guard={settings.onboarded}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="habit/[id]" options={{ ...header, headerShown: true, title: '' }} />
          <Stack.Screen
            name="habit-editor"
            options={{ ...header, presentation: 'modal', headerShown: true, title: 'New habit' }}
          />
        </Stack.Protected>
      </Stack>
      <CelebrationHost />
    </>
  );
}

/** React Navigation theme built from our palette so system surfaces (headers, tab bars) match. */
function navigationTheme(scheme: 'light' | 'dark') {
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const c = Colors[scheme];
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: c.accent,
      background: c.background,
      card: c.background,
      text: c.text,
      border: c.separator,
    },
  };
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={navigationTheme(colorScheme === 'dark' ? 'dark' : 'light')}>
      <HabitsProvider>
        <AnimatedSplashOverlay />
        <Navigator />
      </HabitsProvider>
    </ThemeProvider>
  );
}
