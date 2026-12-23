import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Layout, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** A big number with a caption, read by screen readers as "value, label". */
export function StatTile({ value, label }: { value: string; label: string }) {
  const theme = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={[styles.tile, { backgroundColor: theme.backgroundElement }]}>
      <ThemedText type="stat" maxFontSizeMultiplier={1.4}>
        {value}
      </ThemedText>
      <ThemedText type="caption" themeColor="textSecondary" maxFontSizeMultiplier={1.4}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, borderRadius: Radius.card, padding: Layout.cardPadding, gap: Spacing.half },
});
