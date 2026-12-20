export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export type RecurrenceType = 'none' | 'daily' | 'weekdays' | 'weekly' | 'monthly';

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  notes: string;
  completed: boolean;
  priority: Priority;
  categoryId: string | null;
  /** ISO date string yyyy-mm-dd the task is due / scheduled. */
  date: string | null;
  /** "HH:MM" 24h start time for the timetable block, null if untimed. */
  startTime: string | null;
  /** "HH:MM" 24h end time for the timetable block. */
  endTime: string | null;
  subtasks: Subtask[];
  recurrence: RecurrenceType;
  createdAt: number;
  updatedAt: number;
  completedAt: number | null;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface Settings {
  themeMode: ThemeMode;
  weekStartsOnSunday: boolean;
  showCompleted: boolean;
}

export const PRIORITY_ORDER: Priority[] = ['urgent', 'high', 'medium', 'low'];

export const RECURRENCE_LABELS: Record<RecurrenceType, string> = {
  none: 'Does not repeat',
  daily: 'Daily',
  weekdays: 'Weekdays (Mon–Fri)',
  weekly: 'Weekly',
  monthly: 'Monthly',
};
