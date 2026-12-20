/** Unit tests for id utilities */
import { describe, it, expect } from 'vitest'
// @ts-ignore-import
import { uid } from '../utils/id'

describe('uid', () => {
  it('generates unique IDs', () => {
    const id1 = uid('task')
    const id2 = uid('task')
    expect(id1).toBeDefined()
    expect(id2).toBeDefined()
    // IDs should be different (very high probability)
    expect(id1).not.toBe(id2)
  })

  it('accepts prefix parameter', () => {
    const id1 = uid('custom')
    const id2 = uid('custom')
    expect(id1).toMatch(/^custom_/)
    expect(id2).toMatch(/^custom_/)
  })

  it('includes timestamp and random component', () => {
    const id = uid('test')
    // Format: prefix_DateNow_base36_random3
    expect(id).toMatch(/^test_\d+[a-z0-9]+[a-z0-9]+$/)
  })

  it('generates different IDs on each call', () => {
    const ids = []
    for (let i = 0; i < 10; i++) {
      ids.push(uid('test'))
    }
    const uniqueIds = new Set(ids)
    // Very high probability all 10 are unique
    expect(uniqueIds.size).toBe(10)
  })
})