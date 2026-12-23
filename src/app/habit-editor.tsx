import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet } from 'react-native';

import { EMPTY_HABIT, HabitForm } from '@/components/habits/habit-form';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { HeaderButton } from '@/components/ui/header-button';
import { Spacing } from '@/constants/theme';
import { useHabits } from '@/hooks/use-habits';
import { confirmDestructive } from '@/lib/confirm';
import type { NewHabit } from '@/lib/habits';
import { requestReminderPermission } from '@/lib/notifications';

/**
 * Screen 4 of 6 (modal): create a habit, or edit one when opened with `?id=`.
 * Cancel / Save live in the native header so the keyboard never hides them.
 */
export default function HabitEditorScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { habits, addHabit, updateHabit, deleteHabit, settings, updateSettings } = useHabits();
  const existing = id ? habits.find((h) => h.id === id) : undefined;
  const editing = !!existing;

  const [habit, setHabit] = useState<NewHabit>(() =>
    existing
      ? {
          name: existing.name,
          emoji: existing.emoji,
          kind: existing.kind,
          target: existing.target,
          reminder: existing.reminder,
        }
      : EMPTY_HABIT,
  );
  const canSave = habit.name.trim().length > 0;

  const saving = useRef(false);

  const save = async () => {
    if (!canSave || saving.current) return;
    saving.current = true;
    // A per-habit reminder needs notification permission; ask at the moment it's relevant.
    try {
      if (habit.reminder && !settings.reminders) {
        const granted = await requestReminderPermission();
        if (granted) updateSettings({ reminders: true });
      }
    } catch {
      saving.current = false;
      return;
    }
    if (existing) updateHabit(existing.id, habit);
    else addHabit(habit);
    router.back();
  };

  const remove = () => {
    if (!existing) return;
    const doDelete = () => {
      deleteHabit(existing.id);
      // Close this sheet and the detail screen behind it, back to the tabs.
      router.dismissAll();
    };
    confirmDestructive({
      title: 'Delete habit',
      message: `Delete "${existing.name}" and its history?`,
      confirmLabel: 'Delete',
      onConfirm: doDelete,
    });
  };

  if (id && !existing) {
    return (
      <Screen>
        <ThemedText themeColor="textSecondary">This habit no longer exists.</ThemedText>
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen
        options={{
          title: editing ? 'Edit habit' : 'New habit',
          headerLeft: () => <HeaderButton label="Cancel" onPress={() => router.back()} />,
          headerRight: () => (
            <HeaderButton label="Save" bold onPress={save} disabled={!canSave} />
          ),
        }}
      />
      <HabitForm value={habit} onChange={setHabit} onSubmit={save} />
      {editing && (
        <Button
          label="Delete habit"
          variant="destructive"
          onPress={remove}
          accessibilityHint="Deletes this habit and its history"
          style={styles.delete}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  delete: { marginTop: Spacing.four },
});
