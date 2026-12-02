import type { Day } from './types';

const pad = (n: number) => String(n).padStart(2, '0');

export function toDay(d: Date): Day {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseDay(day: Day): Date {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(day: Day, n: number): Day {
  const d = parseDay(day);
  d.setDate(d.getDate() + n);
  return toDay(d);
}

/** Whole days from a to b (b - a). */
export function daysBetween(a: Day, b: Day): number {
  const ms = parseDay(b).getTime() - parseDay(a).getTime();
  return Math.round(ms / 86_400_000);
}

/** Monday of the week containing day. */
export function weekStartOf(day: Day): Day {
  const d = parseDay(day);
  const offset = (d.getDay() + 6) % 7; // Mon=0 … Sun=6
  return addDays(day, -offset);
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function weekdayShort(day: Day): string {
  return WEEKDAYS[parseDay(day).getDay()];
}

/** "Today", "Tomorrow", "Yesterday", a weekday within the next 6 days, or "Dec 14". */
export function dueLabel(due: Day, today: Day): string {
  const diff = daysBetween(today, due);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  if (diff > 1 && diff < 7) return weekdayShort(due);
  return parseDay(due).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
