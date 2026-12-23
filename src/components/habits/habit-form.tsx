import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/ui/chip';
import { Field } from '@/components/ui/field';
import { SectionHeader } from '@/components/ui/section-header';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Stepper } from '@/components/ui/stepper';
import { SwitchRow } from '@/components/ui/switch-row';
import { TimeRow } from '@/components/ui/time-row';
import { Spacing } from '@/constants/theme';
import { type HabitKind, type NewHabit } from '@/lib/habits';

export const EMOJIS = ['💧', '📖', '🏃', '🧘', '💪', '🥗', '😴', '✍️', '🎸', '🧹'];
export const SUGGESTIONS: Pick<NewHabit, 'name' | 'emoji' | 'kind' | 'target'>[] = [
  { name: 'Drink water', emoji: '💧', kind: 'count', target: 4 },
  { name: 'Read 10 pages', emoji: '📖', kind: 'daily', target: 1 },
  { name: 'Move for 20 minutes', emoji: '🏃', kind: 'daily', target: 1 },
];
/** Time a reminder starts at when the user first switches it on. */
const DEFAULT_REMINDER = { hour: 8, minute: 0 };

export const EMPTY_HABIT: NewHabit = {
  name: '',
  emoji: EMOJIS[0],
  kind: 'daily',
  target: 1,
  reminder: null,
};

const KIND_OPTIONS: { value: HabitKind; label: string }[] = [
  { value: 'daily', label: 'Once a day' },
  { value: 'count', label: 'Several times' },
];

/** Controlled form shared by onboarding and the new/edit habit sheet. */
export function HabitForm({
  value,
  onChange,
  onSubmit,
  showReminder = true,
}: {
  value: NewHabit;
  onChange: (next: NewHabit) => void;
  onSubmit?: () => void;
  showReminder?: boolean;
}) {
  const set = (patch: Partial<NewHabit>) => onChange({ ...value, ...patch });
  const setKind = (kind: HabitKind) =>
    set({ kind, target: kind === 'daily' ? 1 : Math.max(value.target, 3) });

  return (
    <View style={styles.form}>
      <View style={styles.section}>
        <Field
          label="What’s the habit?"
          value={value.name}
          onChangeText={(name) => set({ name })}
          onSubmitEditing={onSubmit}
          placeholder="e.g. Drink water"
          returnKeyType="done"
          maxLength={50}
        />
        <SectionHeader title="Icon" />
        <View style={styles.wrap}>
          {EMOJIS.map((emoji) => (
            <Chip
              key={emoji}
              label={emoji}
              accessibilityLabel={`Icon ${emoji}`}
              selected={value.emoji === emoji}
              onPress={() => set({ emoji })}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="How often?" />
        <SegmentedControl
          accessibilityLabel="How often"
          options={KIND_OPTIONS}
          value={value.kind}
          onChange={setKind}
        />
        {value.kind === 'count' && (
          <Stepper
            label="Times per day"
            value={value.target}
            min={2}
            max={20}
            onChange={(target) => set({ target })}
            format={(n) => `${n} times a day`}
          />
        )}
      </View>

      {showReminder && (
        <View style={styles.section}>
          <SectionHeader title="Reminder" />
          <SwitchRow
            label="Remind me"
            hint="A nudge at a time you choose, only if it’s still open"
            value={!!value.reminder}
            onChange={(on) => set({ reminder: on ? (value.reminder ?? DEFAULT_REMINDER) : null })}
          />
          {value.reminder && (
            <TimeRow label="Time" value={value.reminder} onChange={(reminder) => set({ reminder })} />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.four },
  section: { gap: Spacing.two },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
});
