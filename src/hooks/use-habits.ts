import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

export type Habit = {
  id: string;
  name: string;
  /** Completed days as local `YYYY-MM-DD` keys. */
  completions: string[];
};

const STORAGE_KEY = 'habits:v1';

export function dateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Consecutive days completed, ending today (or yesterday if today isn't done yet). */
export function currentStreak(habit: Habit): number {
  const done = new Set(habit.completions);
  const cursor = new Date();
  if (!done.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (done.has(dateKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => raw && setHabits(JSON.parse(raw)))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const update = useCallback((fn: (prev: Habit[]) => Habit[]) => {
    setHabits((prev) => {
      const next = fn(prev);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const addHabit = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      update((prev) => [...prev, { id: `${Date.now()}`, name: trimmed, completions: [] }]);
    },
    [update],
  );

  const toggleToday = useCallback(
    (id: string) => {
      const today = dateKey();
      update((prev) =>
        prev.map((h) =>
          h.id !== id
            ? h
            : {
                ...h,
                completions: h.completions.includes(today)
                  ? h.completions.filter((d) => d !== today)
                  : [...h.completions, today],
              },
        ),
      );
    },
    [update],
  );

  const deleteHabit = useCallback(
    (id: string) => update((prev) => prev.filter((h) => h.id !== id)),
    [update],
  );

  return { habits, loaded, addHabit, toggleToday, deleteHabit };
}
