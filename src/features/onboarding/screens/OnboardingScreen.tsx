import { StyleSheet, View } from 'react-native';

import { EMPTY_HABIT, HabitForm, SUGGESTIONS } from '@/components/habits/habit-form';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';
import { SwitchRow } from '@/components/ui/switch-row';
import { Spacing } from '@/constants/theme';
import { remindersSupported } from '@/lib/notifications';

import { StepIndicator } from '../components/StepIndicator';
import { SuggestionCard } from '../components/SuggestionCard';
import { TipRow } from '../components/TipRow';
import { HOW_IT_WORKS } from '../constants/slides';
import { useOnboardingPager } from '../hooks/useOnboardingPager';

/**
 * Shown once, four steps: welcome, how the app works, pick a first habit, then a final step with
 * the 3-day challenge switch (on by default) and the reminders choice.
 */
export function OnboardingScreen() {
  const { step, habit, setHabit, hasHabit, challenge, setChallenge, back, next, skipHabit, skipAll, finish } =
    useOnboardingPager();

  if (step === 1) {
    return (
      <Screen safeTop>
        <StepIndicator step={1} />
        <View style={styles.hero}>
          <ThemedText style={styles.heroEmoji} importantForAccessibility="no" accessibilityElementsHidden>
            🌱
          </ThemedText>
          <ThemedText type="largeTitle" accessibilityRole="header" style={styles.center}>
            Small habits, big change
          </ThemedText>
          <ThemedText type="body" themeColor="textSecondary" style={styles.center}>
            Build routines that stick with quick check-ins, streaks and rewards that make showing up
            feel good. It takes about a minute to set up.
          </ThemedText>
        </View>
        <Button label="Get started" onPress={next} />
        <Button
          label="Skip setup"
          variant="secondary"
          accessibilityHint="Opens the app with no habits. You can add them any time."
          onPress={skipAll}
        />
      </Screen>
    );
  }

  if (step === 2) {
    return (
      <Screen safeTop>
        <StepIndicator step={2} />
        <ThemedText type="title" accessibilityRole="header">
          How it works
        </ThemedText>
        <View style={styles.suggestions}>
          {HOW_IT_WORKS.map((tip) => (
            <TipRow key={tip.title} {...tip} />
          ))}
        </View>
        <Button label="Next" onPress={next} />
        <Button label="Back" variant="secondary" onPress={back} />
      </Screen>
    );
  }

  if (step === 3) {
    return (
      <Screen safeTop>
        <StepIndicator step={3} />
        <ThemedText type="title" accessibilityRole="header">
          Pick your first habit <ThemedText importantForAccessibility="no" accessibilityElementsHidden>🌱</ThemedText>
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          Start with one small habit you can do every day. You can add more later.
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
          label={hasHabit ? 'Continue' : 'Skip for now'}
          variant={hasHabit ? 'primary' : 'secondary'}
          accessibilityHint={hasHabit ? undefined : 'Continues without a habit. You can add one later.'}
          onPress={hasHabit ? next : skipHabit}
        />
        <Button label="Back" variant="secondary" onPress={back} />
      </Screen>
    );
  }

  if (!hasHabit) {
    return (
      <Screen safeTop>
        <StepIndicator step={4} />
        <ThemedText type="title" accessibilityRole="header">
          You’re all set <ThemedText importantForAccessibility="no" accessibilityElementsHidden>🌱</ThemedText>
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          No habits yet, and that’s fine. Add one from the Today tab whenever you’re ready; challenges
          and reminders can wait until then.
        </ThemedText>
        <Button label="Let’s go" onPress={() => finish(false)} />
        <Button label="Back" variant="secondary" onPress={back} />
      </Screen>
    );
  }

  return (
    <Screen safeTop>
      <StepIndicator step={4} />
      <ThemedText type="title" accessibilityRole="header">
        You’re all set <ThemedText importantForAccessibility="no" accessibilityElementsHidden>🔔</ThemedText>
      </ThemedText>
      <ThemedText type="body" themeColor="textSecondary">
        Want a nudge? People who get a gentle reminder are far more likely to stick with a new habit. We’ll send
        a morning heads-up and an evening check-in, and stay quiet once you’re done for the day.
      </ThemedText>
      <Card>
        <ThemedText type="headline">
          {habit.emoji} {habit.name}
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          {challenge ? 'Day 1 of 3 starts now' : 'Ready to track from today'}
        </ThemedText>
      </Card>
      <SwitchRow
        label="Start a 3-day challenge"
        hint="Show up three days in a row to earn your first badge."
        value={challenge}
        onChange={setChallenge}
      />
      {remindersSupported && <Button label="Turn on reminders" onPress={() => finish(true)} />}
      <Button
        label={remindersSupported ? 'Maybe later' : 'Let’s go'}
        variant={remindersSupported ? 'secondary' : 'primary'}
        onPress={() => finish(false)}
      />
      <Button label="Back" variant="secondary" onPress={back} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  suggestions: { gap: Spacing.two },
  hero: { alignItems: 'center', gap: Spacing.three, paddingVertical: Spacing.five },
  heroEmoji: { fontSize: 72, lineHeight: 88 },
  center: { textAlign: 'center' },
});
