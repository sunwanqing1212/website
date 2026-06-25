import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useNotesStore } from '@/stores/notes'
import { useAuthStore } from '@/stores/auth'

describe('notes store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-25T12:00:00'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  function setupUser() {
    const auth = useAuthStore()
    auth.register('demo', '123456', '生活分享家')
    return auth.currentUser
  }

  it('should initialize with empty notes', () => {
    const store = useNotesStore()
    expect(store.notes).toEqual([])
  })

  it('should publish a note', () => {
    const store = useNotesStore()
    const user = setupUser()
    store.publishNote('标题', '正文 #话题', null, user.id)
    expect(store.notes.length).toBe(1)
    expect(store.notes[0].title).toBe('标题')
    expect(store.notes[0].tags).toContain('话题')
  })

  it('should require title to publish', () => {
    const store = useNotesStore()
    const user = setupUser()
    const result = store.publishNote('', '正文', null, user.id)
    expect(result.success).toBe(false)
    expect(store.notes.length).toBe(0)
  })

  it('should require authorId to publish', () => {
    const store = useNotesStore()
    const result = store.publishNote('标题', '正文', null, '')
    expect(result.success).toBe(false)
  })

  it('should delete own note', () => {
    const store = useNotesStore()
    const user = setupUser()
    store.publishNote('标题', '正文', null, user.id)
    const noteId = store.notes[0].id
    const result = store.deleteNote(noteId, user.id)
    expect(result.success).toBe(true)
    expect(store.notes.length).toBe(0)
  })

  it('should not delete others note', () => {
    const store = useNotesStore()
    const user = setupUser()
    store.publishNote('标题', '正文', null, user.id)
    const noteId = store.notes[0].id
    const result = store.deleteNote(noteId, 'other-user-id')
    expect(result.success).toBe(false)
    expect(store.notes.length).toBe(1)
  })

  it('should toggle like', () => {
    const store = useNotesStore()
    const user = setupUser()
    store.publishNote('标题', '正文', null, user.id)
    const noteId = store.notes[0].id
    store.toggleLike(noteId, user.id)
    expect(store.notes[0].likes).toContain(user.id)
    store.toggleLike(noteId, user.id)
    expect(store.notes[0].likes).not.toContain(user.id)
  })

  it('should toggle favorite', () => {
    const store = useNotesStore()
    const user = setupUser()
    store.publishNote('标题', '正文', null, user.id)
    const noteId = store.notes[0].id
    store.toggleFavorite(noteId, user.id)
    expect(store.notes[0].favorites).toContain(user.id)
    store.toggleFavorite(noteId, user.id)
    expect(store.notes[0].favorites).not.toContain(user.id)
  })

  it('should add comment', () => {
    const store = useNotesStore()
    const user = setupUser()
    store.publishNote('标题', '正文', null, user.id)
    const noteId = store.notes[0].id
    const result = store.addComment(noteId, user.id, '评论内容')
    expect(result.success).toBe(true)
    expect(store.notes[0].comments.length).toBe(1)
    expect(store.notes[0].comments[0].content).toBe('评论内容')
  })

  it('should delete own comment', () => {
    const store = useNotesStore()
    const user = setupUser()
    store.publishNote('标题', '正文', null, user.id)
    const noteId = store.notes[0].id
    store.addComment(noteId, user.id, '评论内容')
    const commentId = store.notes[0].comments[0].id
    const result = store.deleteComment(noteId, commentId, user.id)
    expect(result.success).toBe(true)
    expect(store.notes[0].comments.length).toBe(0)
  })

  it('should filter notes by tag', () => {
    const store = useNotesStore()
    const user = setupUser()
    store.publishNote('笔记1', '#美食', null, user.id)
    store.publishNote('笔记2', '#旅行', null, user.id)
    const filtered = store.getNotesByTag('美食')
    expect(filtered.length).toBe(1)
    expect(filtered[0].title).toBe('笔记1')
  })

  it('should get user notes', () => {
    const store = useNotesStore()
    const user = setupUser()
    store.publishNote('我的笔记', '正文', null, user.id)
    const userNotes = store.getUserNotes(user.id)
    expect(userNotes.length).toBe(1)
    expect(userNotes[0].title).toBe('我的笔记')
  })
})
