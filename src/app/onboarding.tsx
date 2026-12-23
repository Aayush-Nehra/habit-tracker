import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { EMPTY_HABIT, HabitForm, SUGGESTIONS } from '@/components/habits/habit-form';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';
import { Radius, Spacing } from '@/constants/theme';
import { useHabits } from '@/hooks/use-habits';
import { useTheme } from '@/hooks/use-theme';
import type { NewHabit } from '@/lib/habits';
import { remindersSupported, requestReminderPermission } from '@/lib/notifications';

const STEPS = 2;

/** "Step 1 of 2" with a segmented bar; spoken as one label. */
function StepIndicator({ step }: { step: number }) {
  const theme = useTheme();
  return (
    <View accessible accessibilityLabel={`Step ${step} of ${STEPS}`} style={styles.steps}>
      <ThemedText type="caption" themeColor="textSecondary">
        Step {step} of {STEPS}
      </ThemedText>
      <View style={styles.bars}>
        {Array.from({ length: STEPS }, (_, i) => (
          <View
            key={i}
            style={[
              styles.bar,
              { backgroundColor: i < step ? theme.accent : theme.backgroundSelected },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

/** A large selectable suggestion (radio semantics). */
function SuggestionCard({
  suggestion,
  selected,
  onPress,
}: {
  suggestion: (typeof SUGGESTIONS)[number];
  selected: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const detail = suggestion.kind === 'count' ? `${suggestion.target} times a day` : 'Once a day';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${suggestion.name}, ${detail}`}
      style={[
        styles.suggestion,
        {
          backgroundColor: selected ? theme.accentSoft : theme.backgroundElement,
          borderColor: selected ? theme.accent : 'transparent',
        },
      ]}>
      <ThemedText style={styles.suggestionEmoji} importantForAccessibility="no" accessibilityElementsHidden>
        {suggestion.emoji}
      </ThemedText>
      <View style={styles.suggestionText}>
        <ThemedText type="headline">{suggestion.name}</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          {detail}
        </ThemedText>
      </View>
      {selected && (
        <ThemedText type="title" style={{ color: theme.accent }} importantForAccessibility="no" accessibilityElementsHidden>
          ✓
        </ThemedText>
      )}
    </Pressable>
  );
}

/**
 * Screen 6 of 6 (shown once): pick a first habit, which starts the 3-day challenge,
 * then offer reminders once the user has seen the value.
 */
export default function OnboardingScreen() {
  const { completeOnboarding } = useHabits();
  const [step, setStep] = useState<'habit' | 'reminders'>('habit');
  const [habit, setHabit] = useState<NewHabit>(EMPTY_HABIT);

  if (step === 'habit') {
    return (
      <Screen safeTop>
        <StepIndicator step={1} />
        <ThemedText type="title" accessibilityRole="header">
          Build a habit in 3 days <ThemedText importantForAccessibility="no" accessibilityElementsHidden>🌱</ThemedText>
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          Pick one small habit. Show up for three days in a row and you’ll earn your first badge.
        </ThemedText>

        <View accessibilityRole="radiogroup" accessibilityLabel="Quick start habits" style={styles.suggestions}>
          {SUGGESTIONS.map((s) => (
            <SuggestionCard
              key={s.name}
              suggestion={s}
              selected={habit.name === s.name}
              onPress={() => setHabit({ ...EMPTY_HABIT, ...s })}
            />
          ))}
        </View>

        <SectionHeader title="Or make your own" />
        <HabitForm value={habit} onChange={setHabit} showReminder={false} />
        <Button
          label="Start my 3-day challenge"
          disabled={!habit.name.trim()}
          onPress={() => setStep('reminders')}
        />
      </Screen>
    );
  }

  const finish = async (wantsReminders: boolean) => {
    const granted = wantsReminders ? await requestReminderPermission() : false;
    completeOnboarding(habit, granted);
  };

  return (
    <Screen safeTop>
      <StepIndicator step={2} />
      <ThemedText type="title" accessibilityRole="header">
        Want a nudge? <ThemedText importantForAccessibility="no" accessibilityElementsHidden>🔔</ThemedText>
      </ThemedText>
      <ThemedText type="body" themeColor="textSecondary">
        People who get a gentle reminder are far more likely to finish their first week. We’ll send
        a morning heads-up and an evening check-in, and stay quiet once you’re done for the day.
      </ThemedText>
      <Card>
        <ThemedText type="headline">
          {habit.emoji} {habit.name}
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          Day 1 of 3 starts now
        </ThemedText>
      </Card>
      {remindersSupported && <Button label="Turn on reminders" onPress={() => finish(true)} />}
      <Button
        label={remindersSupported ? 'Maybe later' : 'Let’s go'}
        variant={remindersSupported ? 'secondary' : 'primary'}
        onPress={() => finish(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  steps: { gap: Spacing.two },
  bars: { flexDirection: 'row', gap: Spacing.two },
  bar: { flex: 1, height: 6, borderRadius: Radius.pill },
  suggestions: { gap: Spacing.two },
  suggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: 72,
    borderRadius: Radius.card,
    borderWidth: 2,
    padding: Spacing.three,
  },
  suggestionEmoji: { fontSize: 32, lineHeight: 40 },
  suggestionText: { flex: 1, gap: Spacing.half },
});
