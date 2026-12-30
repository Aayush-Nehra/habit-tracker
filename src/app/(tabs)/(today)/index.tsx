import { router } from 'expo-router';
import { ChallengeCard } from '@/components/habits/challenge-card';
import { HabitCard } from '@/components/habits/habit-card';
import { TodaySummary } from '@/components/habits/today-summary';
import { Screen } from '@/components/screen';
import { EmptyState } from '@/components/ui/empty-state';
import { SectionHeader } from '@/components/ui/section-header';
import { useDateLabel } from '@/hooks/use-date-label';
import { useHabits } from '@/hooks/use-habits';
import { announce } from '@/lib/a11y';
import { confirmDestructive } from '@/lib/confirm';
import { challengeStatus, isMet, nextLogState, type Habit } from '@/lib/habits';

/**
 * What a screen-reader user should hear after a tap that doesn't end in a celebration
 * (progress on a count habit, or an undo). Completions are announced by `CelebrationHost`.
 */
function tapAnnouncement(habit: Habit, today: string): string | null {
  const { next, outcome } = nextLogState(habit, today);
  if (outcome === 'completed') return null;
  return habit.kind === 'count'
    ? `${habit.name}, ${next} of ${habit.target}`
    : `${habit.name} marked not done`;
}

/** Screen 1 of 6: the core loop lives here. The "+" action is in the native header (see `_layout.tsx`). */
export default function TodayScreen() {
  const dateLabel = useDateLabel();
  const { habits, today, challenge, badges, logHabit, startChallenge, endChallenge } = useHabits();

  const todo = habits.filter((h) => !isMet(h, today));
  const done = habits.filter((h) => isMet(h, today));
  const status = challenge ? challengeStatus(habits, challenge, today) : null;
  const lastBadge = badges.length ? Math.max(...badges.map((b) => b.length)) : null;

  const log = (habit: Habit) => {
    const message = tapAnnouncement(habit, today);
    if (message) announce(message);
    logHabit(habit.id);
  };

  const renderCard = (habit: Habit) => (
    <HabitCard
      key={habit.id}
      habit={habit}
      today={today}
      onLog={() => log(habit)}
      onOpen={() => router.push({ pathname: '/habit/[id]', params: { id: habit.id } })}
    />
  );

  if (habits.length === 0) {
    return (
      <Screen>
        <EmptyState
          icon="🌱"
          title="No habits yet"
          message="Start with one small habit you can do every day."
          actionLabel="Create a habit"
          onAction={() => router.push('/habit-editor')}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <TodaySummary dateLabel={dateLabel} done={done.length} total={habits.length}>
        <ChallengeCard
          challenge={challenge}
          status={status}
          lastBadge={lastBadge}
          onStart={startChallenge}
          onEnd={() =>
            confirmDestructive({
              title: 'End this challenge?',
              message: 'Your habits and history stay. You can start a new challenge any time.',
              confirmLabel: 'End challenge',
              onConfirm: endChallenge,
            })
          }
        />
      </TodaySummary>

      {/* One flat keyed list (not two sections) so a card keeps its state, and its pop
          animation, when it moves from "To do" to "Done". */}
      {[
        ...(todo.length > 0 ? [<SectionHeader key="header-todo" title="To do" />] : []),
        ...todo.map(renderCard),
        ...(done.length > 0 ? [<SectionHeader key="header-done" title="Done" />] : []),
        ...done.map(renderCard),
      ]}
    </Screen>
  );
}
