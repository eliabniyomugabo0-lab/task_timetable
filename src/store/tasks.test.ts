/** Unit tests for task store (Zustand with persistence) */
import { describe, it, expect, vi } from 'vitest'
// @ts-ignore-import
import { useTaskStore } from '../store/tasks'
import type { Task, Category, Priority, Subtask, TaskDraft } from '../types'

// Mock AsyncStorage
const mockStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
}

vi.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: mockStorage.getItem,
    setItem: mockStorage.setItem,
    removeItem: mockStorage.removeItem,
  },
}))

const makeTask = (overrides: Partial<Task> = {}): Task => ({
  id: 'task_1',
  title: 'Test task',
  notes: '',
  completed: false,
  priority: 'medium',
  categoryId: null,
  date: null,
  startTime: null,
  endTime: null,
  subtasks: [],
  recurrence: 'none',
  createdAt: Date.now(),
  updatedAt: Date.now(),
  completedAt: null,
  ...overrides,
})

describe('useTaskStore', () => {
  let store: ReturnType<typeof useTaskStore>

  beforeEach(() => {
    // Reset store state
    store = useTaskStore.getState()
    // Clear any persisted state
    ;(store as any)._persist?.resetState?.()
  })

  it('adds a new task', () => {
    const { addTask, tasks } = useTaskStore.getState()
    const task = addTask({
      title: 'My new task',
      priority: 'high',
      categoryId: 'cat_work',
    })
    expect(tasks.length).toBe(1)
    expect(task.title).toBe('My new task')
    expect(task.priority).toBe('high')
    expect(task.id).toBeDefined()
  })

  it('updates an existing task', () => {
    const { addTask, updateTask, tasks } = useTaskStore.getState()
    const task = addTask({ title: 'Original' })
    updateTask(task.id, { priority: 'urgent' })
    const updated = tasks.find((t) => t.id === task.id)
    expect(updated?.priority).toBe('urgent')
    expect(updated?.title).toBe('Original')
  })

  it('deletes a task', () => {
    const { addTask, deleteTask, tasks } = useTaskStore.getState()
    const task = addTask({ title: 'To delete' })
    deleteTask(task.id)
    expect(tasks.length).toBe(0)
  })

  it('toggles task completion', () => {
    const { addTask, toggleTask, tasks } = useTaskStore.getState()
    const task = addTask({ title: 'Task to toggle' })
    toggleTask(task.id)
    const updated = tasks.find((t) => t.id === task.id)
    expect(updated?.completed).toBe(true)
    expect(updated?.completedAt).toBeDefined()
    // Toggle again
    toggleTask(task.id)
    const doubleUpdated = tasks.find((t) => t.id === task.id)
    expect(doubleUpdated?.completed).toBe(false)
    expect(doubleUpdated?.completedAt).toBeNull()
  })

  it('duplicates a task', () => {
    const { addTask, duplicateTask, tasks } = useTaskStore.getState()
    const task = addTask({
      title: 'Original task',
      priority: 'high',
      recurrence: 'daily',
    })
    duplicateTask(task.id)
    expect(tasks.length).toBe(2)
    const copy = tasks.find((t) => t.title === 'Original task (copy)')
    expect(copy).toBeDefined()
    expect(copy?.priority).toBe('high')
    expect(copy?.recurrence).toBe('daily')
    // Copy should have new subtask IDs and done: false
    expect(copy?.subtasks.length).toBe(2)
    copy?.subtasks?.forEach((st) => expect(st.done).toBe(false))
  })

  it('adds a subtask', () => {
    const { addTask, addSubtask, tasks } = useTaskStore.getState()
    const task = addTask({ title: 'Task with subtasks' })
    addSubtask(task.id, 'Subtask 1')
    addSubtask(task.id, 'Subtask 2')
    const updated = tasks.find((t) => t.id === task.id)
    expect(updated?.subtasks.length).toBe(2)
    expect(updated?.subtasks[0].title).toBe('Subtask 1')
    expect(updated?.subtasks[0].done).toBe(false)
  })

  it('toggles a subtask', () => {
    const { addTask, toggleSubtask, tasks } = useTaskStore.getState()
    const task = addTask({ title: 'Task with subtasks' })
    addSubtask(task.id, 'Subtask 1')
    toggleSubtask(task.id, 'subtask_1') // uid generates these
    const updated = tasks.find((t) => t.id === task.id)
    expect(updated?.subtasks[0].done).toBe(true)
    // Toggle back
    toggleSubtask(task.id, 'subtask_1')
    const doubleUpdated = tasks.find((t) => t.id === task.id)
    expect(doubleUpdated?.subtasks[0].done).toBe(false)
  })

  it('deletes a subtask', () => {
    const { addTask, deleteSubtask, tasks } = useTaskStore.getState()
    const task = addTask({ title: 'Task with subtasks' })
    addSubtask(task.id, 'Subtask 1')
    addSubtask(task.id, 'Subtask 2')
    deleteSubtask(task.id, 'subtask_1') // uid generates these
    const updated = tasks.find((t) => t.id === task.id)
    expect(updated?.subtasks.length).toBe(1)
    expect(updated?.subtasks[0].title).toBe('Subtask 2')
  })

  it('adds a new category', () => {
    const { addTask, addCategory, tasks } = useTaskStore.getState()
    const category = addCategory('New Category', '#5B4BFF', 'briefcase')
    expect(category.name).toBe('New Category')
    expect(category.color).toBe('#5B4BFF')
    expect(category.id).toBeDefined()
    // Task store should have the new category in its state
    const state = useTaskStore.getState()
    expect(state.categories.length).toBeGreaterThan(0)
  })

  it('updates a category', () => {
    const { addTask, addCategory, updateCategory, tasks } = useTaskStore.getState()
    const cat = addCategory('Old Name', '#5B4BFF', 'briefcase')
    updateCategory(cat.id, { name: 'New Name' })
    const updatedCat = useTaskStore.getState().categories.find((c) => c.id === cat.id)
    expect(updatedCat?.name).toBe('New Name')
  })

  it('deletes a category and reassigns tasks', () => {
    const { addTask, addCategory, deleteCategory, tasks } = useTaskStore.getState()
    const cat = addCategory('To be deleted', '#5B4BFF', 'briefcase')
    const task = addTask({ title: 'Uses category', categoryId: cat.id })
    deleteCategory(cat.id)
    const updatedTask = useTaskStore.getState().tasks.find((t) => t.id === task.id)
    expect(updatedTask?.categoryId).toBeNull()
  })

  it('resets data to seed tasks', () => {
    const { resetData, tasks } = useTaskStore.getState()
    // Add a task first
    addTask({ title: 'Temporary' })
    resetData()
    expect(tasks.length).toBeGreaterThan(0) // Should have seed tasks
    // Check that at least one seed task exists
    const hasSeed = tasks.some((t) => t.title === 'Morning workout')
    expect(hasSeed).toBe(true)
  })

  it('defaults priority to medium', () => {
    const { addTask, tasks } = useTaskStore.getState()
    addTask({ title: 'No priority set' })
    const task = tasks[0]
    expect(task.priority).toBe('medium')
  })

  it('defaults categoryId to null', () => {
    const { addTask, tasks } = useTaskStore.getState()
    addTask({ title: 'No category' })
    const task = tasks[0]
    expect(task.categoryId).toBeNull()
  })

  it('defaults startTime and endTime to null', () => {
    const { addTask, tasks } = useTaskStore.getState()
    addTask({ title: 'No time' })
    const task = tasks[0]
    expect(task.startTime).toBeNull()
    expect(task.endTime).toBeNull()
  })

  it('defaults recurrence to none', () => {
    const { addTask, tasks } = useTaskStore.getState()
    addTask({ title: 'No recurrence' })
    const task = tasks[0]
    expect(task.recurrence).toBe('none')
  })

  it('creates subtasks with uid-generated IDs', () => {
    const { addTask, addSubtask, tasks } = useTaskStore.getState()
    const task = addTask({ title: 'Task' })
    addSubtask(task.id, 'Sub 1')
    addSubtask(task.id, 'Sub 2')
    const updated = tasks.find((t) => t.id === task.id)
    expect(updated?.subtasks.length).toBe(2)
    // IDs should be unique
    const ids = updated?.subtasks.map((s) => s.id)
    expect(new Set(ids)).toHaveLength(2)
  })
})