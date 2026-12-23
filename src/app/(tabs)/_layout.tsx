import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { useTheme } from '@/hooks/use-theme';

type TabSymbol = { ios: string; iosActive: string; material: string };

const symbols = {
  today: { ios: 'checkmark.circle', iosActive: 'checkmark.circle.fill', material: 'check_circle' },
  insights: { ios: 'chart.bar', iosActive: 'chart.bar.fill', material: 'bar_chart' },
  settings: { ios: 'gearshape', iosActive: 'gearshape.fill', material: 'settings' },
} satisfies Record<string, TabSymbol>;

/** Tab icon: SF Symbol on iOS (filled when active), Material Symbol on Android/web. */
const icon = (s: TabSymbol) =>
  function TabIcon({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) {
    return (
      <SymbolView
        name={{
          ios: (focused ? s.iosActive : s.ios) as never,
          android: s.material as never,
          web: s.material as never,
        }}
        tintColor={color}
        size={size}
      />
    );
  };

/** Each tab owns a native Stack (see the `(today)`, `(insights)`, `(settings)` groups) that draws the large-title header. */
export default function TabsLayout() {
  const theme = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: { backgroundColor: theme.background, borderTopColor: theme.separator },
      }}>
      <Tabs.Screen name="(today)" options={{ title: 'Today', tabBarIcon: icon(symbols.today) }} />
      <Tabs.Screen
        name="(insights)"
        options={{ title: 'Insights', tabBarIcon: icon(symbols.insights) }}
      />
      <Tabs.Screen
        name="(settings)"
        options={{ title: 'Settings', tabBarIcon: icon(symbols.settings) }}
      />
    </Tabs>
  );
}
