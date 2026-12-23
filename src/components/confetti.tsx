import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/hooks/use-theme';

function Piece({ index, count, distance }: { index: number; count: number; distance: number }) {
  const theme = useTheme();
  const colors = [theme.accent, theme.success, theme.flame, theme.danger, theme.accentText];
  // Random look per piece, fixed for its lifetime.
  const [spec] = useState(() => {
    const angle = (index / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
    return {
      dx: Math.cos(angle) * distance * (0.5 + Math.random() * 0.5),
      dy: Math.sin(angle) * distance * (0.5 + Math.random() * 0.5) - distance * 0.35,
      spin: (Math.random() - 0.5) * 720,
      size: 6 + Math.random() * 6,
      round: Math.random() > 0.5,
    };
  });
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(withTiming(1, { duration: 1500, easing: Easing.out(Easing.cubic) }));
  }, [progress]);

  const style = useAnimatedStyle(() => ({
    opacity: 1 - progress.value * progress.value,
    transform: [
      { translateX: spec.dx * progress.value },
      // outward burst plus a gravity pull that grows over time
      { translateY: spec.dy * progress.value + 260 * progress.value * progress.value },
      { rotate: `${spec.spin * progress.value}deg` },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.piece,
        {
          width: spec.size,
          height: spec.round ? spec.size : spec.size * 1.8,
          borderRadius: spec.round ? spec.size / 2 : 2,
          backgroundColor: colors[index % colors.length],
        },
        style,
      ]}
    />
  );
}

/** One-shot confetti burst from ~35% down the screen. Remount (change `key`) to replay. */
export function Confetti({ count = 40, distance = 170 }: { count?: number; distance?: number }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={styles.origin}>
        {Array.from({ length: count }, (_, i) => (
          <Piece key={i} index={i} count={count} distance={distance} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  origin: { position: 'absolute', top: '35%', left: '50%' },
  piece: { position: 'absolute' },
});
