import { useTheme } from '@/hooks/use-theme';

/** Native-stack header styling shared by every navigator so headers match the design system. */
export function useHeaderOptions() {
  const theme = useTheme();
  return {
    headerTintColor: theme.accent,
    headerShadowVisible: false,
    headerStyle: { backgroundColor: theme.background },
    headerLargeStyle: { backgroundColor: theme.background },
    headerTitleStyle: { color: theme.text },
    headerLargeTitleStyle: { color: theme.text },
  };
}

/** Same, for screens that show an iOS large title (collapses as the content scrolls). */
export function useLargeTitleOptions() {
  return { ...useHeaderOptions(), headerLargeTitleEnabled: true, headerLargeTitleShadowVisible: false };
}
