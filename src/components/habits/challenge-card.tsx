import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { CHALLENGE_TIERS, type Challenge, type ChallengeStatus } from '@/lib/habits';

/**
 * Challenge content shown inside the Today summary card: day dots while active, a restart
 * action if broken, or an explicit "start one" button (the card itself is never a hidden tap target).
 */
export function ChallengeCard({
  challenge,
  status,
  lastBadge,
  onStart,
  onEnd,
}: {
  challenge: Challenge | null;
  status: ChallengeStatus | null;
  /** Longest tier already earned, to suggest the next one. */
  lastBadge: number | null;
  onStart: (length: number) => void;
  /** Drops the active or paused challenge. The caller confirms first. */
  onEnd: () => void;
}) {
  const theme = useTheme();

  if (!challenge || !status) {
    const next = CHALLENGE_TIERS.find((t) => t > (lastBadge ?? 0)) ?? CHALLENGE_TIERS[0];
    return (
      <View style={styles.wrap}>
        <ThemedText type="callout" style={{ color: theme.accentText, fontWeight: 700 }}>
          🏁 Take on a challenge
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          Complete every habit {next} days in a row.
        </ThemedText>
        <Button
          variant="secondary"
          label={`Start ${next}-day challenge`}
          onPress={() => onStart(next)}
        />
      </View>
    );
  }

  if (status.failed) {
    return (
      <View style={styles.wrap}>
        <ThemedText type="callout" style={{ fontWeight: 700 }}>
          Challenge paused
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          A day slipped by. Missing once doesn’t matter.
        </ThemedText>
        <Button
          variant="secondary"
          label={`Restart ${challenge.length}-day challenge`}
          onPress={() => onStart(challenge.length)}
        />
        <Button variant="destructive" label="End challenge" onPress={onEnd} />
      </View>
    );
  }

  const remaining = challenge.length - status.done;
  return (
    <View style={styles.wrap}>
      <ThemedText type="callout" style={{ color: theme.accentText, fontWeight: 700 }}>
        🏆 {challenge.length}-day challenge
      </ThemedText>
      <View
        style={styles.dots}
        accessible
        accessibilityLabel={`${status.done} of ${challenge.length} days complete`}>
        {Array.from({ length: challenge.length }, (_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i < status.done
                ? { backgroundColor: theme.success }
                : { backgroundColor: theme.backgroundSelected },
            ]}
          />
        ))}
      </View>
      <ThemedText type="caption" themeColor="textSecondary">
        {status.done === 0
          ? 'Finish every habit today to start the streak.'
          : `${remaining} more perfect ${remaining === 1 ? 'day' : 'days'} to earn the badge.`}
      </ThemedText>
      <Button variant="destructive" label="End challenge" onPress={onEnd} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.two },
  dots: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  dot: { flex: 1, minWidth: 8, maxWidth: 40, height: 10, borderRadius: 5 },
});
