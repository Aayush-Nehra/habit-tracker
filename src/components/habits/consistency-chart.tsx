import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { dayScore, lastDays, parseKey, type Habit } from '@/lib/habits';

const CHART_HEIGHT = 96;
const CAP_HEIGHT = 16;

export type ChartRange = 7 | 14 | 30;

/** Short axis label: weekday letter for a week or two, day-of-month every 5th bar for a month. */
function axisLabel(key: string, index: number, days: ChartRange) {
  const date = parseKey(key);
  if (days <= 14) return date.toLocaleDateString(undefined, { weekday: 'narrow' });
  return index % 5 === 0 || index === days - 1 ? `${date.getDate()}` : '';
}

/**
 * Bars for the share of habits completed on each of the last `days` days, plus a one-line text
 * summary. Perfect days wear a ✓ cap so they don't rely on colour alone. For screen readers the
 * chart is one element: the summary, and for up to 14 days each day's percentage.
 */
export function ConsistencyChart({
  habits,
  today,
  days = 14,
}: {
  habits: Habit[];
  today: string;
  days?: ChartRange;
}) {
  const theme = useTheme();
  const keys = lastDays(days, today);
  const scores = keys.map((key) => {
    const { met, total } = dayScore(habits, key);
    return { key, met, total, ratio: total === 0 ? 0 : met / total, empty: total === 0 };
  });

  const met = scores.reduce((n, s) => n + s.met, 0);
  const total = scores.reduce((n, s) => n + s.total, 0);
  const perfect = scores.filter((s) => !s.empty && s.ratio === 1).length;
  const summary = total
    ? `You completed ${Math.round((met / total) * 100)}% of your habits over the last ${days} days, with ${perfect} perfect ${perfect === 1 ? 'day' : 'days'}.`
    : `No habits were scheduled in the last ${days} days.`;

  const detail =
    days <= 14
      ? scores
          .map((s) => {
            const name = parseKey(s.key).toLocaleDateString(undefined, { weekday: 'long' });
            return s.empty ? `${name}, none scheduled` : `${name}, ${Math.round(s.ratio * 100)}%`;
          })
          .join('. ')
      : '';

  return (
    <View style={styles.wrap}>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={`Consistency chart. ${summary} ${detail}`}
        style={[styles.row, { gap: days === 30 ? 2 : 4 }]}>
        {scores.map(({ key, ratio, empty }, i) => {
          const perfectDay = !empty && ratio === 1;
          return (
            <View key={key} style={styles.col}>
              <View style={styles.barArea}>
                {perfectDay && (
                  <ThemedText
                    type="caption"
                    maxFontSizeMultiplier={1.2}
                    style={[styles.cap, { color: theme.successText }]}>
                    ✓
                  </ThemedText>
                )}
                <View
                  style={[
                    styles.bar,
                    {
                      height: Math.max(4, ratio * (CHART_HEIGHT - CAP_HEIGHT)),
                      backgroundColor: perfectDay
                        ? theme.success
                        : ratio > 0
                          ? theme.accent
                          : theme.backgroundSelected,
                    },
                  ]}
                />
              </View>
              <ThemedText
                type="caption"
                themeColor="textSecondary"
                maxFontSizeMultiplier={1.2}
                numberOfLines={1}
                style={styles.label}>
                {axisLabel(key, i, days)}
              </ThemedText>
            </View>
          );
        })}
      </View>
      <ThemedText type="callout" themeColor="textSecondary">
        {summary}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.two },
  row: { flexDirection: 'row', alignItems: 'flex-end' },
  col: { flex: 1, alignItems: 'center', gap: Spacing.one },
  barArea: { height: CHART_HEIGHT, justifyContent: 'flex-end', alignSelf: 'stretch' },
  cap: { textAlign: 'center', height: CAP_HEIGHT, lineHeight: CAP_HEIGHT, fontWeight: 700 },
  bar: { borderRadius: 4, alignSelf: 'stretch' },
  label: { fontSize: 11, lineHeight: 14 },
});
