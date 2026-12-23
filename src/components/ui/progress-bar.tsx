import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Thin determinate bar. `value` is 0–1; exposed to screen readers as a percentage unless `decorative`. */
export function ProgressBar({ value, decorative }: { value: number; decorative?: boolean }) {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const width = useSharedValue(value);
  useEffect(() => {
    width.set(reduceMotion ? value : withTiming(value, { duration: 350 }));
  }, [value, width, reduceMotion]);
  const fill = useAnimatedStyle(() => ({ width: `${width.value * 100}%` }));

  return (
    <View
      accessible={!decorative}
      accessibilityRole={decorative ? undefined : 'progressbar'}
      accessibilityValue={decorative ? undefined : { min: 0, max: 100, now: Math.round(value * 100) }}
      importantForAccessibility={decorative ? 'no-hide-descendants' : 'auto'}
      style={[styles.track, { backgroundColor: theme.backgroundSelected }]}>
      <Animated.View style={[styles.fill, { backgroundColor: theme.success }, fill]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 8, borderRadius: Radius.pill, overflow: 'hidden' },
  fill: { height: 8, borderRadius: Radius.pill },
});
