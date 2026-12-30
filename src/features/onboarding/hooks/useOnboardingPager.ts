import { useRef, useState } from 'react';

import { EMPTY_HABIT } from '@/components/habits/habit-form';
import { useHabits } from '@/hooks/use-habits';
import type { NewHabit } from '@/lib/habits';
import { requestReminderPermission } from '@/lib/notifications';

/** Step, habit and challenge choice for the onboarding flow, plus the final "finish" action. */
export function useOnboardingPager() {
  const { completeOnboarding } = useHabits();
  const [step, setStep] = useState(1);
  const [habit, setHabit] = useState<NewHabit>(EMPTY_HABIT);
  const [challenge, setChallenge] = useState(true);
  const back = () => setStep((s) => s - 1);
  const next = () => setStep((s) => s + 1);

  const hasHabit = habit.name.trim().length > 0;
  const finishing = useRef(false);

  /** Ends onboarding once; later taps (double tap, other button) are ignored. */
  const finish = async (wantsReminders: boolean) => {
    if (finishing.current) return;
    finishing.current = true;
    const granted = hasHabit && wantsReminders ? await requestReminderPermission() : false;
    completeOnboarding(hasHabit ? habit : null, granted, hasHabit && challenge);
  };

  /** Skips everything: no habit, no challenge, no reminders. */
  const skipAll = () => {
    if (finishing.current) return;
    finishing.current = true;
    completeOnboarding(null, false, false);
  };

  /** Drops any half-filled habit and jumps to the final step. */
  const skipHabit = () => {
    setHabit(EMPTY_HABIT);
    setStep(4);
  };

  return { step, habit, setHabit, hasHabit, challenge, setChallenge, back, next, skipHabit, skipAll, finish };
}
