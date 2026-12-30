import {
  addDays,
  bestStreak,
  challengeStatus,
  completionRate,
  createHabit,
  currentStreak,
  dateKey,
  DEFAULT_STATE,
  editHabit,
  finishOnboarding,
  formatTime,
  hydrate,
  lastDays,
  logProgress,
  migrateV1,
  nextLogState,
  nextTier,
  perfectStreak,
  revokeBadgeIfBroken,
  type Habit,
} from '@/lib/habits';

const TODAY = '2026-03-10';

/** A habit created long before TODAY unless overridden. */
function habit(overrides: Partial<Habit> = {}): Habit {
  return {
    id: 'h1',
    name: 'Read',
    emoji: '📖',
    kind: 'daily',
    target: 1,
    createdAt: '2026-01-01',
    log: {},
    reminder: null,
    ...overrides,
  };
}

/** Log of `1`s for the given day offsets from TODAY (0 = today, 1 = yesterday, ...). */
const doneOn = (...ago: number[]) => Object.fromEntries(ago.map((n) => [addDays(TODAY, -n), 1]));

describe('date keys', () => {
  it('formats local dates as zero-padded YYYY-MM-DD', () => {
    expect(dateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('adds days across month and year boundaries', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
  });

  it('lists the last n days oldest first, ending at the given day', () => {
    expect(lastDays(3, '2026-03-02')).toEqual(['2026-02-28', '2026-03-01', '2026-03-02']);
  });
});

describe('createHabit', () => {
  it('trims the name and forces a daily habit to a target of 1', () => {
    const h = createHabit({ name: '  Stretch ', emoji: '🧘', kind: 'daily', target: 5, reminder: null }, TODAY);
    expect(h.name).toBe('Stretch');
    expect(h.target).toBe(1);
    expect(h.createdAt).toBe(TODAY);
    expect(h.log).toEqual({});
  });

  it('keeps a count target but never below 2', () => {
    const base = { name: 'Water', emoji: '💧', kind: 'count' as const, reminder: null };
    expect(createHabit({ ...base, target: 6 }, TODAY).target).toBe(6);
    expect(createHabit({ ...base, target: 1 }, TODAY).target).toBe(2);
  });
});

describe('logging a habit', () => {
  it('completes a daily habit on the first tap and undoes it on the second', () => {
    const first = logProgress([habit()], 'h1', TODAY)!;
    expect(first.outcome).toBe('completed');
    expect(first.habits[0].log[TODAY]).toBe(1);

    const second = logProgress(first.habits, 'h1', TODAY)!;
    expect(second.outcome).toBe('undo');
    expect(TODAY in second.habits[0].log).toBe(false);
  });

  it('walks a count habit through progress, completion and undo', () => {
    let habits = [habit({ kind: 'count', target: 3 })];
    const outcomes: string[] = [];
    for (let i = 0; i < 4; i++) {
      const result = logProgress(habits, 'h1', TODAY)!;
      outcomes.push(result.outcome);
      habits = result.habits;
    }
    expect(outcomes).toEqual(['progress', 'progress', 'completed', 'undo']);
    expect(habits[0].log[TODAY]).toBe(2); // undo steps back to target - 1
  });

  it('does not mutate the input and ignores unknown ids', () => {
    const habits = [habit()];
    logProgress(habits, 'h1', TODAY);
    expect(habits[0].log).toEqual({});
    expect(logProgress(habits, 'missing', TODAY)).toBeNull();
  });

  it('nextLogState predicts exactly what logProgress will do', () => {
    const h = habit({ kind: 'count', target: 2, log: { [TODAY]: 1 } });
    expect(nextLogState(h, TODAY)).toEqual({ next: 2, outcome: 'completed' });
    const met = habit({ kind: 'count', target: 2, log: { [TODAY]: 2 } });
    expect(nextLogState(met, TODAY)).toEqual({ next: 1, outcome: 'undo' });
    expect(logProgress([met], 'h1', TODAY)!.outcome).toBe('undo');
  });
});

describe('streaks', () => {
  it('counts back from today when today is done', () => {
    expect(currentStreak(habit({ log: doneOn(0, 1, 2) }), TODAY)).toBe(3);
  });

  it('keeps yesterday’s streak alive while today is still open', () => {
    expect(currentStreak(habit({ log: doneOn(1, 2) }), TODAY)).toBe(2);
  });

  it('is broken by a missed day', () => {
    expect(currentStreak(habit({ log: doneOn(0, 2, 3) }), TODAY)).toBe(1);
    expect(currentStreak(habit({ log: doneOn(2, 3) }), TODAY)).toBe(0);
  });

  it('finds the best run anywhere in history', () => {
    expect(bestStreak(habit({ log: doneOn(0, 4, 5, 6, 7) }))).toBe(4);
    expect(bestStreak(habit())).toBe(0);
  });

  it('only counts a count habit as met at its target', () => {
    const h = habit({ kind: 'count', target: 3, log: { [TODAY]: 2, [addDays(TODAY, -1)]: 3 } });
    expect(currentStreak(h, TODAY)).toBe(1); // yesterday met, today not yet
  });
});

describe('completionRate', () => {
  it('ignores days before the habit existed', () => {
    const h = habit({ createdAt: addDays(TODAY, -3), log: doneOn(0, 1) }); // 4 live days, 2 met
    expect(completionRate(h, 30, TODAY)).toBe(0.5);
  });

  it('is 0 when nothing is in range', () => {
    expect(completionRate(habit({ createdAt: addDays(TODAY, 5) }), 7, TODAY)).toBe(0);
  });
});

describe('perfect days and challenges', () => {
  const a = (ago: number[]) => habit({ id: 'a', log: doneOn(...ago) });
  const b = (ago: number[]) => habit({ id: 'b', log: doneOn(...ago) });

  it('requires every habit to be met for a perfect day', () => {
    expect(perfectStreak([a([0, 1]), b([0, 1, 2])], TODAY)).toBe(2);
    expect(perfectStreak([a([0]), b([])], TODAY)).toBe(0);
  });

  it('banks perfect days and completes at the target length', () => {
    const habits = [a([0, 1, 2])];
    const challenge = { length: 3, startDate: addDays(TODAY, -2) };
    expect(challengeStatus(habits, challenge, TODAY)).toEqual({ done: 3, failed: false, complete: true });
  });

  it('is in progress (not failed) while today is simply not done yet', () => {
    const habits = [a([1])];
    const challenge = { length: 3, startDate: addDays(TODAY, -1) };
    expect(challengeStatus(habits, challenge, TODAY)).toEqual({ done: 1, failed: false, complete: false });
  });

  it('fails when a past day was missed', () => {
    const habits = [a([0, 2])];
    const challenge = { length: 3, startDate: addDays(TODAY, -2) };
    expect(challengeStatus(habits, challenge, TODAY)).toMatchObject({ failed: true, complete: false });
  });

  it('offers the next tier up, then none after the last', () => {
    expect(nextTier(3)).toBe(7);
    expect(nextTier(14)).toBe(30);
    expect(nextTier(30)).toBeNull();
  });
});

describe('persistence', () => {
  it('hydrates missing or partial storage over the defaults', () => {
    expect(hydrate(undefined)).toEqual(DEFAULT_STATE);
    const partial = hydrate({ settings: { sound: false } });
    expect(partial.settings.sound).toBe(false);
    expect(partial.settings.haptics).toBe(DEFAULT_STATE.settings.haptics);
    expect(partial.habits).toEqual([]);
  });

  it('migrates v1 completions into logs and skips onboarding for existing users', () => {
    const state = migrateV1([{ id: 7, name: 'Run', completions: ['2026-03-02', '2026-03-01'] }]);
    expect(state.habits[0]).toMatchObject({
      id: '7',
      name: 'Run',
      kind: 'daily',
      target: 1,
      createdAt: '2026-03-01',
      log: { '2026-03-01': 1, '2026-03-02': 1 },
    });
    expect(state.settings.onboarded).toBe(true);
    expect(migrateV1([]).settings.onboarded).toBe(false);
  });
});

describe('formatTime', () => {
  it('uses a 12-hour clock', () => {
    expect(formatTime({ hour: 0, minute: 0 })).toBe('12:00 AM');
    expect(formatTime({ hour: 12, minute: 5 })).toBe('12:05 PM');
    expect(formatTime({ hour: 21, minute: 30 })).toBe('9:30 PM');
  });
});

describe('review fixes', () => {
  it('keeps past met/unmet verdicts when the target changes', () => {
    const water = habit({ kind: 'count', target: 4, log: { '2026-03-08': 1, '2026-03-09': 4 } });
    const daily = editHabit(water, { name: 'Water', emoji: '💧', kind: 'daily', target: 1, reminder: null }, TODAY);
    expect(daily.target).toBe(1);
    expect(daily.log['2026-03-08']).toBeUndefined();
    expect(daily.log['2026-03-09']).toBe(1);
  });

  it('normalises the target on edit', () => {
    const h = editHabit(habit(), { name: ' Run ', emoji: '🏃', kind: 'count', target: 0, reminder: null }, TODAY);
    expect(h.target).toBe(2);
    expect(h.name).toBe('Run');
  });

  it('revokes a challenge badge when the completing habit is undone', () => {
    const h = habit({ createdAt: '2026-03-01', log: { '2026-03-09': 1 } });
    const state = {
      ...DEFAULT_STATE,
      habits: [h],
      badges: [{ length: 2, earnedOn: TODAY, startDate: '2026-03-09' }],
    };
    const restored = revokeBadgeIfBroken(state, TODAY);
    expect(restored.badges).toHaveLength(0);
    expect(restored.challenge).toEqual({ length: 2, startDate: '2026-03-09' });
    const done = { ...state, habits: [{ ...h, log: { ...h.log, [TODAY]: 1 } }] };
    expect(revokeBadgeIfBroken(done, TODAY).badges).toHaveLength(1);
  });

  it('repairs corrupt nested stored data', () => {
    const state = hydrate({ habits: [{ id: 'a', name: 'X', log: null }, null], challenge: { length: 'x' } });
    expect(state.habits).toHaveLength(1);
    expect(state.habits[0].log).toEqual({});
    expect(state.habits[0].target).toBe(1);
    expect(state.challenge).toBeNull();
  });
});

describe('finishOnboarding', () => {
  const EMPTY_NEW = { name: '', emoji: '🌱', kind: 'daily' as const, target: 1, reminder: null };
  const input = { ...EMPTY_NEW, name: 'Read' };

  it('creates the habit and starts a 3-day challenge when asked', () => {
    const s = finishOnboarding(DEFAULT_STATE, input, true, true, TODAY);
    expect(s.habits).toHaveLength(1);
    expect(s.challenge).toEqual({ length: 3, startDate: TODAY });
    expect(s.settings).toMatchObject({ onboarded: true, reminders: true });
  });

  it('creates the habit without a challenge when skipped', () => {
    const s = finishOnboarding(DEFAULT_STATE, input, false, false, TODAY);
    expect(s.habits).toHaveLength(1);
    expect(s.challenge).toBeNull();
  });

  it('lets the user do nothing: no habit, no challenge, no reminders', () => {
    for (const first of [null, { ...input, name: '   ' }]) {
      const s = finishOnboarding(DEFAULT_STATE, first, true, true, TODAY);
      expect(s.habits).toHaveLength(0);
      expect(s.challenge).toBeNull();
      expect(s.settings).toMatchObject({ onboarded: true, reminders: false });
    }
  });

  it('is a no-op once onboarding is finished (double tap)', () => {
    const once = finishOnboarding(DEFAULT_STATE, input, false, true, TODAY);
    expect(finishOnboarding(once, input, false, true, TODAY)).toBe(once);
  });
});
