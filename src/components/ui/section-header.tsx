import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

/** Small upper-case group label. Exposed as a heading so screen-reader users can jump between sections. */
export function SectionHeader({ title }: { title: string }) {
  return (
    <ThemedText
      type="caption"
      themeColor="textSecondary"
      accessibilityRole="header"
      style={styles.header}>
      {title.toUpperCase()}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  header: { letterSpacing: 0.5, marginTop: Spacing.two, marginBottom: -Spacing.one },
});
