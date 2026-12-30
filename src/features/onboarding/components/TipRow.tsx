import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import type { HowItWorksItem } from '../types';

/** One "how it works" row: decorative emoji + title and explanation. */
export function TipRow({ emoji, title, body }: HowItWorksItem) {
  const theme = useTheme();
  return (
    <View accessible accessibilityLabel={`${title}. ${body}`} style={[styles.tip, { backgroundColor: theme.backgroundElement }]}>
      <View style={[styles.tipIcon, { backgroundColor: theme.accentSoft }]}>
        <ThemedText style={styles.tipEmoji} importantForAccessibility="no" accessibilityElementsHidden>
          {emoji}
        </ThemedText>
      </View>
      <View style={styles.tipText}>
        <ThemedText type="headline">{title}</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          {body}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderRadius: Radius.card,
    padding: Spacing.three,
  },
  tipIcon: { width: 48, height: 48, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  tipEmoji: { fontSize: 24, lineHeight: 30 },
  tipText: { flex: 1, gap: Spacing.half },
});
