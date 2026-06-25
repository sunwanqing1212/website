<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const emit = defineEmits(['login', 'register', 'guest'])

const isRegister = ref(false)
const username = ref('')
const password = ref('')
const nickname = ref('')
const error = ref('')

const title = computed(() => isRegister.value ? '注册' : '登录')
const submitText = computed(() => isRegister.value ? '注册' : '登录')
const guestText = computed(() => isRegister.value ? '返回登录' : '游客浏览')
const tipText = computed(() => isRegister.value ? '已有账号？' : '还没有账号？')
const tipAction = computed(() => isRegister.value ? '立即登录' : '立即注册')

function toggleMode() {
  isRegister.value = !isRegister.value
  error.value = ''
}

async function onSubmit() {
  error.value = ''
  if (!username.value.trim() || !password.value) {
    error.value = '请填写用户名和密码'
    return
  }

  if (isRegister.value) {
    const result = await auth.register(username.value.trim(), password.value, nickname.value.trim())
    if (result.success) {
      emit('login')
    } else {
      error.value = result.message
    }
  } else {
    const result = await auth.login(username.value.trim(), password.value)
    if (result.success) {
      emit('login')
    } else {
      error.value = result.message
    }
  }
}

function onGuest() {
  if (isRegister.value) {
    isRegister.value = false
  } else {
    auth.logout()
    emit('guest')
  }
}

function onClose() {
  emit('guest')
}
</script>

<template>
  <div class="modal-overlay active" @click.self="onClose">
    <div class="modal">
      <div class="modal-header">
        <div class="modal-title">{{ title }}</div>
        <button class="modal-close" @click="onClose">×</button>
      </div>
      <div class="modal-body">
        <form @submit.prevent="onSubmit">
          <div class="form-group">
            <label class="form-label">用户名</label>
            <input v-model="username" type="text" class="form-input" placeholder="请输入用户名" required>
          </div>
          <div class="form-group">
            <label class="form-label">密码</label>
            <input v-model="password" type="password" class="form-input" placeholder="请输入密码" required>
          </div>
          <div v-show="isRegister" class="form-group">
            <label class="form-label">昵称</label>
            <input v-model="nickname" type="text" class="form-input" placeholder="取个好听的昵称">
          </div>
          <div class="error-msg">{{ error }}</div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="onGuest">{{ guestText }}</button>
            <button type="submit" class="btn btn-primary">{{ submitText }}</button>
          </div>
        </form>
        <div class="form-tip">
          {{ tipText }}<span @click="toggleMode">{{ tipAction }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 16px;
}

.modal {
  background: white;
  border-radius: 20px;
  width: 100%;
  max-width: 420px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-title {
  font-size: 18px;
  font-weight: 700;
}

.modal-close {
  background: none;
  border: none;
  font-size: 24px;
  color: #999;
  cursor: pointer;
  line-height: 1;
}

.modal-body {
  padding: 20px;
}

.form-group {
  margin-bottom: 16px;
}

.form-label {
  display: block;
  margin-bottom: 6px;
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.form-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  font-size: 15px;
  font-family: inherit;
  outline: none;
}

.form-input:focus {
  border-color: #ff2442;
}

.error-msg {
  color: #ff2442;
  font-size: 13px;
  margin-top: 4px;
  min-height: 18px;
}

.modal-footer {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.modal-footer .btn {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  font-family: inherit;
}

.btn-primary {
  background: #ff2442;
  color: white;
}

.btn-secondary {
  background: #f5f5f5;
  color: #666;
}

.form-tip {
  text-align: center;
  font-size: 13px;
  color: #999;
  margin-top: 14px;
}

.form-tip span {
  color: #ff2442;
  cursor: pointer;
  font-weight: 500;
}
</style>
