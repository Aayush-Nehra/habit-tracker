/**
 * Pure habit-tracker domain logic: types, date math, streaks, challenge progress and
 * persistence migration. No React or native imports so it stays trivially testable.
 */

export type HabitKind = 'daily' | 'count';

export type TimeOfDay = { hour: number; minute: number };

export type Habit = {
  id: string;
  name: string;
  emoji: string;
  /** `daily` = check off once a day; `count` = reach `target` repetitions a day. */
  kind: HabitKind;
  /** Repetitions needed per day to count as done (always 1 for `daily`). */
  target: number;
  /** Local `YYYY-MM-DD` the habit was created; days before this don't count against it. */
  createdAt: string;
  /** Local `YYYY-MM-DD` -> repetitions logged that day. */
  log: Record<string, number>;
  /** Optional per-habit push reminder time. */
  reminder: TimeOfDay | null;
};

export type Challenge = { length: number; startDate: string };
export type Badge = {
  length: number;
  earnedOn: string;
  /** Start date of the challenge that earned it, so an undo can revoke the badge and restore the challenge. */
  startDate?: string;
};

export type Settings = {
  onboarded: boolean;
  reminders: boolean;
  morning: TimeOfDay;
  evening: TimeOfDay;
  sound: boolean;
  haptics: boolean;
};

export type AppState = {
  habits: Habit[];
  challenge: Challenge | null;
  badges: Badge[];
  settings: Settings;
};

export type NewHabit = Pick<Habit, 'name' | 'emoji' | 'kind' | 'target' | 'reminder'>;

export const CHALLENGE_TIERS = [3, 7, 14, 30] as const;

export const DEFAULT_STATE: AppState = {
  habits: [],
  challenge: null,
  badges: [],
  settings: {
    onboarded: false,
    reminders: false,
    morning: { hour: 9, minute: 0 },
    evening: { hour: 20, minute: 0 },
    sound: true,
    haptics: true,
  },
};

// ---------------------------------------------------------------------------------------
// Dates (all local time, as `YYYY-MM-DD` keys, which sort lexicographically)
// ---------------------------------------------------------------------------------------

export function dateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: string, days: number): string {
  const date = parseKey(key);
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

/** The `n` day keys ending at `end` (inclusive), oldest first. */
export function lastDays(n: number, end: string = dateKey()): string[] {
  return Array.from({ length: n }, (_, i) => addDays(end, i - (n - 1)));
}

// ---------------------------------------------------------------------------------------
// Per-habit stats
// ---------------------------------------------------------------------------------------

export const progressOn = (habit: Habit, key: string) => habit.log[key] ?? 0;
export const isMet = (habit: Habit, key: string) => progressOn(habit, key) >= habit.target;

/** Consecutive days met, ending today (or yesterday if today isn't done yet). */
export function currentStreak(habit: Habit, today: string = dateKey()): number {
  let cursor = isMet(habit, today) ? today : addDays(today, -1);
  let streak = 0;
  while (isMet(habit, cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function bestStreak(habit: Habit): number {
  const days = Object.keys(habit.log)
    .filter((k) => isMet(habit, k))
    .sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const day of days) {
    run = prev && addDays(prev, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    prev = day;
  }
  return best;
}

export function totalCompletions(habit: Habit): number {
  return Object.keys(habit.log).filter((k) => isMet(habit, k)).length;
}

/** Share (0..1) of the last `days` days (since creation) on which the habit was met. */
export function completionRate(habit: Habit, days: number, today: string = dateKey()): number {
  const window = lastDays(days, today).filter((k) => k >= habit.createdAt);
  if (window.length === 0) return 0;
  return window.filter((k) => isMet(habit, k)).length / window.length;
}

// ---------------------------------------------------------------------------------------
// Across-habit stats
// ---------------------------------------------------------------------------------------

export function habitsOn(habits: Habit[], key: string): Habit[] {
  return habits.filter((h) => h.createdAt <= key);
}

/** How many of the habits that existed on `key` were met. */
export function dayScore(habits: Habit[], key: string): { met: number; total: number } {
  const active = habitsOn(habits, key);
  return { met: active.filter((h) => isMet(h, key)).length, total: active.length };
}

export function isPerfectDay(habits: Habit[], key: string): boolean {
  const { met, total } = dayScore(habits, key);
  return total > 0 && met === total;
}

/** Consecutive perfect days (every habit met), ending today or yesterday. */
export function perfectStreak(habits: Habit[], today: string = dateKey()): number {
  let cursor = isPerfectDay(habits, today) ? today : addDays(today, -1);
  let streak = 0;
  while (isPerfectDay(habits, cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

// ---------------------------------------------------------------------------------------
// Challenges: N consecutive perfect days starting at `startDate`
// ---------------------------------------------------------------------------------------

export type ChallengeStatus = {
  /** Perfect days banked so far (capped at `length`). */
  done: number;
  /** A past day was missed, so the run is broken and the user can restart. */
  failed: boolean;
  complete: boolean;
};

export function challengeStatus(
  habits: Habit[],
  challenge: Challenge,
  today: string = dateKey(),
): ChallengeStatus {
  let done = 0;
  for (let day = challenge.startDate; day <= today; day = addDays(day, 1)) {
    if (isPerfectDay(habits, day)) {
      done++;
      if (done >= challenge.length) return { done, failed: false, complete: true };
    } else if (day < today) {
      return { done, failed: true, complete: false };
    }
  }
  return { done, failed: false, complete: false };
}

export function nextTier(length: number): number | null {
  return CHALLENGE_TIERS.find((t) => t > length) ?? null;
}

// ---------------------------------------------------------------------------------------
// Mutations
// ---------------------------------------------------------------------------------------

export function normalizeTarget(input: Pick<NewHabit, 'kind' | 'target'>): number {
  return input.kind === 'daily' ? 1 : Math.max(2, Math.floor(input.target) || 2);
}

export function createHabit(input: NewHabit, today: string = dateKey()): Habit {
  return {
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
    name: input.name.trim(),
    emoji: input.emoji,
    kind: input.kind,
    target: normalizeTarget(input),
    createdAt: today,
    log: {},
    reminder: input.reminder,
  };
}

export type LogOutcome = 'progress' | 'completed' | 'undo';

/** What one tap on `habit` does today: the resulting count and whether it is progress, a completion or an undo. */
export function nextLogState(habit: Habit, today: string): { next: number; outcome: LogOutcome } {
  const wasMet = isMet(habit, today);
  const next = wasMet ? habit.target - 1 : progressOn(habit, today) + 1;
  return { next, outcome: wasMet ? 'undo' : next >= habit.target ? 'completed' : 'progress' };
}

/**
 * One tap on a habit. Below target: +1. Already complete: undo one step
 * (daily -> back to 0, count -> target - 1), so a mis-tap is always recoverable.
 */
export function logProgress(
  habits: Habit[],
  id: string,
  today: string,
): { habits: Habit[]; outcome: LogOutcome } | null {
  const habit = habits.find((h) => h.id === id);
  if (!habit) return null;
  const { next, outcome } = nextLogState(habit, today);
  const log = { ...habit.log };
  if (next <= 0) delete log[today];
  else log[today] = next;
  return {
    habits: habits.map((h) => (h.id === id ? { ...h, log } : h)),
    outcome,
  };
}

/**
 * Applies an edit to a habit. When kind/target change, logged days before `today` are clamped so
 * each keeps the met/unmet verdict it had, instead of being silently re-judged against the new target.
 */
export function editHabit(habit: Habit, input: NewHabit, today: string): Habit {
  const target = normalizeTarget(input);
  let log = habit.log;
  if (target !== habit.target) {
    log = {};
    for (const [key, value] of Object.entries(habit.log)) {
      if (key >= today) {
        log[key] = value;
        continue;
      }
      const wasMet = value >= habit.target;
      const kept = wasMet ? target : Math.min(value, target - 1);
      if (kept > 0) log[key] = kept;
    }
  }
  return {
    ...habit,
    name: input.name.trim(),
    emoji: input.emoji,
    kind: input.kind,
    target,
    reminder: input.reminder,
    log,
  };
}

/**
 * Ends onboarding. Every choice is optional: with no usable habit nothing is created and no
 * challenge starts (a challenge needs a habit). Does nothing if onboarding already finished, so a
 * double tap cannot add the habit twice.
 */
export function finishOnboarding(
  state: AppState,
  first: NewHabit | null,
  remindersGranted: boolean,
  withChallenge: boolean,
  today: string,
): AppState {
  if (state.settings.onboarded) return state;
  const habit = first && first.name.trim() ? createHabit(first, today) : null;
  const hasHabit = habit !== null;
  return {
    ...state,
    habits: habit ? [...state.habits, habit] : state.habits,
    challenge: hasHabit && withChallenge ? { length: 3, startDate: today } : null,
    settings: {
      ...state.settings,
      onboarded: true,
      reminders: hasHabit && remindersGranted,
    },
  };
}

/**
 * After an undo: if today's challenge badge was earned by a completion that no longer holds,
 * revoke it and restore the challenge.
 */
export function revokeBadgeIfBroken(state: AppState, today: string): AppState {
  if (state.challenge) return state;
  const index = state.badges.findLastIndex((b) => b.earnedOn === today && !!b.startDate);
  if (index < 0) return state;
  const badge = state.badges[index];
  const challenge = { length: badge.length, startDate: badge.startDate! };
  if (challengeStatus(state.habits, challenge, today).complete) return state;
  return { ...state, challenge, badges: state.badges.filter((_, i) => i !== index) };
}

// ---------------------------------------------------------------------------------------
// Persistence
// ---------------------------------------------------------------------------------------

export const STORAGE_KEY = 'habitapp:v2';
export const LEGACY_STORAGE_KEY = 'habits:v1';

function sanitizeTime(t: unknown): TimeOfDay | null {
  const x = t as Partial<TimeOfDay> | null;
  return x && typeof x.hour === 'number' && typeof x.minute === 'number'
    ? { hour: x.hour, minute: x.minute }
    : null;
}

function sanitizeHabit(raw: unknown): Habit | null {
  const h = raw as Partial<Habit> | null;
  if (!h || typeof h !== 'object' || typeof h.id !== 'string' || typeof h.name !== 'string') return null;
  const kind: HabitKind = h.kind === 'count' ? 'count' : 'daily';
  const log: Record<string, number> = {};
  if (h.log && typeof h.log === 'object') {
    for (const [key, value] of Object.entries(h.log)) {
      if (typeof value === 'number' && Number.isFinite(value) && value > 0) log[key] = value;
    }
  }
  return {
    id: h.id,
    name: h.name,
    emoji: typeof h.emoji === 'string' ? h.emoji : '✅',
    kind,
    target: normalizeTarget({ kind, target: Number(h.target) }),
    createdAt: typeof h.createdAt === 'string' ? h.createdAt : dateKey(),
    log,
    reminder: sanitizeTime(h.reminder),
  };
}

/** Merges stored data over defaults and repairs bad nested shapes so stored blobs never crash the app. */
export function hydrate(raw: unknown): AppState {
  const s = (raw ?? {}) as Partial<AppState>;
  const c = s.challenge as Partial<Challenge> | null | undefined;
  return {
    habits: Array.isArray(s.habits)
      ? s.habits.map(sanitizeHabit).filter((h): h is Habit => h !== null)
      : [],
    challenge:
      c && typeof c.length === 'number' && c.length >= 1 && typeof c.startDate === 'string'
        ? { length: c.length, startDate: c.startDate }
        : null,
    badges: Array.isArray(s.badges)
      ? s.badges.filter(
          (b): b is Badge => !!b && typeof b.length === 'number' && typeof b.earnedOn === 'string',
        )
      : [],
    settings: { ...DEFAULT_STATE.settings, ...s.settings },
  };
}

/** v1 stored `{ id, name, completions: string[] }[]`. Existing users skip onboarding. */
export function migrateV1(raw: unknown): AppState {
  const old = Array.isArray(raw) ? raw : [];
  const habits: Habit[] = old.map((h: { id: string; name: string; completions?: string[] }) => {
    const completions = h.completions ?? [];
    return {
      id: String(h.id),
      name: h.name,
      emoji: '✅',
      kind: 'daily',
      target: 1,
      createdAt: [...completions].sort()[0] ?? dateKey(),
      log: Object.fromEntries(completions.map((k) => [k, 1])),
      reminder: null,
    };
  });
  return hydrate({ habits, settings: { onboarded: habits.length > 0 } });
}

export function formatTime({ hour, minute }: TimeOfDay): string {
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}
