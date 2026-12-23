import { useEffect, useState } from 'react';
import { Alert, AppState, Linking, StyleSheet } from 'react-native';

import { Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { ListRow } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';
import { SwitchRow } from '@/components/ui/switch-row';
import { TimeRow } from '@/components/ui/time-row';
import { Spacing } from '@/constants/theme';
import { useHabits } from '@/hooks/use-habits';
import { confirmDestructive } from '@/lib/confirm';
import {
  reminderPermissionBlocked,
  remindersSupported,
  requestReminderPermission,
} from '@/lib/notifications';

/** Screen 5 of 6: reminders (the retention hook) and feedback preferences. */
export default function SettingsScreen() {
  const { settings, updateSettings, resetAll } = useHabits();
  const [blocked, setBlocked] = useState(false);

  // Re-check when returning from the system settings screen, where the user may have allowed it.
  useEffect(() => {
    const check = () => void reminderPermissionBlocked().then(setBlocked);
    check();
    const sub = AppState.addEventListener('change', (status) => status === 'active' && check());
    return () => sub.remove();
  }, []);

  const toggleReminders = async (on: boolean) => {
    if (!on) return updateSettings({ reminders: false });
    const granted = await requestReminderPermission();
    if (granted) updateSettings({ reminders: true });
    else {
      setBlocked(await reminderPermissionBlocked());
      Alert.alert(
        'Notifications are off',
        'Allow notifications for this app in your device settings to get reminders.',
        [
          { text: 'Not now', style: 'cancel' },
          { text: 'Open Settings', onPress: () => void Linking.openSettings() },
        ],
      );
    }
  };

  const confirmReset = () =>
    confirmDestructive({
      title: 'Erase everything?',
      message: 'This deletes all habits, history and badges.',
      confirmLabel: 'Erase',
      onConfirm: resetAll,
    });

  return (
    <Screen>
      <SectionHeader title="Daily check-ins" />
      <SwitchRow
        label="Reminders"
        hint={
          remindersSupported
            ? 'A morning nudge, an evening streak check, and any per-habit reminders.'
            : 'Push reminders are available in the iOS and Android apps.'
        }
        value={settings.reminders}
        onChange={toggleReminders}
        disabled={!remindersSupported}
      />
      {blocked && (
        <ListRow
          title="Notifications are blocked"
          subtitle="Open Settings to allow reminders for this app"
          chevron
          onPress={() => void Linking.openSettings()}
          accessibilityHint="Opens the system settings for this app"
        />
      )}
      {settings.reminders && (
        <>
          <TimeRow
            label="Morning nudge"
            value={settings.morning}
            onChange={(morning) => updateSettings({ morning })}
          />
          <TimeRow
            label="Evening check-in"
            value={settings.evening}
            onChange={(evening) => updateSettings({ evening })}
          />
        </>
      )}

      <SectionHeader title="Rewards" />
      <SwitchRow label="Sounds" value={settings.sound} onChange={(sound) => updateSettings({ sound })} />
      <SwitchRow
        label="Haptics"
        value={settings.haptics}
        onChange={(haptics) => updateSettings({ haptics })}
      />

      <Button
        label="Erase all data"
        variant="destructive"
        onPress={confirmReset}
        accessibilityHint="Deletes all habits, history and badges"
        style={styles.reset}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  reset: { marginTop: Spacing.four },
});
