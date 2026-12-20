/** Date helpers. All "date" values are local ISO strings in the form yyyy-mm-dd. */

export const MS_PER_DAY = 86400000;

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function fromISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function addDays(iso: string, days: number): string {
  const d = fromISODate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

/** 0 = Sunday ... 6 = Saturday */
export function weekdayIndex(iso: string): number {
  return fromISODate(iso).getDay();
}

export function isWeekend(iso: string): boolean {
  const w = weekdayIndex(iso);
  return w === 0 || w === 6;
}

/** Returns an array of 7 ISO dates for the week containing `iso`. */
export function weekDays(iso: string, weekStartsOnSunday: boolean): string[] {
  const w = weekdayIndex(iso);
  const offsetFromStart = weekStartsOnSunday ? w : (w + 6) % 7;
  const start = addDays(iso, -offsetFromStart);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const WEEKDAY_LETTER = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function formatLongDate(iso: string): string {
  const d = fromISODate(iso);
  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function formatShortDate(iso: string): string {
  const d = fromISODate(iso);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function relativeDayLabel(iso: string): string {
  const today = todayISO();
  if (iso === today) return 'Today';
  if (iso === addDays(today, 1)) return 'Tomorrow';
  if (iso === addDays(today, -1)) return 'Yesterday';
  return formatShortDate(iso);
}

/** "HH:MM" -> minutes since midnight. */
export function timeToMinutes(hhmm: string | null): number | null {
  if (!hhmm) return null;
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

/** minutes since midnight -> "HH:MM". */
export function minutesToTime(minutes: number): string {
  const clamped = Math.max(0, Math.min(24 * 60 - 1, Math.round(minutes)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${`${h}`.padStart(2, '0')}:${`${m}`.padStart(2, '0')}`;
}

/** "HH:MM" -> "3:05 PM" style label (locale aware). */
export function formatTime(hhmm: string | null): string {
  const mins = timeToMinutes(hhmm);
  if (mins == null) return '';
  const d = new Date();
  d.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export function formatRange(start: string | null, end: string | null): string {
  if (!start) return '';
  if (!end) return formatTime(start);
  return `${formatTime(start)} – ${formatTime(end)}`;
}

/** Number of whole days from today until iso (negative = past). */
export function daysFromToday(iso: string): number {
  const a = fromISODate(todayISO()).getTime();
  const b = fromISODate(iso).getTime();
  return Math.round((b - a) / MS_PER_DAY);
}

export function isOverdue(iso: string | null): boolean {
  if (!iso) return false;
  return daysFromToday(iso) < 0;
}
