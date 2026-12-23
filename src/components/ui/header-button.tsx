import { Pressable } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

/** Text button for native header slots (Cancel / Save / Edit): accent coloured, greyed when disabled. */
export function HeaderButton({
  label,
  onPress,
  disabled,
  bold,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  bold?: boolean;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}>
      <ThemedText
        type="body"
        style={{
          color: disabled ? theme.textSecondary : theme.accent,
          fontWeight: bold ? 700 : 500,
        }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}
