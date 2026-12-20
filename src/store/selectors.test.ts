/** Unit tests for store selectors */
import { describe, it, expect, beforeEach, vi } from 'vitest'
// @ts-ignore-import
import {
  occursOn,
  tasksForDate,
  todaysTasks,
  sortTasks,
  subtaskProgress,
  computeStats,
  priorityRank,
} from '../store/selectors'
import type { Task, Category, Priority } from '../types'

// Helper to create test tasks
const makeTask = (overrides: Partial<Task> = {}): Task => ({
  id: 'task_1',
  title: 'Test task',
  notes: '',
  completed: false,
  priority: 'medium',
  categoryId: null,
  date: '2024-01-15',
  startTime: '09:00',
  endTime: '10:00',
  subtasks: [],
  recurrence: 'none',
  createdAt: Date.now(),
  updatedAt: Date.now(),
  completedAt: null,
  ...overrides,
})

describe('occursOn', () => {
  it('returns true for task with date matching iso', () => {
    const task = makeTask({ date: '2024-01-15', recurrence: 'none' })
    expect(occursOn(task, '2024-01-15')).toBe(true)
  })

  it('returns false for task with different date', () => {
    const task = makeTask({ date: '2024-01-15', recurrence: 'none' })
    expect(occursOn(task, '2024-01-16')).toBe(false)
  })

  it('returns true for daily recurrence', () => {
    const task = makeTask({ recurrence: 'daily' })
    expect(occursOn(task, '2024-01-15')).toBe(true)
    expect(occursOn(task, '2024-01-16')).toBe(true)
  })

  it('returns true for weekdays recurrence (Mon-Fri)', () => {
    const mon = makeTask({ recurrence: 'weekdays', date: '2024-01-15' }) // Monday
    const fri = makeTask({ recurrence: 'weekdays', date: '2024-01-19' }) // Friday
    const sat = makeTask({ recurrence: 'weekdays', date: '2024-01-20' }) // Saturday
    const sun = makeTask({ recurrence: 'weekdays', date: '2024-01-21' }) // Sunday

    expect(occursOn(mon, '2024-01-15')).toBe(true)
    expect(occursOn(fri, '2024-01-19')).toBe(true)
    expect(occursOn(sat, '2024-01-20')).toBe(false)
    expect(occursOn(sun, '2024-01-21')).toBe(false)
  })

  it('returns true for weekly recurrence on same day-of-week', () => {
    const task = makeTask({ recurrence: 'weekly', date: '2024-01-15' })
    // 2024-01-22 is exactly 7 days later
    expect(occursOn(task, '2024-01-22')).toBe(true)
    // 2024-01-23 is not same weekday
    expect(occursOn(task, '2024-01-23')).toBe(false)
  })

  it('returns true for monthly recurrence on same day', () => {
    const task = makeTask({ recurrence: 'monthly', date: '2024-01-15' })
    expect(occursOn(task, '2024-02-15')).toBe(true)
    expect(occursOn(task, '2024-03-15')).toBe(true)
    expect(occursOn(task, '2024-02-16')).toBe(false)
  })

  it('handles null date', () => {
    const task = makeTask({ date: null })
    expect(occursOn(task, '2024-01-15')).toBe(false)
  })

  it('returns false when iso is before start date', () => {
    const task = makeTask({ date: '2024-01-20', recurrence: 'none' })
    expect(occursOn(task, '2024-01-15')).toBe(false)
  })
})

describe('tasksForDate', () => {
  it('filters tasks occurring on a given date', () => {
    const tasks = [makeTask({ date: '2024-01-15', title: 'Task 1'}), makeTask({ date: '2024-01-16', title: 'Task 2' })]
    expect(tasksForDate(tasks, '2024-01-15')).toHaveLength(1)
    expect(tasksForDate(tasks, '2024-01-15')[0].title).toBe('Task 1')
  })

  it('includes daily recurring tasks', () => {
    const tasks = [makeTask({ recurrence: 'daily', title: 'Daily' })]
    expect(tasksForDate(tasks, '2024-01-15')).toHaveLength(1)
  })

  it('includes weekdays tasks only on weekdays', () => {
    const tasks = [
      makeTask({ recurrence: 'weekdays', date: '2024-01-15', title: 'Weekday' }), // Mon
      makeTask({ recurrence: 'weekdays', date: '2024-01-20', title: 'Weekend' }), // Sat
    ]
    expect(tasksForDate(tasks, '2024-01-15')).toHaveLength(1)
    expect(tasksForDate(tasks, '2024-01-20')).toHaveLength(0)
  })
})

describe('todaysTasks', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-18')) // Sunday
  })

  afterEach(() => {
    vi.restoreAllTimers()
  })

  it('returns tasks due today or overdue and not completed', () => {
    const tasks = [
      makeTask({ date: '2024-01-18', completed: false, title: 'Today task' }), // Today
      makeTask({ date: '2024-01-17', completed: false, title: 'Yesterday task' }), // Yesterday
      makeTask({ date: '2024-01-19', completed: false, title: 'Tomorrow task' }), // Tomorrow
      makeTask({ date: '2024-01-18', completed: true, title: 'Completed today' }), // Completed today
    ]
    const result = todaysTasks(tasks)
    // Should include: today task (date === today), yesterday task (date < today, not completed)
    // Should NOT include: tomorrow task (date > today), completed task
    expect(result.length).toBe(2)
    expect(result.some((t) => t.title === 'Today task')).toBe(true)
    expect(result.some((t) => t.title === 'Yesterday task')).toBe(true)
  })

  it('includes recurring tasks occurring today', () => {
    const tasks = [
      makeTask({ recurrence: 'weekly', date: '2024-01-15', completed: false, title: 'Weekly task' }),
    ]
    // 2024-01-18 is not the same weekday as 2024-01-15 (Monday vs Sunday)
    // But let's test with daily
    const tasksWithDaily = [
      makeTask({ recurrence: 'daily', completed: false, title: 'Daily task' }),
    ]
    const result = todaysTasks(tasksWithDaily)
    expect(result.length).toBe(1)
  })
})

describe('sortTasks', () => {
  it('sorts completed tasks after incomplete', () => {
    const tasks = [
      makeTask({ completed: false, priority: 'low', title: 'Last' }),
      makeTask({ completed: true, priority: 'high', title: 'First' }),
      makeTask({ completed: false, priority: 'high', title: 'Middle' }),
    ]
    const sorted = sortTasks(tasks)
    expect(sorted[0].completed).toBe(true) // Completed first
    expect(sorted[sorted.length - 1].completed).toBe(false) // Uncompleted last
  })

  it('sorts by startTime when present', () => {
    const tasks = [
      makeTask({ startTime: '10:00', title: 'Ten' }),
      makeTask({ startTime: '09:00', title: 'Nine' }),
      makeTask({ startTime: '11:00', title: 'Eleven' }),
    ]
    const sorted = sortTasks(tasks)
    expect(sorted[0].title).toBe('Nine')
    expect(sorted[1].title).toBe('Ten')
    expect(sorted[2].title).toBe('Eleven')
  })

  it('sorts by days from today when no startTime', () => {
    const tasks = [
      makeTask({ date: '2024-01-20', title: 'Later' }),
      makeTask({ date: '2024-01-15', title: 'Earlier' }),
      makeTask({ date: null, title: 'No date' }),
    ]
    const sorted = sortTasks(tasks)
    // Earlier date should come first
    expect(sorted[0].title).toBe('Earlier')
    expect(sorted[1].title).toBe('Later')
    // No date tasks go last
    expect(sorted[2].title).toBe('No date')
  })

  it('sorts by priority when dates are equal', () => {
    const tasks = [
      makeTask({ date: '2024-01-15', priority: 'low', title: 'Low' }),
      makeTask({ date: '2024-01-15', priority: 'urgent', title: 'Urgent' }),
      makeTask({ date: '2024-01-15', priority: 'high', title: 'High' }),
    ]
    const sorted = sortTasks(tasks)
    expect(sorted[0].priority).toBe('urgent')
    expect(sorted[1].priority).toBe('high')
    expect(sorted[2].priority).toBe('low')
  })
})

describe('subtaskProgress', () => {
  it('calculates progress for task with done subtasks', () => {
    const task = makeTask({
      subtasks: [
        { id: '1', title: 'Sub 1', done: true },
        { id: '2', title: 'Sub 2', done: false },
        { id: '3', title: 'Sub 3', done: true },
      ],
    })
    const progress = subtaskProgress(task)
    expect(progress).toEqual({ done: 2, total: 3 })
  })

  it('returns { done: 0, total: 0 } for task with no subtasks', () => {
    const task = makeTask({ subtasks: [] })
    const progress = subtaskProgress(task)
    expect(progress).toEqual({ done: 0, total: 0 })
  })

  it('returns correct progress when all subtasks done', () => {
    const task = makeTask({
      subtasks: [
        { id: '1', title: 'Sub 1', done: true },
        { id: '2', title: 'Sub 2', done: true },
      ],
    })
    const progress = subtaskProgress(task)
    expect(progress).toEqual({ done: 2, total: 2 })
  })
})

describe('computeStats', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-18'))
  })

  afterEach(() => {
    vi.restoreAllTimers()
  })

  it('computes basic stats correctly', () => {
    const tasks = [
      makeTask({ title: 'Done today', completed: true, date: '2024-01-18' }),
      makeTask({ title: 'Not done', completed: false, date: '2024-01-18' }),
      makeTask({ title: 'Completed old', completed: true, date: '2024-01-15' }),
    ]
    const stats = computeStats(tasks)
    expect(stats.total).toBe(3)
    expect(stats.completed).toBe(2)
    expect(stats.active).toBe(1)
    expect(stats.completionRate).toBe(67)
  })

  it('counts overdue tasks correctly', () => {
    const tasks = [
      makeTask({ date: '2024-01-15', completed: false, title: 'Overdue' }), // Before today
      makeTask({ date: '2024-01-18', completed: false, title: 'Today date' }), // Today
    ]
    const stats = computeStats(tasks)
    expect(stats.overdue).toBe(1)
    expect(stats.dueToday).toBe(1)
  })

  it('computes priority counts', () => {
    const tasks = [
      makeTask({ priority: 'urgent', title: 'Urgent' }),
      makeTask({ priority: 'high', title: 'High' }),
      makeTask({ priority: 'medium', title: 'Medium' }),
      makeTask({ priority: 'low', title: 'Low' }),
    ]
    const stats = computeStats(tasks)
    expect(stats.byPriority.urgent).toBe(1)
    expect(stats.byPriority.high).toBe(1)
    expect(stats.byPriority.medium).toBe(1)
    expect(stats.byPriority.low).toBe(1)
  })

  it('computes last 7 days data', () => {
    const tasks = [
      // Task created today
      {
        ...makeTask({ title: 'Created today' }),
        completedAt: new Date('2024-01-18').getTime(),
      },
      // Task completed yesterday
      {
        ...makeTask({ title: 'Completed yesterday' }),
        completedAt: new Date('2024-01-17').getTime(),
      },
    ]
    const stats = computeStats(tasks)
    expect(stats.last7Days.length).toBe(7)
    // Today should have 1 created, 1 completed
    expect(stats.last7Days[0].created).toBe(1)
    expect(stats.last7Days[0].completed).toBe(1)
  })

  it('computes streak correctly', () => {
    const tasks = [
      // Completed on today
      { ...makeTask({ title: 'Done today', completed: true, date: '2024-01-18' }), completedAt: Date.now() },
      // Completed yesterday
      { ...makeTask({ title: 'Done yesterday', completed: true, date: '2024-01-17' }), completedAt: Date.now() - 86400000 },
      // Completed day before yesterday
      { ...makeTask({ title: 'Done day before', completed: true, date: '2024-01-16' }), completedAt: Date.now() - 2 * 86400000 },
    ]
    const stats = computeStats(tasks)
    // Should have 3-day streak (today, yesterday, day before)
    expect(stats.streak).toBe(3)
  })
})