import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { client } from '@/api/client'

export const useAuthStore = defineStore('auth', () => {
  const currentUser = ref(null)
  const token = ref(localStorage.getItem('suishouji_token') || null)
  const isLoggedIn = computed(() => !!token.value && !!currentUser.value)
  const users = ref({})

  function cacheUser(user) {
    if (user && user.id) {
      users.value[user.id] = user
    }
  }

  function getCachedUserById(userId) {
    return users.value[userId] || null
  }

  async function init() {
    if (!token.value) {
      return { success: false }
    }
    try {
      const user = await client.get('/api/auth/me')
      currentUser.value = user
      cacheUser(user)
      return { success: true, user }
    } catch (err) {
      token.value = null
      currentUser.value = null
      return { success: false, message: err.message }
    }
  }

  async function register(username, password, nickname) {
    try {
      await client.post('/api/auth/register', { username, password, nickname })
      return await login(username, password)
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  async function login(username, password) {
    try {
      const data = await client.post('/api/auth/login', { username, password })
      token.value = data.token
      currentUser.value = data.user
      localStorage.setItem('suishouji_token', data.token)
      cacheUser(data.user)
      return { success: true, user: data.user }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  function logout() {
    token.value = null
    currentUser.value = null
    localStorage.removeItem('suishouji_token')
  }

  async function getUserById(userId) {
    const cached = getCachedUserById(userId)
    if (cached) {
      return { success: true, user: cached }
    }
    try {
      const data = await client.get(`/api/users/${userId}`)
      cacheUser(data.user)
      return { success: true, user: data.user }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  return {
    currentUser,
    token,
    isLoggedIn,
    users,
    cacheUser,
    getCachedUserById,
    init,
    register,
    login,
    logout,
    getUserById
  }
})
