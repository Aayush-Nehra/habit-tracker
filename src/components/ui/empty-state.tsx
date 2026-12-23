import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';

/** Centered icon + explanation + one primary action. The emoji is decorative and hidden from screen readers. */
export function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}: {
  icon: string;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.wrap}>
      <ThemedText style={styles.icon} accessibilityElementsHidden importantForAccessibility="no">
        {icon}
      </ThemedText>
      <ThemedText type="headline" style={styles.center}>
        {title}
      </ThemedText>
      {message ? (
        <ThemedText type="callout" themeColor="textSecondary" style={styles.center}>
          {message}
        </ThemedText>
      ) : null}
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} style={styles.action} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: Spacing.two, paddingVertical: Spacing.five },
  icon: { fontSize: 48, lineHeight: 58 },
  center: { textAlign: 'center' },
  action: { alignSelf: 'stretch', marginTop: Spacing.two },
});
