import { describe, it, expect, vi } from 'vitest'
import { formatTime } from '@/utils/time'

describe('formatTime', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('should return "刚刚" for just now', () => {
    const now = new Date('2026-06-25T12:00:00')
    vi.setSystemTime(now)
    expect(formatTime(now.toISOString())).toBe('刚刚')
  })

  it('should return minutes ago', () => {
    const now = new Date('2026-06-25T12:00:00')
    vi.setSystemTime(now)
    const past = new Date(now.getTime() - 5 * 60 * 1000)
    expect(formatTime(past.toISOString())).toBe('5分钟前')
  })

  it('should return hours ago', () => {
    const now = new Date('2026-06-25T12:00:00')
    vi.setSystemTime(now)
    const past = new Date(now.getTime() - 3 * 60 * 60 * 1000)
    expect(formatTime(past.toISOString())).toBe('3小时前')
  })

  it('should return days ago', () => {
    const now = new Date('2026-06-25T12:00:00')
    vi.setSystemTime(now)
    const past = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000)
    expect(formatTime(past.toISOString())).toBe('2天前')
  })
})
