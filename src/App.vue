<script setup>
import { RouterView } from 'vue-router'
import HeaderBar from '@/components/HeaderBar.vue'
import AuthModal from '@/components/AuthModal.vue'
import { ref, onMounted } from 'vue'
import { useNotesStore } from '@/stores/notes'
import { useAuthStore } from '@/stores/auth'

const showLogin = ref(false)
const notesStore = useNotesStore()
const authStore = useAuthStore()

onMounted(async () => {
  await authStore.init()
  await notesStore.fetchNotes()
  await notesStore.fetchTags()
})

function onShowLogin() {
  showLogin.value = true
}

function onLogin() {
  showLogin.value = false
}

function onGuest() {
  showLogin.value = false
}

function onLogout() {
  showLogin.value = false
}
</script>

<template>
  <div class="app">
    <div class="container">
      <HeaderBar @show-login="onShowLogin" @logout="onLogout" />
      <RouterView />
      <AuthModal
        v-if="showLogin"
        @login="onLogin"
        @guest="onGuest"
      />
    </div>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  background: linear-gradient(rgba(255, 245, 240, 0.88), rgba(255, 245, 240, 0.92)),
              url('/bg.jpg') center/cover fixed no-repeat;
  min-height: 100vh;
  color: #333;
}

.app {
  min-height: 100vh;
}

.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 16px;
}

@media (max-width: 480px) {
  .container {
    padding: 12px;
  }
}
</style>
