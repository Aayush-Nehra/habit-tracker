import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/**
 * The "where am I today?" card: date, habits done, a progress bar, and (as `children`) the challenge.
 * The progress block is one screen-reader stop; the challenge content below stays individually focusable.
 */
export function TodaySummary({
  dateLabel,
  done,
  total,
  children,
}: {
  dateLabel: string;
  done: number;
  total: number;
  children?: ReactNode;
}) {
  const theme = useTheme();
  return (
    <Card tint="accent" style={styles.card}>
      <View
        accessible
        accessibilityRole="header"
        accessibilityLabel={`Today, ${done} of ${total} habits done`}
        style={styles.progress}>
        {dateLabel ? (
          <ThemedText type="caption" themeColor="textSecondary">
            {dateLabel}
          </ThemedText>
        ) : null}
        <ThemedText type="title">
          {done} of {total} done
        </ThemedText>
        <ProgressBar decorative value={total ? done / total : 0} />
      </View>
      {children ? (
        <>
          <View style={[styles.divider, { backgroundColor: theme.separator }]} />
          {children}
        </>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: Spacing.three },
  progress: { gap: Spacing.two },
  divider: { height: StyleSheet.hairlineWidth },
});
