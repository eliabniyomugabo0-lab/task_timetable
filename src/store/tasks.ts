import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Category, Priority, Subtask, Task } from '../types';
import { addDays, todayISO } from '../utils/date';
import { uid } from '../utils/id';

export interface TaskDraft {
  title: string;
  notes?: string;
  priority?: Priority;
  categoryId?: string | null;
  date?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  recurrence?: Task['recurrence'];
  subtasks?: Subtask[];
}

interface TaskState {
  tasks: Task[];
  categories: Category[];
  addTask: (draft: TaskDraft) => Task;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string, option: 'instance' | 'all' = 'instance') => void;
  duplicateTask: (id: string) => void;
  addSubtask: (taskId: string, title: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;
  addCategory: (name: string, color: string, icon: string) => Category;
  updateCategory: (id: string, patch: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  resetData: () => void;
}

function makeTask(draft: TaskDraft): Task {
  const now = Date.now();
  return {
    id: uid('task'),
    title: draft.title.trim() || 'Untitled task',
    notes: draft.notes?.trim() ?? '',
    completed: false,
    priority: draft.priority ?? 'medium',
    categoryId: draft.categoryId ?? null,
    date: draft.date ?? null,
    startTime: draft.startTime ?? null,
    endTime: draft.endTime ?? null,
    subtasks: draft.subtasks ?? [],
    recurrence: draft.recurrence ?? 'none',
    createdAt: now,
    updatedAt: now,
    completedAt: null,
  };
}

const defaultCategories: Category[] = [
  { id: 'cat_work', name: 'Work', color: '#5B4BFF', icon: 'briefcase' },
  { id: 'cat_personal', name: 'Personal', color: '#00C2A8', icon: 'person' },
  { id: 'cat_health', name: 'Health', color: '#22B573', icon: 'fitness' },
  { id: 'cat_learning', name: 'Learning', color: '#F5A524', icon: 'school' },
];

function seedTasks(): Task[] {
  const t = todayISO();
  const base: TaskDraft[] = [
    {
      title: 'Morning workout',
      priority: 'medium',
      categoryId: 'cat_health',
      date: t,
      startTime: '07:00',
      endTime: '07:45',
      recurrence: 'weekdays',
    },
    {
      title: 'Team standup',
      priority: 'high',
      categoryId: 'cat_work',
      date: t,
      startTime: '09:30',
      endTime: '09:45',
      recurrence: 'weekdays',
      subtasks: [
        { id: uid('st'), title: 'Share blockers', done: false },
        { id: uid('st'), title: 'Update ticket status', done: false },
      ],
    },
    {
      title: 'Deep work: project build',
      notes: 'Focus block — no notifications.',
      priority: 'urgent',
      categoryId: 'cat_work',
      date: t,
      startTime: '10:00',
      endTime: '12:00',
    },
    {
      title: 'Read 20 pages',
      priority: 'low',
      categoryId: 'cat_learning',
      date: t,
      startTime: '20:00',
      endTime: '20:40',
      recurrence: 'daily',
    },
    {
      title: 'Plan the week ahead',
      priority: 'medium',
      categoryId: 'cat_personal',
      date: addDays(t, 1),
      startTime: '18:00',
      endTime: '18:30',
    },
    {
      title: 'Grocery run',
      priority: 'low',
      categoryId: 'cat_personal',
      date: addDays(t, 2),
    },
  ];
  return base.map(makeTask);
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: seedTasks(),
      categories: defaultCategories,

      addTask: (draft) => {
        const task = makeTask(draft);
        set((s) => ({ tasks: [task, ...s.tasks] }));
        return task;
      },

      updateTask: (id, patch) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id ? { ...t, ...patch, updatedAt: Date.now() } : t
          ),
        })),

      deleteTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

      toggleTask: (id, option: 'instance' | 'all' = 'instance') =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  completed: !t.completed,
                  completedAt: option === 'all' ? null : (!t.completed ? Date.now() : null),
                  updatedAt: Date.now(),
                }
              : t
          ),
        })),

      duplicateTask: (id) => {
        const src = get().tasks.find((t) => t.id === id);
        if (!src) return;
        const copy = makeTask({
          title: `${src.title} (copy)`,
          notes: src.notes,
          priority: src.priority,
          categoryId: src.categoryId,
          date: src.date,
          startTime: src.startTime,
          endTime: src.endTime,
          recurrence: src.recurrence,
          subtasks: src.subtasks.map((st) => ({ ...st, id: uid('st'), done: false })),
        });
        set((s) => ({ tasks: [copy, ...s.tasks] }));
      },

      addSubtask: (taskId, title) => {
        const trimmed = title.trim();
        if (!trimmed) return;
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: [...t.subtasks, { id: uid('st'), title: trimmed, done: false }],
                  updatedAt: Date.now(),
                }
              : t
          ),
        }));
      },

      toggleSubtask: (taskId, subtaskId) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: t.subtasks.map((st) =>
                    st.id === subtaskId ? { ...st, done: !st.done } : st
                  ),
                  updatedAt: Date.now(),
                }
              : t
          )
          ,
        })),

      deleteSubtask: (taskId, subtaskId) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: t.subtasks.filter((st) => st.id !== subtaskId),
                  updatedAt: Date.now(),
                }
              : t
          ),
        })),

      addCategory: (name, color, icon) => {
        const cat: Category = { id: uid('cat'), name: name.trim() || 'Category', color, icon };
        set((s) => ({ categories: [...s.categories, cat] }));
        return cat;
      },

      updateCategory: (id, patch) =>
        set((s) => ({
          categories: s.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        })),

      deleteCategory: (id) =>
        set((s) => ({
          categories: s.categories.filter((c) => c.id !== id),
          tasks: s.tasks.map((t) => (t.categoryId === id ? { ...t, categoryId: null } : t)),
        })),

      resetData: () => set({ tasks: seedTasks(), categories: defaultCategories }),
    }),
    {
      name: 'dtt-tasks',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
    }
  )
);
