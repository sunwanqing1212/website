import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useLocalStorage } from '@/composables/useLocalStorage'
import { generateId } from '@/utils/id'

const usersStorage = useLocalStorage('users')
const currentUserStorage = useLocalStorage('current_user')

export const DEMO_USER = {
  id: 'demo_user',
  username: 'demo',
  password: '123456',
  nickname: '生活分享家',
  createdAt: new Date().toISOString()
}

export const useAuthStore = defineStore('auth', () => {
  const users = ref(usersStorage.getItem([]))
  const currentUser = ref(currentUserStorage.getItem(null))
  const isLoggedIn = computed(() => currentUser.value !== null)

  function initDemoUser() {
    if (!users.value.length) {
      users.value = [DEMO_USER]
      usersStorage.setItem(users.value)
    }
  }

  function register(username, password, nickname) {
    if (users.value.find(u => u.username === username)) {
      return { success: false, message: '用户名已存在' }
    }
    const newUser = {
      id: generateId(),
      username,
      password,
      nickname: nickname || username,
      createdAt: new Date().toISOString()
    }
    users.value.push(newUser)
    usersStorage.setItem(users.value)
    currentUser.value = { id: newUser.id, username: newUser.username, nickname: newUser.nickname }
    currentUserStorage.setItem(currentUser.value)
    return { success: true }
  }

  function login(username, password) {
    const user = users.value.find(u => u.username === username && u.password === password)
    if (!user) {
      return { success: false, message: '用户名或密码错误' }
    }
    currentUser.value = { id: user.id, username: user.username, nickname: user.nickname }
    currentUserStorage.setItem(currentUser.value)
    return { success: true }
  }

  function logout() {
    currentUser.value = null
    currentUserStorage.removeItem()
  }

  function getUserById(userId) {
    return users.value.find(u => u.id === userId)
  }

  return { users, currentUser, isLoggedIn, initDemoUser, register, login, logout, getUserById }
})
