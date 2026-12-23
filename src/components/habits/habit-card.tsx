import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { currentStreak, isMet, progressOn, type Habit } from '@/lib/habits';

const LOG_SIZE = 48;

/**
 * Round tap target that "pops" when pressed (no pop with Reduce Motion). Daily habits are a
 * checkbox; count habits show `n/target` and are a button that adds one (or undoes when complete).
 */
function LogButton({ habit, today, onPress }: { habit: Habit; today: string; onPress: () => void }) {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const done = isMet(habit, today);
  const progress = progressOn(habit, today);
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const press = () => {
    if (!reduceMotion) {
      scale.set(withSequence(withTiming(0.82, { duration: 70 }), withSpring(1, { damping: 6 })));
    }
    onPress();
  };

  const isCount = habit.kind === 'count';
  return (
    <Pressable
      onPress={press}
      hitSlop={8}
      accessibilityRole={isCount ? 'button' : 'checkbox'}
      accessibilityState={isCount ? undefined : { checked: done }}
      accessibilityLabel={
        isCount
          ? done
            ? `${habit.name} complete. Tap to undo`
            : `Log ${habit.name}, ${progress} of ${habit.target}`
          : habit.name
      }>
      <Animated.View
        style={[
          styles.logButton,
          done
            ? { backgroundColor: theme.success, borderColor: theme.success }
            : { borderColor: theme.accent, backgroundColor: theme.accentSoft },
          style,
        ]}>
        {done ? (
          <ThemedText style={[styles.checkMark, { color: theme.onSuccess }]}>✓</ThemedText>
        ) : isCount ? (
          <ThemedText
            type="callout"
            maxFontSizeMultiplier={1.3}
            style={{ color: theme.accentText, fontWeight: 700 }}>
            {progress}/{habit.target}
          </ThemedText>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

export function HabitCard({
  habit,
  today,
  onLog,
  onOpen,
}: {
  habit: Habit;
  today: string;
  onLog: () => void;
  onOpen: () => void;
}) {
  const theme = useTheme();
  const done = isMet(habit, today);
  const streak = currentStreak(habit, today);
  const progress = progressOn(habit, today);
  const isCount = habit.kind === 'count';
  const streakText = streak > 0 ? `${streak} day streak` : 'No streak yet';

  const status = done ? 'done' : isCount ? `${progress} of ${habit.target} today` : 'not done';

  return (
    <Card style={styles.card}>
      <LogButton habit={habit} today={today} onPress={onLog} />
      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={`${habit.name}, ${status}, ${streakText}`}
        accessibilityHint="Opens habit details"
        style={styles.body}>
        <View style={styles.titleRow}>
          <ThemedText type="headline" style={styles.title}>
            {habit.emoji} {habit.name}
          </ThemedText>
          {done && (
            <View style={[styles.pill, { backgroundColor: theme.successSoft }]}>
              <ThemedText
                type="caption"
                maxFontSizeMultiplier={1.3}
                style={{ color: theme.successText, fontWeight: 700 }}>
                Done
              </ThemedText>
            </View>
          )}
        </View>
        <ThemedText type="caption" themeColor="textSecondary">
          {streak > 0 ? (
            <ThemedText type="caption" style={{ color: theme.flame }}>
              🔥 {streakText}
            </ThemedText>
          ) : (
            streakText
          )}
          {isCount ? `  ·  ${habit.target}× a day` : ''}
        </ThemedText>
        {isCount && !done && <ProgressBar decorative value={Math.min(1, progress / habit.target)} />}
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  logButton: {
    width: LOG_SIZE,
    height: LOG_SIZE,
    borderRadius: LOG_SIZE / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: { fontSize: 24, lineHeight: 28, fontWeight: 700 },
  body: { flex: 1, gap: Spacing.one, minHeight: LOG_SIZE, justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  title: { flexShrink: 1 },
  pill: { borderRadius: Radius.pill, paddingHorizontal: Spacing.two, paddingVertical: Spacing.half },
});
