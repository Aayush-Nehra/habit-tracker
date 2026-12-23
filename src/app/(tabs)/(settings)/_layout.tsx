import { Stack } from 'expo-router';

import { useLargeTitleOptions } from '@/hooks/use-header-options';

export default function SettingsLayout() {
  return (
    <Stack screenOptions={useLargeTitleOptions()}>
      <Stack.Screen name="settings" options={{ title: 'Settings' }} />
    </Stack>
  );
}
