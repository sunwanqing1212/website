import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useNotesStore } from '@/stores/notes'
import { useAuthStore } from '@/stores/auth'
import { client } from '@/api/client'

vi.mock('@/api/client', () => ({
  client: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    del: vi.fn()
  }
}))

function mockUser() {
  return { id: 'user1', username: 'demo', nickname: '生活分享家' }
}

async function setupUser() {
  const auth = useAuthStore()
  const user = mockUser()
  client.post
    .mockResolvedValueOnce({ user })
    .mockResolvedValueOnce({ token: 'token123', user })
  await auth.register('demo', '123456', '生活分享家')
  return auth.currentUser
}

function mockNote(overrides = {}) {
  return {
    id: 'note1',
    authorId: 'user1',
    title: '标题',
    desc: '正文 #话题',
    image: null,
    tags: ['话题'],
    createdAt: new Date().toISOString(),
    likes: [],
    favorites: [],
    comments: [],
    author: { id: 'user1', username: 'demo', nickname: '生活分享家' },
    ...overrides
  }
}

describe('notes store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
    vi.resetAllMocks()
  })

  it('should initialize with empty notes', () => {
    const store = useNotesStore()
    expect(store.notes).toEqual([])
  })

  it('should fetch notes', async () => {
    const store = useNotesStore()
    const note = mockNote()
    client.get.mockResolvedValue({ success: true, notes: [note] })
    const result = await store.fetchNotes()
    expect(result.success).toBe(true)
    expect(store.notes.length).toBe(1)
    expect(client.get).toHaveBeenCalledWith('/api/notes')
  })

  it('should fetch notes by tag', async () => {
    const store = useNotesStore()
    const note = mockNote({ tags: ['美食'] })
    client.get.mockResolvedValue({ success: true, notes: [note] })
    const result = await store.fetchNotes('美食')
    expect(result.success).toBe(true)
    expect(client.get).toHaveBeenCalledWith('/api/notes?tag=%E7%BE%8E%E9%A3%9F')
  })

  it('should publish a note', async () => {
    const store = useNotesStore()
    const user = await setupUser()
    const note = mockNote({ title: '标题', desc: '正文 #话题' })
    client.post.mockResolvedValue({ success: true, note })
    const result = await store.publishNote('标题', '正文 #话题', null, user.id)
    expect(result.success).toBe(true)
    expect(store.notes.length).toBe(1)
    expect(store.notes[0].title).toBe('标题')
    expect(store.notes[0].tags).toContain('话题')
    expect(client.post).toHaveBeenCalledWith('/api/notes', {
      title: '标题',
      desc: '正文 #话题',
      image: null
    })
  })

  it('should require title to publish', async () => {
    const store = useNotesStore()
    const user = await setupUser()
    const result = await store.publishNote('', '正文', null, user.id)
    expect(result.success).toBe(false)
    expect(store.notes.length).toBe(0)
  })

  it('should require authorId to publish', async () => {
    const store = useNotesStore()
    const result = await store.publishNote('标题', '正文', null, '')
    expect(result.success).toBe(false)
  })

  it('should delete own note', async () => {
    const store = useNotesStore()
    const user = await setupUser()
    const note = mockNote()
    store.notes = [note]
    client.del.mockResolvedValue({ success: true })
    const result = await store.deleteNote(note.id, user.id)
    expect(result.success).toBe(true)
    expect(store.notes.length).toBe(0)
    expect(client.del).toHaveBeenCalledWith('/api/notes/note1')
  })

  it('should fail delete when backend rejects', async () => {
    const store = useNotesStore()
    const user = await setupUser()
    const note = mockNote()
    store.notes = [note]
    client.del.mockRejectedValue(new Error('无权删除'))
    const result = await store.deleteNote(note.id, 'other-user-id')
    expect(result.success).toBe(false)
    expect(result.message).toBe('无权删除')
    expect(store.notes.length).toBe(1)
  })

  it('should toggle like', async () => {
    const store = useNotesStore()
    const user = await setupUser()
    const note = mockNote()
    store.notes = [note]
    client.post.mockResolvedValue({ liked: true, likes: 1 })
    await store.toggleLike(note.id, user.id)
    expect(store.notes[0].likes).toContain(user.id)
    client.post.mockResolvedValue({ liked: false, likes: 0 })
    await store.toggleLike(note.id, user.id)
    expect(store.notes[0].likes).not.toContain(user.id)
  })

  it('should toggle favorite', async () => {
    const store = useNotesStore()
    const user = await setupUser()
    const note = mockNote()
    store.notes = [note]
    client.post.mockResolvedValue({ favorited: true, favorites: 1 })
    await store.toggleFavorite(note.id, user.id)
    expect(store.notes[0].favorites).toContain(user.id)
    client.post.mockResolvedValue({ favorited: false, favorites: 0 })
    await store.toggleFavorite(note.id, user.id)
    expect(store.notes[0].favorites).not.toContain(user.id)
  })

  it('should add comment', async () => {
    const store = useNotesStore()
    const user = await setupUser()
    const note = mockNote()
    store.notes = [note]
    const comment = {
      id: 'c1',
      authorId: user.id,
      content: '评论内容',
      createdAt: new Date().toISOString()
    }
    client.post.mockResolvedValue({ success: true, comment })
    const result = await store.addComment(note.id, user.id, '评论内容')
    expect(result.success).toBe(true)
    expect(store.notes[0].comments.length).toBe(1)
    expect(store.notes[0].comments[0].content).toBe('评论内容')
  })

  it('should delete own comment', async () => {
    const store = useNotesStore()
    const user = await setupUser()
    const note = mockNote()
    const comment = {
      id: 'c1',
      authorId: user.id,
      content: '评论内容',
      createdAt: new Date().toISOString()
    }
    note.comments = [comment]
    store.notes = [note]
    client.del.mockResolvedValue({ success: true })
    const result = await store.deleteComment(note.id, comment.id, user.id)
    expect(result.success).toBe(true)
    expect(store.notes[0].comments.length).toBe(0)
  })

  it('should filter notes by tag', () => {
    const store = useNotesStore()
    store.notes = [
      mockNote({ id: 'n1', title: '笔记1', desc: '#美食', tags: ['美食'] }),
      mockNote({ id: 'n2', title: '笔记2', desc: '#旅行', tags: ['旅行'] })
    ]
    const filtered = store.getNotesByTag('美食')
    expect(filtered.length).toBe(1)
    expect(filtered[0].title).toBe('笔记1')
  })

  it('should get user notes', async () => {
    const store = useNotesStore()
    const user = await setupUser()
    const note = mockNote({ title: '我的笔记' })
    client.get.mockResolvedValue({ success: true, notes: [note] })
    const result = await store.getUserNotes(user.id)
    expect(result.success).toBe(true)
    expect(store.userNotes.length).toBe(1)
    expect(store.userNotes[0].title).toBe('我的笔记')
    expect(client.get).toHaveBeenCalledWith('/api/users/user1/notes')
  })

  it('should repost a note', async () => {
    const store = useNotesStore()
    const user = await setupUser()
    const originalNote = mockNote({ id: 'note1', repostCount: 0, isReposted: false })
    store.notes = [originalNote]
    const repost = mockNote({
      id: 'note2',
      authorId: user.id,
      repostOf: 'note1',
      originalNote: { ...originalNote, repostCount: 1, isReposted: true },
      author: { id: user.id, nickname: '生活分享家' }
    })
    client.post.mockResolvedValue({ success: true, note: repost })
    client.get.mockResolvedValue({ tags: ['全部', '话题'] })
    const result = await store.repostNote('note1', '附言')
    expect(result.success).toBe(true)
    expect(client.post).toHaveBeenCalledWith('/api/notes/note1/repost', { comment: '附言' })
    expect(store.notes[0].id).toBe('note2')
    expect(store.notes[0].repostOf).toBe('note1')
    const updatedOriginal = store.notes.find(n => n.id === 'note1')
    expect(updatedOriginal.repostCount).toBe(1)
    expect(updatedOriginal.isReposted).toBe(true)
    expect(client.get).toHaveBeenCalledWith('/api/tags')
  })
})
