import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Layout, MinTarget, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Rounded surface on `backgroundElement`. Use `tint="accent"` for informational callouts. */
export function Card({
  children,
  tint,
  style,
}: {
  children: ReactNode;
  tint?: 'accent';
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: tint === 'accent' ? theme.accentSoft : theme.backgroundElement },
        style,
      ]}>
      {children}
    </View>
  );
}

/**
 * Standard row: optional leading slot, title + subtitle, optional trailing slot and chevron.
 * Pass `onPress` to make it a button; without it the row is static content.
 */
export function ListRow({
  title,
  subtitle,
  leading,
  trailing,
  chevron,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  style,
}: {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  chevron?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useTheme();
  const content = (
    <>
      {leading}
      <View style={styles.text}>
        <ThemedText type="body">{title}</ThemedText>
        {subtitle ? (
          <ThemedText type="caption" themeColor="textSecondary">
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      {trailing}
      {chevron ? (
        <ThemedText type="headline" themeColor="textSecondary" importantForAccessibility="no" accessibilityElementsHidden>
          ›
        </ThemedText>
      ) : null}
    </>
  );

  if (!onPress) {
    return (
      <View style={[styles.row, { backgroundColor: theme.backgroundElement }, style]}>{content}</View>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement },
        style,
      ]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: Radius.card, padding: Layout.cardPadding, gap: Spacing.two },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: MinTarget,
    borderRadius: Radius.card,
    padding: Layout.cardPadding,
  },
  text: { flex: 1, gap: Spacing.half },
});
