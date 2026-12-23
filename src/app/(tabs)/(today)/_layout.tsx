import { router, Stack } from 'expo-router';
import { Pressable } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { useLargeTitleOptions } from '@/hooks/use-header-options';
import { useTheme } from '@/hooks/use-theme';

export default function TodayLayout() {
  const theme = useTheme();
  const header = useLargeTitleOptions();
  return (
    <Stack screenOptions={header}>
      <Stack.Screen
        name="index"
        options={{
          title: 'Today',
          headerRight: () => (
            <Pressable
              onPress={() => router.push('/habit-editor')}
              accessibilityRole="button"
              accessibilityLabel="New habit"
              hitSlop={12}>
              <SymbolView
                name={{ ios: 'plus.circle.fill', android: 'add_circle', web: 'add_circle' }}
                tintColor={theme.accent}
                size={28}
              />
            </Pressable>
          ),
        }}
      />
    </Stack>
  );
}
