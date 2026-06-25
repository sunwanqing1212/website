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

describe('Tags API', () => {
  it('should return 全部 as first tag', async () => {
    const res = await app.request('/api/tags')
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.success).toBe(true)
    expect(data.tags[0]).toBe('全部')
  })

  it('should return tags sorted by usage', async () => {
    const token = await registerAndLogin('alice', '123456', 'Alice')

    await app.request('/api/notes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ title: 'N1', desc: '#foo #bar' })
    })

    await app.request('/api/notes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ title: 'N2', desc: '#foo #baz' })
    })

    const res = await app.request('/api/tags')
    const data = await res.json()
    expect(data.tags).toEqual(['全部', 'foo', 'bar', 'baz'])
  })
})
