<script setup>
import { ref, computed } from 'vue'
import { useNotesStore } from '@/stores/notes'
import { useAuthStore } from '@/stores/auth'

const emit = defineEmits(['close', 'published'])

const notesStore = useNotesStore()
const authStore = useAuthStore()

const title = ref('')
const desc = ref('')
const image = ref(null)
const previewUrl = ref('')
const titleCount = computed(() => `${title.value.length}/60`)
const descCount = computed(() => `${desc.value.length}/1000`)

function onImageChange(e) {
  const file = e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = event => {
    image.value = event.target.result
    previewUrl.value = event.target.result
  }
  reader.readAsDataURL(file)
  e.target.value = ''
}

function removeImage() {
  image.value = null
  previewUrl.value = ''
}

async function onPublish() {
  const result = await notesStore.publishNote(title.value, desc.value, image.value, authStore.currentUser?.id)
  if (!result.success) {
    alert(result.message)
    return
  }
  title.value = ''
  desc.value = ''
  image.value = null
  previewUrl.value = ''
  await notesStore.fetchNotes()
  await notesStore.fetchTags()
  emit('published')
}

function onClose() {
  emit('close')
}
</script>

<template>
  <div class="modal-overlay active" @click.self="onClose">
    <div class="modal">
      <div class="modal-header">
        <div class="modal-title">发布笔记</div>
        <button class="modal-close" @click="onClose">×</button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label class="form-label">封面图片（可选）</label>
          <div class="image-upload-area" :class="{ 'has-image': previewUrl }">
            <input type="file" accept="image/*" @change="onImageChange">
            <div v-if="!previewUrl" class="upload-placeholder">
              <div class="upload-icon">📷</div>
              <div class="upload-text">点击上传图片</div>
            </div>
            <img v-else class="upload-preview" :src="previewUrl" alt="预览">
          </div>
          <button v-if="previewUrl" type="button" class="remove-image" @click="removeImage">移除图片</button>
        </div>
        <div class="form-group">
          <label class="form-label">标题</label>
          <input v-model="title" type="text" class="form-input" placeholder="填写标题会有更多赞哦~" maxlength="60">
          <div class="char-count" :class="{ warning: title.length >= 50 }">{{ titleCount }}</div>
        </div>
        <div class="form-group">
          <label class="form-label">正文</label>
          <textarea
            v-model="desc"
            class="form-textarea"
            placeholder="分享你的想法，输入 #话题名 添加话题..."
            maxlength="1000"
          ></textarea>
          <div class="char-count" :class="{ warning: desc.length >= 900 }">{{ descCount }}</div>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" @click="onClose">取消</button>
        <button type="button" class="btn btn-primary" @click="onPublish">发布</button>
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
  overflow-y: auto;
}

.modal {
  background: white;
  border-radius: 20px;
  width: 100%;
  max-width: 480px;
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

.form-input,
.form-textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  font-size: 15px;
  font-family: inherit;
  outline: none;
}

.form-input:focus,
.form-textarea:focus {
  border-color: #ff2442;
}

.form-textarea {
  min-height: 100px;
  resize: vertical;
}

.image-upload-area {
  width: 100%;
  height: 180px;
  border: 2px dashed #e0e0e0;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
  overflow: hidden;
  background: #fafafa;
}

.image-upload-area:hover {
  border-color: #ff2442;
  color: #ff2442;
}

.image-upload-area.has-image {
  border: none;
  padding: 0;
}

.image-upload-area input {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.upload-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.upload-icon {
  font-size: 40px;
  margin-bottom: 8px;
}

.upload-text {
  font-size: 14px;
}

.remove-image {
  margin-top: 8px;
  background: transparent;
  border: none;
  color: #ff2442;
  cursor: pointer;
  font-size: 13px;
}

.char-count {
  text-align: right;
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.char-count.warning {
  color: #ff2442;
}

.modal-footer {
  display: flex;
  gap: 12px;
  padding: 16px 20px 20px;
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
</style>
