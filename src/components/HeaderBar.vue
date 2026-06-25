<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const props = defineProps({
  show: { type: Boolean, default: false }
})

const emit = defineEmits(['logout'])

const router = useRouter()
const auth = useAuthStore()
const menuOpen = ref(false)

function toggleMenu() {
  if (!auth.isLoggedIn) return
  menuOpen.value = !menuOpen.value
}

function onLoginClick() {
  if (!auth.isLoggedIn) {
    emit('show-login')
  }
}

function goMyNotes() {
  menuOpen.value = false
  router.push('/my-notes')
}

function logout() {
  menuOpen.value = false
  auth.logout()
  emit('logout')
}

function displayName() {
  return auth.currentUser?.nickname || auth.currentUser?.username || '登录/注册'
}

function initial() {
  return (auth.currentUser?.nickname || auth.currentUser?.username || '?').charAt(0).toUpperCase()
}
</script>

<template>
  <header class="app-header">
    <div class="logo" @click="$router.push('/')">
      <span class="logo-icon">⏳</span>
      <span class="logo-text">随手记</span>
    </div>
    <div class="user-bar" @click="auth.isLoggedIn ? toggleMenu() : onLoginClick()">
      <div class="avatar">{{ initial() }}</div>
      <span class="username">{{ displayName() }}</span>
      <div
        v-if="auth.isLoggedIn"
        v-show="menuOpen"
        class="user-menu"
        @click.stop
      >
        <div class="menu-item" @click="goMyNotes">我的笔记</div>
        <div class="menu-item" @click="logout">退出登录</div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  position: relative;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 20px;
  border-radius: 0 0 20px 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
  margin: -16px -16px 16px -16px;
  overflow: visible;
  z-index: 100;
}

.app-header::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('/bg.jpg') center/cover no-repeat;
  transform: rotate(180deg);
  z-index: -2;
  border-radius: 0 0 20px 20px;
}

.app-header::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.45) 0%, rgba(0, 0, 0, 0.25) 100%);
  z-index: -1;
  border-radius: 0 0 20px 20px;
}

.logo {
  font-size: 24px;
  font-weight: 800;
  color: white;
  display: flex;
  align-items: center;
  gap: 8px;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  cursor: pointer;
}

.logo-icon {
  font-size: 26px;
}

.user-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  color: white;
  cursor: pointer;
  position: relative;
  padding: 8px 0;
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: #ff2442;
  font-size: 15px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.username {
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 480px) {
  .username {
    max-width: 120px;
  }

  .logo-text {
    display: none;
  }
}

.user-menu {
  position: absolute;
  top: 52px;
  right: 0;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  padding: 8px 0;
  min-width: 160px;
  z-index: 200;
}

.menu-item {
  padding: 12px 18px;
  font-size: 14px;
  color: #333;
  cursor: pointer;
  transition: background 0.2s;
}

.menu-item:hover {
  background: #fff5f5;
  color: #ff2442;
}
</style>
