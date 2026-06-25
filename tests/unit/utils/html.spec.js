import { describe, it, expect } from 'vitest'
import { escapeHtml, extractTags } from '@/utils/html'

describe('escapeHtml', () => {
  it('should escape html special characters', () => {
    expect(escapeHtml('<script>alert("x")</script>')).toBe('&lt;script&gt;alert("x")&lt;/script&gt;')
  })

  it('should return plain text unchanged', () => {
    expect(escapeHtml('hello world')).toBe('hello world')
  })
})

describe('extractTags', () => {
  it('should extract tags from text', () => {
    expect(extractTags('今天天气真好 #旅行 #美食')).toEqual(['旅行', '美食'])
  })

  it('should remove duplicate tags', () => {
    expect(extractTags('#旅行 #旅行 #美食')).toEqual(['旅行', '美食'])
  })

  it('should return empty array when no tags', () => {
    expect(extractTags('hello world')).toEqual([])
  })
})
