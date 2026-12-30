import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState as RNAppState } from 'react-native';

import { fireReward } from '@/lib/feedback';
import {
  DEFAULT_STATE,
  LEGACY_STORAGE_KEY,
  STORAGE_KEY,
  challengeStatus,
  finishOnboarding,
  createHabit,
  currentStreak,
  dateKey,
  editHabit,
  hydrate,
  isPerfectDay,
  logProgress,
  migrateV1,
  nextTier,
  perfectStreak,
  revokeBadgeIfBroken,
  type AppState,
  type Habit,
  type NewHabit,
  type Settings,
} from '@/lib/habits';
import { syncReminders } from '@/lib/notifications';

/** A reward moment shown by `CelebrationHost`. */
export type Celebration =
  | { id: number; kind: 'habit'; habit: Habit; streak: number }
  | { id: number; kind: 'day'; streak: number }
  | { id: number; kind: 'challenge'; length: number; next: number | null };

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

type HabitsContextValue = AppState & {
  loaded: boolean;
  /** Today's local date key; refreshes on foreground and at local midnight. */
  today: string;
  celebration: Celebration | null;
  dismissCelebration: () => void;
  addHabit: (input: NewHabit) => void;
  /** Edit a habit's name, icon, schedule and reminder; its history is kept. */
  updateHabit: (id: string, input: NewHabit) => void;
  /** Tap on a habit: +1 toward today's target, or undo if already complete. */
  logHabit: (id: string) => void;
  deleteHabit: (id: string) => void;
  startChallenge: (length: number) => void;
  /** Drops the active challenge (no badge); habits and history are untouched. */
  endChallenge: () => void;
  updateSettings: (patch: Partial<Settings>) => void;
  /** Ends onboarding. `first` may be null (skipped); a challenge only starts if there is a habit. */
  completeOnboarding: (first: NewHabit | null, remindersGranted: boolean, startChallenge?: boolean) => void;
  resetAll: () => void;
};

const HabitsContext = createContext<HabitsContextValue | null>(null);

export function HabitsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  // Always the latest committed state, so back-to-back actions never read a stale render closure.
  const stateRef = useRef<AppState>(DEFAULT_STATE);
  const apply = (fn: (s: AppState) => AppState) => {
    stateRef.current = fn(stateRef.current);
    setState(stateRef.current);
  };
  const [loaded, setLoaded] = useState(false);
  const [today, setToday] = useState(dateKey);
  const [celebration, setCelebration] = useState<Celebration | null>(null);

  // Load (migrating v1 data if that's all there is).
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          apply(() => hydrate(JSON.parse(raw)));
        } else {
          const legacy = await AsyncStorage.getItem(LEGACY_STORAGE_KEY);
          if (legacy) apply(() => migrateV1(JSON.parse(legacy)));
        }
      } catch {
        // Corrupt storage: start fresh rather than crash.
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  // Persist after every change once loaded (never before, or we'd clobber saved data).
  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, loaded]);

  // Day rollover: re-evaluate "today" whenever the app returns to the foreground.
  useEffect(() => {
    const sub = RNAppState.addEventListener('change', (status) => {
      if (status === 'active') setToday(dateKey());
    });
    return () => sub.remove();
  }, []);

  // Day rollover while the app stays open: refresh "today" at the next local midnight.
  useEffect(() => {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
    const timer = setTimeout(() => setToday(dateKey()), midnight.getTime() - now.getTime());
    return () => clearTimeout(timer);
  }, [today]);

  // Keep the pending push schedule in step with reality (debounced to batch rapid taps).
  useEffect(() => {
    if (!loaded) return;
    const timer = setTimeout(() => void syncReminders(state), 800);
    return () => clearTimeout(timer);
  }, [state, today, loaded]);

  const feedback = { sound: state.settings.sound, haptics: state.settings.haptics };
  const celebrate = (c: DistributiveOmit<Celebration, 'id'>) =>
    setCelebration({ ...c, id: Date.now() } as Celebration);

  const logHabit = (id: string) => {
    const current = stateRef.current;
    const result = logProgress(current.habits, id, today);
    if (!result) return;
    const { habits, outcome } = result;
    let next: AppState = { ...current, habits };

    if (outcome === 'undo') {
      fireReward(outcome, feedback);
      apply(() => revokeBadgeIfBroken(next, today));
      return;
    }
    if (outcome !== 'completed') {
      fireReward(outcome, feedback);
      apply(() => next);
      return;
    }

    // A habit was just completed: decide how big the reward moment is.
    const habit = habits.find((h) => h.id === id)!;
    const status = current.challenge ? challengeStatus(habits, current.challenge, today) : null;

    if (current.challenge && status?.complete) {
      const { length, startDate } = current.challenge;
      next = {
        ...next,
        challenge: null,
        badges: [...current.badges, { length, earnedOn: today, startDate }],
      };
      fireReward('challenge', feedback);
      celebrate({ kind: 'challenge', length, next: nextTier(length) });
    } else if (isPerfectDay(habits, today)) {
      fireReward('day', feedback);
      celebrate({ kind: 'day', streak: perfectStreak(habits, today) });
    } else {
      fireReward('completed', feedback);
      celebrate({ kind: 'habit', habit, streak: currentStreak(habit, today) });
    }
    apply(() => next);
  };

  const value: HabitsContextValue = {
    ...state,
    loaded,
    today,
    celebration,
    dismissCelebration: () => setCelebration(null),
    addHabit: (input) => {
      if (!input.name.trim()) return;
      apply((s) => ({ ...s, habits: [...s.habits, createHabit(input, today)] }));
    },
    updateHabit: (id, input) => {
      if (!input.name.trim()) return;
      apply((s) => ({
        ...s,
        habits: s.habits.map((h) => (h.id === id ? editHabit(h, input, today) : h)),
      }));
    },
    logHabit,
    deleteHabit: (id) => apply((s) => ({ ...s, habits: s.habits.filter((h) => h.id !== id) })),
    startChallenge: (length) =>
      apply((s) => ({ ...s, challenge: { length, startDate: today } })),
    endChallenge: () => apply((s) => ({ ...s, challenge: null })),
    updateSettings: (patch) => apply((s) => ({ ...s, settings: { ...s.settings, ...patch } })),
    completeOnboarding: (first, remindersGranted, withChallenge = true) =>
      apply((s) => finishOnboarding(s, first, remindersGranted, withChallenge, today)),
    resetAll: () => {
      setCelebration(null);
      apply(() => ({ ...DEFAULT_STATE, settings: { ...DEFAULT_STATE.settings } }));
    },
  };

  return <HabitsContext.Provider value={value}>{children}</HabitsContext.Provider>;
}

export function useHabits(): HabitsContextValue {
  const ctx = useContext(HabitsContext);
  if (!ctx) throw new Error('useHabits must be used inside <HabitsProvider>');
  return ctx;
}
