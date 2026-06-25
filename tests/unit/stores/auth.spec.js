import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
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
  return { id: 'user1', username: 'testuser', nickname: '测试君' }
}

describe('auth store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
    vi.resetAllMocks()
  })

  it('should initialize with no current user', () => {
    const store = useAuthStore()
    expect(store.currentUser).toBeNull()
    expect(store.isLoggedIn).toBe(false)
  })

  it('should restore login from token on init', async () => {
    localStorage.setItem('suishouji_token', 'token123')
    const user = mockUser()
    client.get.mockResolvedValue(user)
    const store = useAuthStore()
    const result = await store.init()
    expect(result.success).toBe(true)
    expect(store.currentUser.username).toBe('testuser')
    expect(client.get).toHaveBeenCalledWith('/api/auth/me')
  })

  it('should register a new user and login automatically', async () => {
    const user = mockUser()
    client.post
      .mockResolvedValueOnce({ user })
      .mockResolvedValueOnce({ token: 'token123', user })
    const store = useAuthStore()
    const result = await store.register('testuser', '123456', '测试君')
    expect(result.success).toBe(true)
    expect(store.currentUser.username).toBe('testuser')
    expect(store.token).toBe('token123')
    expect(client.post).toHaveBeenNthCalledWith(1, '/api/auth/register', {
      username: 'testuser',
      password: '123456',
      nickname: '测试君'
    })
    expect(client.post).toHaveBeenNthCalledWith(2, '/api/auth/login', {
      username: 'testuser',
      password: '123456'
    })
  })

  it('should fail to register duplicate username', async () => {
    client.post.mockRejectedValue(new Error('用户名已存在'))
    const store = useAuthStore()
    const result = await store.register('testuser', '123456', '测试君')
    expect(result.success).toBe(false)
    expect(result.message).toBe('用户名已存在')
  })

  it('should login with correct credentials', async () => {
    const user = mockUser()
    client.post.mockResolvedValue({ token: 'token123', user })
    const store = useAuthStore()
    const result = await store.login('testuser', '123456')
    expect(result.success).toBe(true)
    expect(store.isLoggedIn).toBe(true)
    expect(client.post).toHaveBeenCalledWith('/api/auth/login', {
      username: 'testuser',
      password: '123456'
    })
  })

  it('should fail login with wrong password', async () => {
    client.post.mockRejectedValue(new Error('用户名或密码错误'))
    const store = useAuthStore()
    const result = await store.login('testuser', 'wrong')
    expect(result.success).toBe(false)
    expect(store.isLoggedIn).toBe(false)
  })

  it('should logout', async () => {
    const user = mockUser()
    client.post.mockResolvedValue({ token: 'token123', user })
    const store = useAuthStore()
    await store.login('testuser', '123456')
    store.logout()
    expect(store.currentUser).toBeNull()
    expect(store.isLoggedIn).toBe(false)
    expect(localStorage.getItem('suishouji_token')).toBeNull()
  })

  it('should get user by id', async () => {
    const user = { id: 'u2', username: 'other', nickname: '其他' }
    client.get.mockResolvedValue({ success: true, user })
    const store = useAuthStore()
    const result = await store.getUserById('u2')
    expect(result.success).toBe(true)
    expect(result.user.nickname).toBe('其他')
    expect(client.get).toHaveBeenCalledWith('/api/users/u2')
  })
})
