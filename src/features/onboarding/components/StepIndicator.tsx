import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { STEPS } from '../constants/slides';

/** "Step 1 of 4" with a segmented bar; spoken as one label. */
export function StepIndicator({ step }: { step: number }) {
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

const styles = StyleSheet.create({
  steps: { gap: Spacing.two },
  bars: { flexDirection: 'row', gap: Spacing.two },
  bar: { flex: 1, height: 6, borderRadius: Radius.pill },
});
