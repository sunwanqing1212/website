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

describe('Users API', () => {
  it('should return public user info', async () => {
    const token = await registerAndLogin('alice', '123456', 'Alice')
    const meRes = await app.request('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    })
    const me = await meRes.json()

    const res = await app.request(`/api/users/${me.id}`)
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.success).toBe(true)
    expect(data.user.username).toBe('alice')
    expect(data.user.nickname).toBe('Alice')
    expect(data.user.createdAt).toBeDefined()
    expect(data.user.password).toBeUndefined()
  })

  it('should return 404 for non-existent user', async () => {
    const res = await app.request('/api/users/non-existent-id')
    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.success).toBe(false)
  })

  it('should return user notes', async () => {
    const token = await registerAndLogin('alice', '123456', 'Alice')
    const meRes = await app.request('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    })
    const me = await meRes.json()

    await app.request('/api/notes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ title: 'My Note', desc: 'Hello #test' })
    })

    const res = await app.request(`/api/users/${me.id}/notes`)
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.success).toBe(true)
    expect(data.notes.length).toBe(1)
    expect(data.notes[0].author.username).toBe('alice')
  })

  it('should return empty notes for user without notes', async () => {
    const token = await registerAndLogin('alice', '123456', 'Alice')
    const meRes = await app.request('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    })
    const me = await meRes.json()

    const res = await app.request(`/api/users/${me.id}/notes`)
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.notes.length).toBe(0)
  })
})
