import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from '@/stores/auth'

describe('auth store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('should initialize with no current user', () => {
    const store = useAuthStore()
    expect(store.currentUser).toBeNull()
    expect(store.isLoggedIn).toBe(false)
  })

  it('should register a new user', () => {
    const store = useAuthStore()
    const result = store.register('testuser', '123456', '测试君')
    expect(result.success).toBe(true)
    expect(store.currentUser.username).toBe('testuser')
    expect(store.currentUser.nickname).toBe('测试君')
  })

  it('should fail to register duplicate username', () => {
    const store = useAuthStore()
    store.register('testuser', '123456', '测试君')
    const result = store.register('testuser', '111111', '另一个')
    expect(result.success).toBe(false)
    expect(result.message).toBe('用户名已存在')
  })

  it('should login with correct credentials', () => {
    const store = useAuthStore()
    store.register('testuser', '123456', '测试君')
    store.logout()
    const result = store.login('testuser', '123456')
    expect(result.success).toBe(true)
    expect(store.isLoggedIn).toBe(true)
  })

  it('should fail login with wrong password', () => {
    const store = useAuthStore()
    store.register('testuser', '123456', '测试君')
    store.logout()
    const result = store.login('testuser', 'wrong')
    expect(result.success).toBe(false)
    expect(store.isLoggedIn).toBe(false)
  })

  it('should logout', () => {
    const store = useAuthStore()
    store.register('testuser', '123456', '测试君')
    store.logout()
    expect(store.currentUser).toBeNull()
    expect(store.isLoggedIn).toBe(false)
  })
})
