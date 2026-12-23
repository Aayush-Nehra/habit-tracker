import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedView } from '@/components/themed-view';
import { Layout, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/**
 * Shared screen chrome: scrolling content in a centred max-width column.
 *
 * The native header (see the stack layouts) owns the top safe area, and its large title only
 * collapses when the ScrollView is the screen's first child, so the ScrollView is the root here.
 * Pass `safeTop` for screens that have no header (onboarding).
 */
export function Screen({
  children,
  safeTop = false,
}: {
  children: ReactNode;
  safeTop?: boolean;
}) {
  const theme = useTheme();
  const scroll = (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );

  if (!safeTop) return scroll;
  return (
    <ThemedView style={styles.fill}>
      <SafeAreaView style={styles.fill} edges={['top', 'left', 'right']}>
        {scroll}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    padding: Layout.screenPadding,
    paddingBottom: Spacing.five,
    gap: Spacing.three,
  },
});
