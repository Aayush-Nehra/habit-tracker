import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import type { SuggestionItem } from '../types';

/** A large selectable suggestion (radio semantics). */
export function SuggestionCard({
  suggestion,
  selected,
  onPress,
}: {
  suggestion: SuggestionItem;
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

const styles = StyleSheet.create({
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
