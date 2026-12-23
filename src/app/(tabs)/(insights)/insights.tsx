import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ConsistencyChart, type ChartRange } from '@/components/habits/consistency-chart';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ListRow } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { SectionHeader } from '@/components/ui/section-header';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { StatTile } from '@/components/ui/stat-tile';
import { Radius, Spacing } from '@/constants/theme';
import { useHabits } from '@/hooks/use-habits';
import { useTheme } from '@/hooks/use-theme';
import {
  addDays,
  completionRate,
  dayScore,
  habitsOn,
  isMet,
  lastDays,
  parseKey,
  perfectStreak,
  totalCompletions,
} from '@/lib/habits';

const pct = (n: number) => `${Math.round(n * 100)}%`;

const RANGES: { value: `${ChartRange}`; label: string }[] = [
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
];

/** Sunday-based week start, matching the habit heatmap columns. */
const weekStart = (key: string) => addDays(key, -parseKey(key).getDay());

/** Group label for a week of history, relative to today's week. */
function weekLabel(start: string, today: string) {
  const current = weekStart(today);
  if (start === current) return 'This week';
  if (start === addDays(current, -7)) return 'Last week';
  return `Week of ${parseKey(start).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
}

/** Screen 2 of 6: accountability. How consistent have I been, and what did I do on each day? */
export default function InsightsScreen() {
  const theme = useTheme();
  const { habits, today, badges } = useHabits();
  const [range, setRange] = useState<`${ChartRange}`>('7');

  if (habits.length === 0) {
    return (
      <Screen>
        <EmptyState
          icon="📈"
          title="Nothing to show yet"
          message="Track a habit for a few days and your consistency will show up here."
          actionLabel="Go to Today"
          onAction={() => router.navigate('/')}
        />
      </Screen>
    );
  }

  const week = lastDays(7, today).map((k) => dayScore(habits, k));
  const weekMet = week.reduce((n, d) => n + d.met, 0);
  const weekTotal = week.reduce((n, d) => n + d.total, 0);
  const totalDone = habits.reduce((n, h) => n + totalCompletions(h), 0);

  // History: most recent days that had at least one habit to do.
  const history = lastDays(30, today)
    .reverse()
    .filter((k) => habitsOn(habits, k).length > 0)
    .slice(0, 14);

  return (
    <Screen>
      <View style={styles.stats}>
        <StatTile value={`${perfectStreak(habits, today)}`} label="Perfect-day streak" />
        <StatTile value={weekTotal ? pct(weekMet / weekTotal) : '–'} label="Last 7 days" />
        <StatTile value={`${totalDone}`} label="Check-ins" />
      </View>

      <SectionHeader title="Consistency" />
      <SegmentedControl
        accessibilityLabel="Chart range"
        options={RANGES}
        value={range}
        onChange={setRange}
      />
      <ConsistencyChart habits={habits} today={today} days={Number(range) as ChartRange} />

      {badges.length > 0 && (
        <>
          <SectionHeader title="Badges" />
          <View style={styles.badges}>
            {badges.map((b) => (
              <View
                key={`${b.length}-${b.earnedOn}`}
                accessible
                accessibilityLabel={`${b.length}-day challenge badge`}
                style={[styles.badge, { backgroundColor: theme.accentSoft }]}>
                <ThemedText type="callout" style={{ color: theme.accentText, fontWeight: 700 }}>
                  🏆 {b.length}-day
                </ThemedText>
              </View>
            ))}
          </View>
        </>
      )}

      <SectionHeader title="By habit (30 days)" />
      {habits.map((h) => {
        const rate = pct(completionRate(h, 30, today));
        return (
          <ListRow
            key={h.id}
            title={`${h.emoji} ${h.name}`}
            trailing={
              <ThemedText type="callout" style={{ fontWeight: 700 }}>
                {rate}
              </ThemedText>
            }
            chevron
            accessibilityLabel={`${h.name}, ${rate} in the last 30 days`}
            accessibilityHint="Opens habit details"
            onPress={() => router.push({ pathname: '/habit/[id]', params: { id: h.id } })}
          />
        );
      })}

      <SectionHeader title="History" />
      {history.flatMap((k, i) => {
        const { met, total } = dayScore(habits, k);
        const doneHabits = habitsOn(habits, k).filter((h) => isMet(h, k));
        const day =
          k === today
            ? 'Today'
            : parseKey(k).toLocaleDateString(undefined, {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              });
        const start = weekStart(k);
        const startsGroup = i === 0 || weekStart(history[i - 1]) !== start;
        const row = (
          <ListRow
            key={k}
            title={day}
            subtitle={doneHabits.length ? doneHabits.map((h) => h.emoji).join(' ') : 'Nothing logged'}
            accessibilityLabel={`${day}, ${met} of ${total} habits done`}
            trailing={
              <ThemedText
                type="callout"
                style={{
                  fontWeight: 700,
                  color: met === total ? theme.successText : theme.textSecondary,
                }}>
                {met}/{total}
              </ThemedText>
            }
          />
        );
        return startsGroup
          ? [
              <ThemedText
                key={`week-${start}`}
                type="callout"
                accessibilityRole="header"
                style={styles.week}>
                {weekLabel(start, today)}
              </ThemedText>,
              row,
            ]
          : [row];
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: Spacing.two },
  week: { fontWeight: 700, marginTop: Spacing.two },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  badge: { borderRadius: Radius.pill, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two },
});
