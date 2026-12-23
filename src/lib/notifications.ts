/**
 * Retention hook: local push reminders.
 *
 * Instead of repeating daily triggers (which can't skip a day you've already finished), we
 * schedule one-off notifications for the next few days and rebuild the whole schedule every
 * time state changes or the app comes to the foreground. So a reminder for a habit you've
 * already done today never fires, and the copy always reflects your current streaks.
 */
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import {
  addDays,
  challengeStatus,
  currentStreak,
  dateKey,
  isMet,
  parseKey,
  progressOn,
  type AppState,
  type Habit,
  type TimeOfDay,
} from '@/lib/habits';

const supported = Platform.OS !== 'web';
const CHANNEL_ID = 'reminders';
/** iOS keeps at most 64 pending local notifications; stay comfortably under it. */
const MAX_PENDING = 60;
const MAX_DAYS = 7;

if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export const remindersSupported = supported;

export async function requestReminderPermission(): Promise<boolean> {
  if (!supported) return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Habit reminders',
      importance: AndroidImportance.DEFAULT,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/** True when the user has refused notifications and the OS will no longer show the prompt. */
export async function reminderPermissionBlocked(): Promise<boolean> {
  if (!supported) return false;
  const current = await Notifications.getPermissionsAsync();
  return !current.granted && !current.canAskAgain;
}

type Planned = { title: string; body: string; date: Date };

function at(day: string, time: TimeOfDay): Date {
  const date = parseKey(day);
  date.setHours(time.hour, time.minute, 0, 0);
  return date;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Pure: what we'd like to be pending, given the current state. Exported for testing. */
export function planReminders(state: AppState, now: Date = new Date()): Planned[] {
  const { habits, settings, challenge } = state;
  if (!settings.reminders || habits.length === 0) return [];

  const today = dateKey(now);
  const withReminder = habits.filter((h) => h.reminder);
  const perDay = 2 + withReminder.length;
  const days = Math.max(2, Math.min(MAX_DAYS, Math.floor(MAX_PENDING / perDay)));
  const cutoff = now.getTime() + 60_000;

  const status = challenge ? challengeStatus(habits, challenge, today) : null;
  const challengeLine =
    challenge && status && !status.failed
      ? `Day ${Math.min(status.done + 1, challenge.length)} of your ${challenge.length}-day challenge.`
      : '';

  const planned: Planned[] = [];
  const push = (title: string, body: string, date: Date) => {
    if (date.getTime() > cutoff) planned.push({ title, body, date });
  };

  for (let i = 0; i < days; i++) {
    const day = addDays(today, i);
    // Today's reminders only matter for habits still open; future days assume nothing is done yet.
    const open = i === 0 ? habits.filter((h) => !isMet(h, today)) : habits;
    const isToday = i === 0;

    // Morning: set the intention.
    if (!isToday || open.length > 0) {
      const comeback = i === 3; // only reachable if the app hasn't been opened for 3 days
      push(
        comeback ? 'We saved your spot 👋' : 'Good morning ☀️',
        comeback
          ? 'It has been a few days. Restart with one tiny habit today, that is all it takes.'
          : `${plural(open.length, 'habit')} ready today. ${challengeLine}`.trim(),
        at(day, settings.morning),
      );
    }

    // Evening: protect the streak.
    if (open.length > 0) {
      const atRisk = [...open].sort((a, b) => currentStreak(b, today) - currentStreak(a, today))[0];
      const streak = currentStreak(atRisk, today);
      const body =
        isToday && streak >= 2
          ? `Your ${streak}-day streak on ${atRisk.emoji} ${atRisk.name} ends tonight unless you check in.`
          : `${plural(open.length, 'habit')} left today. A couple of minutes is enough. ${challengeLine}`.trim();
      push('Don’t break the chain 🔥', body, at(day, settings.evening));
    }

    // Per-habit intentions you set when creating the habit.
    for (const habit of withReminder) {
      if (isToday && isMet(habit, today)) continue;
      push(`${habit.emoji} ${habit.name}`, habitBody(habit, isToday, today), at(day, habit.reminder!));
    }
  }
  return planned;
}

function habitBody(habit: Habit, isToday: boolean, today: string): string {
  if (habit.kind === 'count') {
    const left = habit.target - (isToday ? progressOn(habit, today) : 0);
    return `You set this intention. ${plural(left, 'rep')} to go today.`;
  }
  return 'You set this intention. Ready to check it off?';
}

let latestSync = 0;
let syncChain: Promise<void> = Promise.resolve();

/**
 * Replace everything pending with the plan for the current state. Calls are serialised, and a
 * call that has been superseded by a newer one stops early, so plans never interleave.
 */
export function syncReminders(state: AppState): Promise<void> {
  if (!supported) return Promise.resolve();
  const id = ++latestSync;
  syncChain = syncChain.then(async () => {
    if (id !== latestSync) return;
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      for (const { title, body, date } of planReminders(state)) {
        if (id !== latestSync) return;
        await Notifications.scheduleNotificationAsync({
          content: { title, body },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date,
            channelId: CHANNEL_ID,
          },
        });
      }
    } catch {
      // Scheduling failures (permissions revoked, OS limits) must never crash the app.
    }
  });
  return syncChain;
}
