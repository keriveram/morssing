/** Days in a row with at least one finished level. Days are local calendar days. */
export interface Streak {
  current: number;
  best: number;
  /** Last active day as YYYY-MM-DD, or null. */
  lastDay: string | null;
}

export const emptyStreak = (): Streak => ({ current: 0, best: 0, lastDay: null });

export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function previousDay(key: string): string {
  const [y, m, d] = key.split('-').map(Number) as [number, number, number];
  return dayKey(new Date(y, m - 1, d - 1));
}

/** Registers activity on `today`, extending, keeping or restarting the streak. */
export function registerActivity(streak: Streak, today: Date): Streak {
  const key = dayKey(today);
  if (streak.lastDay === key) return streak;
  const current = streak.lastDay === previousDay(key) ? streak.current + 1 : 1;
  return { current, best: Math.max(streak.best, current), lastDay: key };
}

/** Streak to show today: it is still alive if the last activity was today or yesterday. */
export function liveStreak(streak: Streak, today: Date): number {
  const key = dayKey(today);
  return streak.lastDay === key || streak.lastDay === previousDay(key) ? streak.current : 0;
}
