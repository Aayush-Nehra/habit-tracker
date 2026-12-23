import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ListRow } from '@/components/ui/card';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { addDays, isMet, parseKey, progressOn, type Habit } from '@/lib/habits';

const DETAIL_DAYS = 14;

/** Visual states of one day. Each has a shape cue (outline / half fill / ✓), not just a colour. */
type Level = 'none' | 'partial' | 'done';

function levelOf(habit: Habit, key: string): Level {
  if (isMet(habit, key)) return 'done';
  return progressOn(habit, key) > 0 ? 'partial' : 'none';
}

function Cell({ level, today }: { level: Level | 'off'; today?: boolean }) {
  const theme = useTheme();
  if (level === 'off') return <View style={styles.cell} />;
  return (
    <View
      style={[
        styles.cell,
        {
          // Outline (>= 3:1 against the background) keeps empty days visible; fills show progress.
          borderColor: today ? theme.accent : level === 'done' ? 'transparent' : theme.outline,
          borderWidth: today ? 2.5 : 1.5,
          backgroundColor:
            level === 'done' ? theme.success : level === 'partial' ? theme.successSoft : 'transparent',
        },
      ]}>
      {level === 'done' && (
        <ThemedText
          maxFontSizeMultiplier={1}
          style={[styles.check, { color: theme.onSuccess }]}>
          ✓
        </ThemedText>
      )}
      {level === 'partial' && <View style={[styles.half, { backgroundColor: theme.success }]} />}
    </View>
  );
}

/**
 * Calendar-style grid (weeks as columns, Sun–Sat rows) of the last `weeks` weeks for one habit,
 * with month labels and a legend. The grid is a single screen-reader element carrying a summary;
 * the optional day list underneath gives everyone a readable day-by-day view.
 */
export function Heatmap({ habit, today, weeks = 10 }: { habit: Habit; today: string; weeks?: number }) {
  const theme = useTheme();
  const [showList, setShowList] = useState(false);

  // Align the last column so `today` sits in its weekday row.
  const lastColumnStart = addDays(today, -parseKey(today).getDay());
  const columns = Array.from({ length: weeks }, (_, w) => {
    const start = addDays(lastColumnStart, (w - (weeks - 1)) * 7);
    return { start, days: Array.from({ length: 7 }, (_, d) => addDays(start, d)) };
  });

  const inRange = (key: string) => key <= today && key >= habit.createdAt;
  const tracked = columns.flatMap((c) => c.days).filter(inRange);
  const doneDays = tracked.filter((k) => isMet(habit, k)).length;
  const summary = `${habit.name} history, last ${weeks} weeks: completed ${doneDays} of ${tracked.length} days.`;

  const recent = Array.from({ length: DETAIL_DAYS }, (_, i) => addDays(today, -i)).filter(inRange);
  const dayName = (key: string) =>
    key === today
      ? 'Today'
      : parseKey(key).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  const status = (key: string) => {
    const level = levelOf(habit, key);
    if (level === 'done') return 'Done';
    if (level === 'partial') return `${progressOn(habit, key)} of ${habit.target}`;
    return 'Missed';
  };

  return (
    <View style={styles.wrap}>
      <View accessible accessibilityRole="image" accessibilityLabel={summary}>
        <View style={styles.grid}>
          {columns.map((col, i) => {
            const month = parseKey(col.start).toLocaleDateString(undefined, { month: 'short' });
            const prev = i > 0 ? parseKey(columns[i - 1].start).getMonth() : -1;
            const showMonth = parseKey(col.start).getMonth() !== prev;
            return (
              <View key={col.start} style={styles.column}>
                <ThemedText
                  type="caption"
                  themeColor="textSecondary"
                  maxFontSizeMultiplier={1.2}
                  numberOfLines={1}
                  style={styles.month}>
                  {showMonth ? month : ''}
                </ThemedText>
                {col.days.map((key) => (
                  <Cell
                    key={key}
                    level={inRange(key) ? levelOf(habit, key) : 'off'}
                    today={key === today}
                  />
                ))}
              </View>
            );
          })}
        </View>
      </View>

      <View
        accessible
        accessibilityLabel={
          habit.kind === 'count' ? 'Legend: missed, partly done, done' : 'Legend: missed, done'
        }
        style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={styles.legendCell}>
            <Cell level="none" />
          </View>
          <ThemedText type="caption" themeColor="textSecondary">
            Missed
          </ThemedText>
        </View>
        {habit.kind === 'count' && (
          <View style={styles.legendItem}>
            <View style={styles.legendCell}>
              <Cell level="partial" />
            </View>
            <ThemedText type="caption" themeColor="textSecondary">
              Partly
            </ThemedText>
          </View>
        )}
        <View style={styles.legendItem}>
          <View style={styles.legendCell}>
            <Cell level="done" />
          </View>
          <ThemedText type="caption" themeColor="textSecondary">
            Done
          </ThemedText>
        </View>
      </View>

      <Pressable
        onPress={() => setShowList((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded: showList }}
        accessibilityLabel={showList ? 'Hide recent days' : 'Show recent days'}
        style={styles.toggle}>
        <ThemedText type="callout" style={{ color: theme.accentText, fontWeight: 600 }}>
          {showList ? 'Hide recent days' : 'Show recent days'}
        </ThemedText>
      </Pressable>
      {showList &&
        recent.map((key) => (
          <ListRow
            key={key}
            title={dayName(key)}
            accessibilityLabel={`${dayName(key)}, ${status(key)}`}
            trailing={
              <ThemedText
                type="callout"
                style={{
                  fontWeight: 700,
                  color: levelOf(habit, key) === 'done' ? theme.successText : theme.textSecondary,
                }}>
                {status(key)}
              </ThemedText>
            }
          />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.two },
  grid: { flexDirection: 'row', gap: 4 },
  column: { flex: 1, gap: 4 },
  month: { fontSize: 11, lineHeight: 14, height: 14 },
  cell: {
    aspectRatio: 1,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  check: { fontSize: 13, lineHeight: 16, fontWeight: 700 },
  half: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '50%' },
  legend: { flexDirection: 'row', gap: Spacing.three, alignItems: 'center' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  legendCell: { width: 20 },
  toggle: { minHeight: 44, justifyContent: 'center' },
});
