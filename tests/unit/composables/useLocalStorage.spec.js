import { describe, it, expect, beforeEach } from 'vitest'
import { useLocalStorage } from '@/composables/useLocalStorage'

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('should return default value when key does not exist', () => {
    const { getItem } = useLocalStorage('test_key')
    expect(getItem([])).toEqual([])
  })

  it('should store and retrieve value', () => {
    const { getItem, setItem } = useLocalStorage('test_key')
    setItem({ name: 'hello' })
    expect(getItem(null)).toEqual({ name: 'hello' })
  })

  it('should remove item', () => {
    const { getItem, setItem, removeItem } = useLocalStorage('test_key')
    setItem({ name: 'hello' })
    removeItem()
    expect(getItem(null)).toBeNull()
  })
})
