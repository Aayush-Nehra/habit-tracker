import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Layout, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const BUTTON = 48;

/**
 * − / + control. For screen readers it is a single "adjustable" element (swipe up/down to change),
 * so the visual buttons are hidden from the accessibility tree to avoid a duplicate, noisier path.
 */
export function Stepper({
  value,
  min,
  max,
  onChange,
  label,
  format,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  /** Spoken name of what is being counted, e.g. "Times per day". */
  label: string;
  /** Visible and spoken value, e.g. `4 times a day`. */
  format: (value: number) => string;
}) {
  const theme = useTheme();
  const dec = () => onChange(Math.max(min, value - 1));
  const inc = () => onChange(Math.min(max, value + 1));

  const button = (glyph: string, onPress: () => void, disabled: boolean) => (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: theme.backgroundSelected },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      <ThemedText type="title" style={styles.glyph}>
        {glyph}
      </ThemedText>
    </Pressable>
  );

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min, max, now: value, text: format(value) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => (e.nativeEvent.actionName === 'increment' ? inc() : dec())}
      style={[styles.row, { backgroundColor: theme.backgroundElement }]}>
      <View importantForAccessibility="no-hide-descendants" style={styles.inner}>
        {button('−', dec, value <= min)}
        <ThemedText type="headline" style={styles.value}>
          {format(value)}
        </ThemedText>
        {button('+', inc, value >= max)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { borderRadius: Radius.card, padding: Spacing.two, paddingHorizontal: Layout.cardPadding },
  inner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  button: {
    width: BUTTON,
    height: BUTTON,
    borderRadius: BUTTON / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyph: { lineHeight: 32 },
  value: { flex: 1, textAlign: 'center' },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.35 },
});
