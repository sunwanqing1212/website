import { describe, it, expect } from 'vitest'
import app from '../app.js'

const registerUser = async (username, password, nickname) => {
  return app.request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, nickname })
  })
}

const loginUser = async (username, password) => {
  return app.request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  })
}

describe('Auth API', () => {
  it('should register a new user', async () => {
    const res = await registerUser('alice', '123456', 'Alice')
    expect(res.status).toBe(201)
    const data = await res.json()
    expect(data.success).toBe(true)
    expect(data.user.username).toBe('alice')
    expect(data.user.nickname).toBe('Alice')
    expect(data.user.password).toBeUndefined()
  })

  it('should reject duplicate username', async () => {
    await registerUser('alice', '123456')
    const res = await registerUser('alice', 'abcdef')
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.success).toBe(false)
    expect(data.message).toBe('用户名已存在')
  })

  it('should reject missing username or password', async () => {
    const res = await app.request('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'bob' })
    })
    expect(res.status).toBe(400)
  })

  it('should login with correct credentials', async () => {
    await registerUser('alice', '123456')
    const res = await loginUser('alice', '123456')
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.success).toBe(true)
    expect(data.token).toBeDefined()
    expect(data.user.username).toBe('alice')
  })

  it('should reject login with wrong password', async () => {
    await registerUser('alice', '123456')
    const res = await loginUser('alice', 'wrong')
    expect(res.status).toBe(401)
    const data = await res.json()
    expect(data.success).toBe(false)
    expect(data.message).toBe('用户名或密码错误')
  })

  it('should return current user with valid token', async () => {
    await registerUser('alice', '123456')
    const loginRes = await loginUser('alice', '123456')
    const { token } = await loginRes.json()

    const res = await app.request('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    })
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.username).toBe('alice')
  })

  it('should reject me without token', async () => {
    const res = await app.request('/api/auth/me')
    expect(res.status).toBe(401)
  })

  it('should reject me with invalid token', async () => {
    const res = await app.request('/api/auth/me', {
      headers: { Authorization: 'Bearer invalid-token' }
    })
    expect(res.status).toBe(401)
  })
})
