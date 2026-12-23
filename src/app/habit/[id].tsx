import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Heatmap } from '@/components/habits/heatmap';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { HeaderButton } from '@/components/ui/header-button';
import { SectionHeader } from '@/components/ui/section-header';
import { StatTile } from '@/components/ui/stat-tile';
import { Spacing } from '@/constants/theme';
import { useHabits } from '@/hooks/use-habits';
import {
  bestStreak,
  completionRate,
  currentStreak,
  formatTime,
  isMet,
  progressOn,
  totalCompletions,
} from '@/lib/habits';

/** Screen 3 of 6: one habit's history. */
export default function HabitDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { habits, today, logHabit } = useHabits();
  const habit = habits.find((h) => h.id === id);

  if (!habit) {
    return (
      <Screen>
        <ThemedText themeColor="textSecondary">This habit no longer exists.</ThemedText>
      </Screen>
    );
  }

  const done = isMet(habit, today);
  const logLabel = done
    ? habit.kind === 'count'
      ? 'Undo last entry'
      : 'Mark as not done'
    : habit.kind === 'count'
      ? 'Log one now'
      : 'Mark as done today';

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerRight: () => (
            <HeaderButton
              label="Edit"
              onPress={() => router.push({ pathname: '/habit-editor', params: { id: habit.id } })}
            />
          ),
        }}
      />
      <ThemedText type="title" accessibilityRole="header">
        {habit.emoji} {habit.name}
      </ThemedText>
      <View>
        <ThemedText type="callout" themeColor="textSecondary">
          {habit.kind === 'count' ? `${habit.target} times a day` : 'Once a day'}
          {habit.kind === 'count' ? `  ·  Today ${progressOn(habit, today)}/${habit.target}` : ''}
        </ThemedText>
        {habit.reminder ? (
          <ThemedText type="callout" themeColor="textSecondary">
            Reminder {formatTime(habit.reminder)}
          </ThemedText>
        ) : null}
      </View>

      <View style={styles.stats}>
        <StatTile value={`${currentStreak(habit, today)}`} label="Current streak" />
        <StatTile value={`${bestStreak(habit)}`} label="Best streak" />
        <StatTile value={`${Math.round(completionRate(habit, 30, today) * 100)}%`} label="Last 30 days" />
      </View>
      <ThemedText type="caption" themeColor="textSecondary">
        {totalCompletions(habit)} days completed in total
      </ThemedText>

      <SectionHeader title="Last 10 weeks" />
      <Heatmap habit={habit} today={today} />

      <Button
        label={logLabel}
        variant={done ? 'secondary' : 'primary'}
        onPress={() => logHabit(habit.id)}
        style={styles.log}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: Spacing.two },
  log: { marginTop: Spacing.two },
});
