import type { Priority, Task } from '../types';
import { PRIORITY_ORDER } from '../types';
import { daysFromToday, timeToMinutes, toISODate, weekdayIndex } from '../utils/date';

const priorityWeight: Record<Priority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};

/** Whether a task should appear on the given ISO date, honoring recurrence. */
export function occursOn(task: Task, iso: string): boolean {
  if (!task.date) return false;
  const start = task.date;
  if (iso < start) return false;
  switch (task.recurrence) {
    case 'none':
      return iso === start;
    case 'daily':
      return true;
    case 'weekdays': {
      const w = weekdayIndex(iso);
      return w >= 1 && w <= 5;
    }
    case 'weekly':
      return weekdayIndex(iso) === weekdayIndex(start);
    case 'monthly':
      return iso.slice(8, 10) === start.slice(8, 10);
    default:
      return iso === start;
  }
}

export function tasksForDate(tasks: Task[], iso: string): Task[] {
  return tasks.filter((t) => occursOn(t, iso));
}

/** Tasks due today or overdue and not completed. */
export function todaysTasks(tasks: Task[]): Task[] {
  const today = toISODate(new Date());
  return tasks.filter((t) => {
    if (!t.date) return false;
    if (t.date > today && !occursOn(t, today)) return false;
    return t.date <= today || occursOn(t, today);
  });
}

export function sortTasks(list: Task[]): Task[] {
  return [...list].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const at = timeToMinutes(a.startTime);
    const bt = timeToMinutes(b.startTime);
    if (at != null && bt != null && at !== bt) return at - bt;
    if (at != null && bt == null) return -1;
    if (bt != null && at == null) return 1;
    const ad = a.date ? daysFromToday(a.date) : 9999;
    const bd = b.date ? daysFromToday(b.date) : 9999;
    if (ad !== bd) return ad - bd;
    return priorityWeight[a.priority] - priorityWeight[b.priority];
  });
}

export function subtaskProgress(task: Task): { done: number; total: number } {
  const total = task.subtasks.length;
  const done = task.subtasks.filter((s) => s.done).length;
  return { done, total };
}

export interface Stats {
  total: number;
  completed: number;
  active: number;
  overdue: number;
  dueToday: number;
  completionRate: number;
  byPriority: Record<Priority, number>;
  last7Days: { iso: string; created: number; completed: number }[];
  streak: number;
}

export function computeStats(tasks: Task[]): Stats {
  const today = toISODate(new Date());
  const byPriority: Record<Priority, number> = { urgent: 0, high: 0, medium: 0, low: 0 };
  let completed = 0;
  let overdue = 0;
  let dueToday = 0;

  for (const t of tasks) {
    byPriority[t.priority] += 1;
    if (t.completed) completed += 1;
    if (!t.completed && t.date && t.date < today) overdue += 1;
    if (occursOn(t, today) && !t.completed) dueToday += 1;
  }

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const iso = toISODate(d);
    const created = tasks.filter((t) => toISODate(new Date(t.createdAt)) === iso).length;
    const done = tasks.filter((t) => t.completedAt && toISODate(new Date(t.completedAt)) === iso).length;
    return { iso, created, completed: done };
  });

  // Simple streak: consecutive days (ending today) with at least one completed task.
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = toISODate(d);
    const anyDone = tasks.some((t) => t.completedAt && toISODate(new Date(t.completedAt)) === iso);
    if (anyDone) streak += 1;
    else if (i > 0) break;
    else continue; // today not yet done doesn't break the streak
  }

  return {
    total: tasks.length,
    completed,
    active: tasks.length - completed,
    overdue,
    dueToday,
    completionRate: tasks.length ? Math.round((completed / tasks.length) * 100) : 0,
    byPriority,
    last7Days,
    streak,
  };
}

export const priorityRank = PRIORITY_ORDER;
