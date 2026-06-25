import { describe, it, expect } from 'vitest'
import app from '../app.js'

const registerAndLogin = async (username, password, nickname) => {
  await app.request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, nickname })
  })
  const res = await app.request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  })
  const data = await res.json()
  return data.token
}

const createNote = async (token, title, desc, image = null) => {
  const res = await app.request('/api/notes', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ title, desc, image })
  })
  return res.json()
}

describe('Notes API', () => {
  it('should create a note and extract tags', async () => {
    const token = await registerAndLogin('alice', '123456', 'Alice')
    const data = await createNote(token, '早餐', '好吃的早餐 #美食 #早餐')
    expect(data.success).toBe(true)
    expect(data.note.title).toBe('早餐')
    expect(data.note.tags).toEqual(['美食', '早餐'])
    expect(data.note.author.username).toBe('alice')
  })

  it('should reject creating note without title or desc', async () => {
    const token = await registerAndLogin('alice', '123456', 'Alice')
    const res = await app.request('/api/notes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ title: 'Only title' })
    })
    expect(res.status).toBe(400)
  })

  it('should reject creating note without auth', async () => {
    const res = await app.request('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Note', desc: 'Desc' })
    })
    expect(res.status).toBe(401)
  })

  it('should list all notes', async () => {
    const token = await registerAndLogin('alice', '123456', 'Alice')
    await createNote(token, 'Note 1', 'Desc 1 #foo')
    await createNote(token, 'Note 2', 'Desc 2 #bar')

    const res = await app.request('/api/notes')
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.notes.length).toBe(2)
  })

  it('should filter notes by tag', async () => {
    const token = await registerAndLogin('alice', '123456', 'Alice')
    await createNote(token, 'Note 1', 'Desc 1 #foo')
    await createNote(token, 'Note 2', 'Desc 2 #bar')

    const res = await app.request('/api/notes?tag=foo')
    const data = await res.json()
    expect(data.notes.length).toBe(1)
    expect(data.notes[0].title).toBe('Note 1')
  })

  it('should get single note', async () => {
    const token = await registerAndLogin('alice', '123456', 'Alice')
    const created = await createNote(token, 'Single', 'Desc')
    const id = created.note.id

    const res = await app.request(`/api/notes/${id}`)
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.note.title).toBe('Single')
  })

  it('should return 404 for non-existent note', async () => {
    const res = await app.request('/api/notes/non-existent-id')
    expect(res.status).toBe(404)
  })

  it('should update note by author', async () => {
    const token = await registerAndLogin('alice', '123456', 'Alice')
    const created = await createNote(token, 'Old', 'Old desc')
    const id = created.note.id

    const res = await app.request(`/api/notes/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ title: 'New', desc: 'New desc #updated' })
    })
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.note.title).toBe('New')
    expect(data.note.tags).toContain('updated')
  })

  it('should reject updating note by non-author', async () => {
    const aliceToken = await registerAndLogin('alice', '123456', 'Alice')
    const bobToken = await registerAndLogin('bob', '123456', 'Bob')
    const created = await createNote(aliceToken, 'Alice Note', 'Desc')
    const id = created.note.id

    const res = await app.request(`/api/notes/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bobToken}`
      },
      body: JSON.stringify({ title: 'Hacked' })
    })
    expect(res.status).toBe(403)
  })

  it('should delete note by author', async () => {
    const token = await registerAndLogin('alice', '123456', 'Alice')
    const created = await createNote(token, 'To delete', 'Desc')
    const id = created.note.id

    const res = await app.request(`/api/notes/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    })
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.success).toBe(true)

    const getRes = await app.request(`/api/notes/${id}`)
    expect(getRes.status).toBe(404)
  })

  it('should reject deleting note by non-author', async () => {
    const aliceToken = await registerAndLogin('alice', '123456', 'Alice')
    const bobToken = await registerAndLogin('bob', '123456', 'Bob')
    const created = await createNote(aliceToken, 'Alice Note', 'Desc')
    const id = created.note.id

    const res = await app.request(`/api/notes/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${bobToken}` }
    })
    expect(res.status).toBe(403)
  })

  it('should toggle like', async () => {
    const token = await registerAndLogin('alice', '123456', 'Alice')
    const created = await createNote(token, 'Like me', 'Desc')
    const id = created.note.id

    const res1 = await app.request(`/api/notes/${id}/like`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    })
    const data1 = await res1.json()
    expect(data1.liked).toBe(true)
    expect(data1.likes).toBe(1)

    const res2 = await app.request(`/api/notes/${id}/like`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    })
    const data2 = await res2.json()
    expect(data2.liked).toBe(false)
    expect(data2.likes).toBe(0)
  })

  it('should reject like without auth', async () => {
    const token = await registerAndLogin('alice', '123456', 'Alice')
    const created = await createNote(token, 'Like me', 'Desc')
    const id = created.note.id

    const res = await app.request(`/api/notes/${id}/like`, { method: 'POST' })
    expect(res.status).toBe(401)
  })

  it('should toggle favorite', async () => {
    const token = await registerAndLogin('alice', '123456', 'Alice')
    const created = await createNote(token, 'Favorite me', 'Desc')
    const id = created.note.id

    const res1 = await app.request(`/api/notes/${id}/favorite`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    })
    const data1 = await res1.json()
    expect(data1.favorited).toBe(true)
    expect(data1.favorites).toBe(1)

    const res2 = await app.request(`/api/notes/${id}/favorite`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    })
    const data2 = await res2.json()
    expect(data2.favorited).toBe(false)
    expect(data2.favorites).toBe(0)
  })

  it('should add comment', async () => {
    const token = await registerAndLogin('alice', '123456', 'Alice')
    const created = await createNote(token, 'Comment me', 'Desc')
    const id = created.note.id

    const res = await app.request(`/api/notes/${id}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ content: 'Nice note!' })
    })
    expect(res.status).toBe(201)
    const data = await res.json()
    expect(data.comment.content).toBe('Nice note!')
    expect(data.comment.author.username).toBe('alice')
  })

  it('should reject empty comment', async () => {
    const token = await registerAndLogin('alice', '123456', 'Alice')
    const created = await createNote(token, 'Comment me', 'Desc')
    const id = created.note.id

    const res = await app.request(`/api/notes/${id}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ content: '   ' })
    })
    expect(res.status).toBe(400)
  })

  it('should delete own comment', async () => {
    const token = await registerAndLogin('alice', '123456', 'Alice')
    const created = await createNote(token, 'Comment me', 'Desc')
    const id = created.note.id

    const commentRes = await app.request(`/api/notes/${id}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ content: 'To delete' })
    })
    const commentData = await commentRes.json()
    const commentId = commentData.comment.id

    const res = await app.request(`/api/notes/${id}/comments/${commentId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    })
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.success).toBe(true)
  })

  it('should reject deleting others comment', async () => {
    const aliceToken = await registerAndLogin('alice', '123456', 'Alice')
    const bobToken = await registerAndLogin('bob', '123456', 'Bob')
    const created = await createNote(aliceToken, 'Comment me', 'Desc')
    const id = created.note.id

    const commentRes = await app.request(`/api/notes/${id}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${aliceToken}`
      },
      body: JSON.stringify({ content: 'Alice comment' })
    })
    const commentData = await commentRes.json()
    const commentId = commentData.comment.id

    const res = await app.request(`/api/notes/${id}/comments/${commentId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${bobToken}` }
    })
    expect(res.status).toBe(403)
  })

  it('should repost a note and create a new note', async () => {
    const aliceToken = await registerAndLogin('alice', '123456', 'Alice')
    const bobToken = await registerAndLogin('bob', '123456', 'Bob')
    const created = await createNote(aliceToken, 'Original', 'Original desc #tag1')
    const id = created.note.id

    const res = await app.request(`/api/notes/${id}/repost`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bobToken}`
      },
      body: JSON.stringify({ comment: 'Great post! #share' })
    })
    expect(res.status).toBe(201)
    const data = await res.json()
    expect(data.success).toBe(true)
    expect(data.note.title).toBe('转发：Original')
    expect(data.note.desc).toBe('Great post! #share\n\n// 转自 @Alice\nOriginal desc #tag1')
    expect(data.note.tags).toEqual(['share'])
    expect(data.note.author.username).toBe('bob')
    expect(data.note.repostOf).toBe(id)
    expect(data.note.originalNote.id).toBe(id)
    expect(data.note.originalNote.author.username).toBe('alice')
  })

  it('should repost a note without comment', async () => {
    const aliceToken = await registerAndLogin('alice', '123456', 'Alice')
    const bobToken = await registerAndLogin('bob', '123456', 'Bob')
    const created = await createNote(aliceToken, 'Original', 'Original desc')
    const id = created.note.id

    const res = await app.request(`/api/notes/${id}/repost`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bobToken}`
      },
      body: JSON.stringify({})
    })
    expect(res.status).toBe(201)
    const data = await res.json()
    expect(data.success).toBe(true)
    expect(data.note.desc).toBe('// 转自 @Alice\nOriginal desc')
    expect(data.note.tags).toEqual([])
  })

  it('should return 404 when reposting non-existent note', async () => {
    const token = await registerAndLogin('alice', '123456', 'Alice')
    const res = await app.request('/api/notes/non-existent-id/repost', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ comment: 'test' })
    })
    expect(res.status).toBe(404)
  })

  it('should reject repost without auth', async () => {
    const token = await registerAndLogin('alice', '123456', 'Alice')
    const created = await createNote(token, 'Original', 'Original desc')
    const id = created.note.id

    const res = await app.request(`/api/notes/${id}/repost`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ comment: 'test' })
    })
    expect(res.status).toBe(401)
  })

  it('should increase original note repostCount', async () => {
    const aliceToken = await registerAndLogin('alice', '123456', 'Alice')
    const bobToken = await registerAndLogin('bob', '123456', 'Bob')
    const created = await createNote(aliceToken, 'Original', 'Original desc')
    const id = created.note.id

    await app.request(`/api/notes/${id}/repost`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bobToken}`
      },
      body: JSON.stringify({})
    })

    const res = await app.request(`/api/notes/${id}`)
    const data = await res.json()
    expect(data.note.repostCount).toBe(1)
    expect(data.note.isReposted).toBe(false)

    const authRes = await app.request(`/api/notes/${id}`, {
      headers: { Authorization: `Bearer ${bobToken}` }
    })
    const authData = await authRes.json()
    expect(authData.note.isReposted).toBe(true)
  })

  it('should dedupe reposts from same user', async () => {
    const aliceToken = await registerAndLogin('alice', '123456', 'Alice')
    const bobToken = await registerAndLogin('bob', '123456', 'Bob')
    const created = await createNote(aliceToken, 'Original', 'Original desc')
    const id = created.note.id

    await app.request(`/api/notes/${id}/repost`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bobToken}`
      },
      body: JSON.stringify({ comment: 'first' })
    })
    await app.request(`/api/notes/${id}/repost`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bobToken}`
      },
      body: JSON.stringify({ comment: 'second' })
    })

    const res = await app.request(`/api/notes/${id}`)
    const data = await res.json()
    expect(data.note.repostCount).toBe(1)
  })

  it('should return repostCount and isReposted in note list', async () => {
    const aliceToken = await registerAndLogin('alice', '123456', 'Alice')
    const bobToken = await registerAndLogin('bob', '123456', 'Bob')
    const created = await createNote(aliceToken, 'Original', 'Original desc')
    const id = created.note.id

    await app.request(`/api/notes/${id}/repost`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bobToken}`
      },
      body: JSON.stringify({})
    })

    const res = await app.request('/api/notes')
    const data = await res.json()
    const original = data.notes.find(n => n.id === id)
    expect(original.repostCount).toBe(1)
    expect(original.isReposted).toBe(false)
    expect(original.repostOf).toBeNull()

    const repost = data.notes.find(n => n.repostOf === id)
    expect(repost).toBeDefined()
    expect(repost.repostCount).toBe(0)
    expect(repost.isReposted).toBe(false)
    expect(repost.originalNote.author.username).toBe('alice')
  })

  it('should return repost fields in user notes list', async () => {
    const aliceToken = await registerAndLogin('alice', '123456', 'Alice')
    const bobToken = await registerAndLogin('bob', '123456', 'Bob')
    const created = await createNote(aliceToken, 'Original', 'Original desc')
    const id = created.note.id

    const repostRes = await app.request(`/api/notes/${id}/repost`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bobToken}`
      },
      body: JSON.stringify({})
    })
    const repostData = await repostRes.json()
    const bobId = repostData.note.author.id

    const res = await app.request(`/api/users/${bobId}/notes`)
    const data = await res.json()
    expect(data.notes[0].repostOf).toBe(id)
    expect(data.notes[0].originalNote.id).toBe(id)
  })
})
