import { addDays, dateKey, DEFAULT_STATE, type AppState, type Habit } from '@/lib/habits';
import { planReminders } from '@/lib/notifications';

// The module registers a notification handler at import time; the native module isn't available in Jest.
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  cancelAllScheduledNotificationsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  AndroidImportance: { DEFAULT: 3 },
}));

const NOW = new Date(2026, 2, 10, 8, 0); // 10 Mar 2026, 08:00 local
const TODAY = dateKey(NOW);

const habit = (overrides: Partial<Habit> = {}): Habit => ({
  id: 'h1',
  name: 'Read',
  emoji: '📖',
  kind: 'daily',
  target: 1,
  createdAt: '2026-01-01',
  log: {},
  reminder: null,
  ...overrides,
});

const state = (habits: Habit[], reminders = true): AppState => ({
  ...DEFAULT_STATE,
  habits,
  settings: { ...DEFAULT_STATE.settings, reminders, morning: { hour: 9, minute: 0 }, evening: { hour: 20, minute: 0 } },
});

const days = (plan: ReturnType<typeof planReminders>) => plan.map((p) => dateKey(p.date));

describe('planReminders', () => {
  it('plans nothing when reminders are off or there are no habits', () => {
    expect(planReminders(state([habit()], false), NOW)).toEqual([]);
    expect(planReminders(state([]), NOW)).toEqual([]);
  });

  it('plans a morning and an evening nudge per day, soonest first', () => {
    const plan = planReminders(state([habit()]), NOW);
    expect(plan.slice(0, 2).map((p) => p.date.getHours())).toEqual([9, 20]);
    expect(days(plan)[0]).toBe(TODAY);
  });

  it('never plans a reminder for today once every habit is done', () => {
    const done = habit({ log: { [TODAY]: 1 }, reminder: { hour: 12, minute: 0 } });
    const plan = planReminders(state([done]), NOW);
    expect(days(plan)).not.toContain(TODAY);
    expect(days(plan)).toContain(addDays(TODAY, 1));
  });

  it('adds a per-habit reminder at its own time', () => {
    const plan = planReminders(state([habit({ reminder: { hour: 12, minute: 30 } })]), NOW);
    const own = plan.filter((p) => p.title.includes('Read'));
    expect(own.length).toBeGreaterThan(0);
    expect(own[0].date.getHours()).toBe(12);
    expect(own[0].date.getMinutes()).toBe(30);
  });

  it('skips reminder times that have already passed', () => {
    const late = new Date(2026, 2, 10, 21, 0); // after the 20:00 evening nudge
    const plan = planReminders(state([habit()]), late);
    expect(plan[0].date.getTime()).toBeGreaterThan(late.getTime());
  });

  it('stays under the iOS pending-notification limit', () => {
    const many = Array.from({ length: 10 }, (_, i) =>
      habit({ id: `h${i}`, name: `H${i}`, reminder: { hour: 10, minute: i } }),
    );
    expect(planReminders(state(many), NOW).length).toBeLessThanOrEqual(64);
  });
});
