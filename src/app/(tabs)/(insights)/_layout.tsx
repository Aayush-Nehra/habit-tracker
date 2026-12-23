import { Stack } from 'expo-router';

import { useLargeTitleOptions } from '@/hooks/use-header-options';

export default function InsightsLayout() {
  return (
    <Stack screenOptions={useLargeTitleOptions()}>
      <Stack.Screen name="insights" options={{ title: 'Insights' }} />
    </Stack>
  );
}
