import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Chip } from '@/components/ui/chip';
import { Layout, MinTarget, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatTime, type TimeOfDay } from '@/lib/habits';

const toDate = ({ hour, minute }: TimeOfDay) => {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d;
};

/** Hours offered where the native picker doesn't exist (web). */
const WEB_HOURS = [7, 8, 9, 12, 18, 19, 20, 21];

/**
 * A labelled time setting. iOS shows the system compact time picker inline, Android opens the
 * system time dialog from the row, and web (no native picker) offers a few preset hours.
 */
export function TimeRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: TimeOfDay;
  onChange: (time: TimeOfDay) => void;
}) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const accent = theme.accent;

  const pick = (date: Date) => onChange({ hour: date.getHours(), minute: date.getMinutes() });

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.row, styles.column, { backgroundColor: theme.backgroundElement }]}>
        <ThemedText type="body">{label}</ThemedText>
        <View style={styles.wrap}>
          {WEB_HOURS.map((hour) => (
            <Chip
              key={hour}
              label={formatTime({ hour, minute: 0 })}
              selected={value.hour === hour && value.minute === 0}
              onPress={() => onChange({ hour, minute: 0 })}
            />
          ))}
        </View>
      </View>
    );
  }

  if (Platform.OS === 'ios') {
    return (
      <View
        accessible={false}
        style={[styles.row, { backgroundColor: theme.backgroundElement }]}>
        <ThemedText type="body" style={styles.label}>
          {label}
        </ThemedText>
        <DateTimePicker
          value={toDate(value)}
          mode="time"
          display="compact"
          accentColor={accent}
          onValueChange={(_event, date) => pick(date)}
          style={styles.iosPicker}
        />
      </View>
    );
  }

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${formatTime(value)}`}
        accessibilityHint="Opens the time picker"
        style={({ pressed }) => [
          styles.row,
          { backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement },
        ]}>
        <ThemedText type="body" style={styles.label}>
          {label}
        </ThemedText>
        <ThemedText type="body" style={{ color: theme.accentText, fontWeight: 600 }}>
          {formatTime(value)}
        </ThemedText>
      </Pressable>
      {open && (
        <DateTimePicker
          value={toDate(value)}
          mode="time"
          presentation="dialog"
          accentColor={accent}
          onValueChange={(_event, date) => {
            setOpen(false);
            pick(date);
          }}
          onDismiss={() => setOpen(false)}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: MinTarget + Spacing.three,
    borderRadius: Radius.card,
    paddingHorizontal: Layout.cardPadding,
    paddingVertical: Spacing.two,
  },
  column: { flexDirection: 'column', alignItems: 'stretch', paddingVertical: Layout.cardPadding },
  label: { flex: 1 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  iosPicker: { minWidth: 100, minHeight: MinTarget },
});
