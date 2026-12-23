import { useEffect, useRef, type ComponentRef } from 'react';
import {
  AccessibilityInfo,
  BackHandler,
  findNodeHandle,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOut,
  useReducedMotion,
  ZoomIn,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Confetti } from '@/components/confetti';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Radius, Spacing } from '@/constants/theme';
import { useHabits, type Celebration } from '@/hooks/use-habits';
import { useTheme } from '@/hooks/use-theme';
import { announce } from '@/lib/a11y';

/** How long the habit toast stays up. Long enough to read, and screen readers announce it too. */
const TOAST_MS = 4000;

/** Plain-text copy for a celebration, also used for the screen-reader announcement. */
function copy(c: Celebration) {
  switch (c.kind) {
    case 'habit':
      return {
        title: `${c.habit.emoji} ${c.habit.name} done`,
        body: c.streak > 1 ? `🔥 ${c.streak}-day streak` : 'Streak started. Keep it going tomorrow.',
        spoken: `${c.habit.name} done. ${
          c.streak > 1 ? `${c.streak} day streak.` : 'Streak started. Keep it going tomorrow.'
        }`,
      };
    case 'day': {
      const body =
        c.streak > 1
          ? `${c.streak} perfect days in a row. See you tomorrow.`
          : 'A perfect day. Come back tomorrow to keep it going.';
      return { title: 'Everything done today!', body, spoken: `Everything done today! ${body}` };
    }
    case 'challenge': {
      const body = `You showed up ${c.length} days in a row. That is how habits are built. Badge earned.`;
      return {
        title: `${c.length}-day challenge complete!`,
        body,
        spoken: `${c.length}-day challenge complete! ${body}`,
      };
    }
  }
}

/**
 * Renders reward moments above the whole app (so they're not a "screen"):
 *  - habit: confetti + a toast that dismisses itself
 *  - day: all habits done, full card
 *  - challenge: challenge finished, full card with the next tier on offer
 *
 * Accessibility: every celebration is announced; the full cards are modal (focus moves to the
 * title, the Android back button / iOS escape gesture dismisses). With Reduce Motion there is no
 * confetti and only a plain fade.
 */
export function CelebrationHost() {
  const { celebration, dismissCelebration, startChallenge } = useHabits();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const titleRef = useRef<ComponentRef<typeof View>>(null);

  const id = celebration?.id;
  const isToast = celebration?.kind === 'habit';
  const isCard = !!celebration && !isToast;
  const spoken = celebration ? copy(celebration).spoken : null;

  useEffect(() => {
    if (!isToast) return;
    const timer = setTimeout(dismissCelebration, TOAST_MS);
    return () => clearTimeout(timer);
  }, [id, isToast, dismissCelebration]);

  // Announce each celebration; for full cards also move screen-reader focus onto the title.
  useEffect(() => {
    if (!spoken || Platform.OS === 'web') return;
    announce(spoken);
    if (!isCard) return;
    const timer = setTimeout(() => {
      const node = findNodeHandle(titleRef.current);
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    }, 400);
    return () => clearTimeout(timer);
  }, [id, spoken, isCard]);

  // Android back button closes a full-screen card instead of the screen behind it.
  useEffect(() => {
    if (!isCard) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      dismissCelebration();
      return true;
    });
    return () => sub.remove();
  }, [isCard, dismissCelebration]);

  if (!celebration) return null;
  const { title, body } = copy(celebration);

  if (celebration.kind === 'habit') {
    return (
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        {!reduceMotion && <Confetti key={celebration.id} count={32} distance={150} />}
        <Animated.View
          entering={reduceMotion ? FadeIn : FadeInDown.springify()}
          exiting={FadeOut}
          accessible
          accessibilityLabel={copy(celebration).spoken}
          accessibilityLiveRegion={Platform.OS === 'web' ? 'polite' : 'none'}
          style={[
            styles.toast,
            { top: insets.top + Spacing.three, backgroundColor: theme.backgroundSelected },
          ]}>
          <ThemedText type="callout" style={styles.toastTitle}>
            {title}
          </ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">
            {body}
          </ThemedText>
        </Animated.View>
      </View>
    );
  }

  const isChallenge = celebration.kind === 'challenge';
  const next = isChallenge ? celebration.next : null;
  return (
    <Animated.View
      entering={FadeIn}
      exiting={FadeOut}
      accessibilityViewIsModal
      style={[styles.backdrop, { backgroundColor: theme.scrim }]}>
      {!reduceMotion && <Confetti key={celebration.id} count={72} distance={230} />}
      <Animated.View
        entering={reduceMotion ? FadeIn : ZoomIn.springify().damping(12)}
        onAccessibilityEscape={dismissCelebration}
        style={[styles.card, { backgroundColor: theme.background }]}>
        <ThemedText style={styles.big} accessibilityElementsHidden importantForAccessibility="no">
          {isChallenge ? '🏆' : '🎉'}
        </ThemedText>
        <View ref={titleRef} accessible style={styles.textBlock}>
          <ThemedText type="title" accessibilityRole="header" style={styles.center}>
            {title}
          </ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.center}>
            {body}
          </ThemedText>
        </View>

        {next ? (
          <Button
            label={`Start the ${next}-day challenge`}
            onPress={() => {
              startChallenge(next);
              dismissCelebration();
            }}
            style={styles.button}
          />
        ) : null}
        <Button
          label={next ? 'Not now' : 'Nice'}
          variant={next ? 'secondary' : 'primary'}
          onPress={dismissCelebration}
          style={styles.button}
        />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: Radius.sheet,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.three,
  },
  big: { fontSize: 64, lineHeight: 76 },
  textBlock: { gap: Spacing.two, alignSelf: 'stretch' },
  center: { textAlign: 'center' },
  toastTitle: { fontWeight: 700 },
  button: { alignSelf: 'stretch' },
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    borderRadius: Radius.card,
    paddingVertical: Spacing.two + Spacing.one,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
  },
});
