/** Unit tests for date utilities */
import { describe, it, expect, vi } from 'vitest'

// @ts-ignore-import
import {
  toISODate,
  fromISODate,
  todayISO,
  addDays,
  weekdayIndex,
  isWeekend,
  weekDays,
  formatLongDate,
  formatShortDate,
  relativeDayLabel,
  timeToMinutes,
  minutesToTime,
  formatTime,
  formatRange,
  daysFromToday,
  isOverdue,
  MS_PER_DAY,
} from '../utils/date'

describe('toISODate', () => {
  it('converts Date to ISO string yyyy-mm-dd', () => {
    const date = new Date('2024-01-15T10:30:00')
    expect(toISODate(date)).toBe('2024-01-15')
  })

  it('pads month and day with leading zeros', () => {
    const date = new Date('2024-03-05T09:05:00')
    expect(toISODate(date)).toBe('2024-03-05')
  })
})

describe('fromISODate', () => {
  it('converts ISO string to Date', () => {
    const date = fromISODate('2024-01-15')
    expect(date.getFullYear()).toBe(2024)
    expect(date.getMonth()).toBe(0) // January = 0
    expect(date.getDate()).toBe(15)
  })

  it('defaults month to January if undefined', () => {
    const date = fromISODate('2024-99-99') // Invalid but should not crash
    expect(date.getFullYear()).toBe(2024)
  })
})

describe('todayISO', () => {
  it('returns today\'s ISO date', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-06-15'))
    expect(todayISO()).toBe('2024-06-15')
    vi.restoreAllTimers()
  })
})

describe('addDays', () => {
  it('adds days to an ISO date string', () => {
    expect(addDays('2024-01-15', 1)).toBe('2024-01-16')
    expect(addDays('2024-01-31', 1)).toBe('2024-02-01')
    expect(addDays('2024-01-15', -1)).toBe('2024-01-14')
  })

  it('handles month rollover', () => {
    expect(addDays('2024-01-31', 2)).toBe('2024-02-02')
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29') // 2024 is leap year
  })
})

describe('weekdayIndex', () => {
  it('returns 0 for Sunday', () => {
    expect(weekdayIndex('2024-01-07')).toBe(0) // Sunday
  })

  it('returns 1 for Monday', () => {
    expect(weekdayIndex('2024-01-08')).toBe(1) // Monday
  })

  it('returns 6 for Saturday', () => {
    expect(weekdayIndex('2024-01-13')).toBe(6) // Saturday
  })
})

describe('isWeekend', () => {
  it('returns true for Sunday', () => {
    expect(isWeekend('2024-01-07')).toBe(true)
  })

  it('returns true for Saturday', () => {
    expect(isWeekend('2024-01-13')).toBe(true)
  })

  it('returns false for Monday', () => {
    expect(isWeekend('2024-01-08')).toBe(false)
  })

  it('returns false for Wednesday', () => {
    expect(isWeekend('2024-01-10')).toBe(false)
  })
})

describe('weekDays', () => {
  it('returns 7 ISO dates for the week', () => {
    const days = weekDays('2024-01-15', false) // Start on Monday
    expect(days).toHaveLength(7)
    expect(days[0]).toBe('2024-01-15') // Monday
    expect(days[6]).toBe('2024-01-21') // Sunday
  })

  it('returns week starting on Sunday when weekStartsOnSunday=true', () => {
    const days = weekDays('2024-01-15', true)
    expect(days[0]).toBe('2024-01-14') // Sunday
    expect(days[6]).toBe('2024-01-20') // Saturday
  })
})

describe('formatLongDate', () => {
  it('formats ISO date to long date string', () => {
    const result = formatLongDate('2024-01-15')
    expect(result).toContain('January')
    expect(result).toContain('15')
    expect(result).toContain('2024')
  })
})

describe('formatShortDate', () => {
  it('formats ISO date to short date string', () => {
    const result = formatShortDate('2024-01-15')
    expect(result).toContain('Jan')
    expect(result).toContain('15')
  })
})

describe('relativeDayLabel', () => {
  it('returns Today for today', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-06-15'))
    expect(relativeDayLabel('2024-06-15')).toBe('Today')
    vi.restoreAllTimers()
  })

  it('returns Tomorrow for tomorrow', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-06-15'))
    expect(relativeDayLabel('2024-06-16')).toBe('Tomorrow')
    vi.restoreAllTimers()
  })

  it('returns Yesterday for yesterday', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-06-15'))
    expect(relativeDayLabel('2024-06-14')).toBe('Yesterday')
    vi.restoreAllTimers()
  })

  it('formats short date for other dates', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-06-15'))
    expect(relativeDayLabel('2024-07-01')).toMatch(/\d{2}-\d{2}/) // Short date format
    vi.restoreAllTimers()
  })
})

describe('timeToMinutes', () => {
  it('converts HH:MM to minutes', () => {
    expect(timeToMinutes('09:00')).toBe(540)
    expect(timeToMinutes('14:30')).toBe(870)
    expect(timeToMinutes('00:00')).toBe(0)
  })

  it('returns null for null input', () => {
    expect(timeToMinutes(null)).toBeNull()
  })

  it('returns null for invalid input', () => {
    expect(timeToMinutes('invalid')).toBeNull()
    expect(timeToMinutes('9:99')).toBeNull()
  })
})

describe('minutesToTime', () => {
  it('converts minutes to HH:MM', () => {
    expect(minutesToTime(540)).toBe('09:00')
    expect(minutesToTime(870)).toBe('14:30')
    expect(minutesToTime(0)).toBe('00:00')
    expect(minutesToTime(1439)).toBe('23:59')
  })

  it('clamps to valid range', () => {
    expect(minutesToTime(-100)).toBe('00:00')
    expect(minutesToTime(1500)).toBe('24:00') // 24*60 = 1440, so 1500 > 1439
  })
})

describe('formatTime', () => {
  it('converts HH:MM to locale time string', () => {
    expect(formatTime('09:00')).toMatch(/\d{1,2}:\d{2} (\w\d)/) // e.g., "9:00 AM"
    expect(formatTime('14:30')).toMatch(/\d{1,2}:\d{2} (\w\d)/)
  })

  it('returns empty string for null', () => {
    expect(formatTime(null)).toBe('')
  })

  it('returns empty string for undefined', () => {
    expect(formatTime(undefined)).toBe('')
  })
})

describe('formatRange', () => {
  it('formats start time only when end is null', () => {
    expect(formatRange('09:00', null)).toBe('9:00 AM')
  })

  it('formats start – end range', () => {
    expect(formatRange('09:00', '10:30')).toMatch(/9:00 AM – 10:30 AM/)
  })

  it('returns empty string for empty start', () => {
    expect(formatRange(null, '10:00')).toBe('')
  })
})

describe('daysFromToday', () => {
  it('calculates days from today', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-15'))
    
    // Task due in 3 days
    expect(daysFromToday('2024-01-18')).toBe(3)
    // Task due today
    expect(daysFromToday('2024-01-15')).toBe(0)
    // Task due in the past (overdue)
    expect(daysFromToday('2024-01-14')).toBe(-1)
    
    vi.restoreAllTimers()
  })
})

describe('isOverdue', () => {
  it('returns true for past dates', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-18'))
    expect(isOverdue('2024-01-15')).toBe(true)
    expect(isOverdue('2024-01-17')).toBe(true)
    expect(isOverdue('2024-01-18')).toBe(false) // Today
    expect(isOverdue('2024-01-19')).toBe(false) // Future
    vi.restoreAllTimers()
  })

  it('returns false for null', () => {
    expect(isOverdue(null)).toBe(false)
  })
})

describe('MS_PER_DAY', () => {
  it('is 86400000 milliseconds', () => {
    expect(MS_PER_DAY).toBe(86400000)
  })
})