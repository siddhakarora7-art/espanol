const DAY = 86_400_000;

/** The calendar date where you are, as 2026-12-23. */
export function dateKey(at: number): string {
  const d = new Date(at);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function startOfTomorrow(now: number): number {
  const d = new Date(now);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
}

/** Calendar days between two moments. Counting dates rather than hours keeps clock changes out of it. */
export function daysBetween(from: number, to: number): number {
  const day = (at: number) => { const d = new Date(at); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
  return Math.round((day(to) - day(from)) / DAY);
}

/** The last `count` dates, oldest first, ending today. */
export function lastDates(count: number, now: number): string[] {
  const d = new Date(now);
  return Array.from({ length: count }, (_, i) => dateKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (count - 1 - i), 12).getTime()));
}
