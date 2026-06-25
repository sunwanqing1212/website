<script setup>
import { ref, computed } from 'vue'
import { useNotesStore } from '@/stores/notes'

const props = defineProps({
  note: { type: Object, required: true }
})

const emit = defineEmits(['close', 'reposted'])

const notesStore = useNotesStore()
const comment = ref('')

const targetNote = computed(() => props.note.repostOf ? (props.note.originalNote || props.note) : props.note)
const targetId = computed(() => targetNote.value?.id || props.note.id)

function authorName(user) {
  return user?.nickname || user?.username || '未知用户'
}

function truncateDesc(desc, max = 120) {
  if (!desc) return ''
  return desc.length > max ? desc.slice(0, max) + '...' : desc
}

async function onRepost() {
  if (!targetId.value) return
  const result = await notesStore.repostNote(targetId.value, comment.value)
  if (!result.success) {
    alert(result.message)
    return
  }
  comment.value = ''
  emit('reposted')
}

function onClose() {
  emit('close')
}
</script>

<template>
  <div class="modal-overlay active" @click.self="onClose">
    <div class="modal">
      <div class="modal-header">
        <div class="modal-title">转发笔记</div>
        <button class="modal-close" @click="onClose">×</button>
      </div>
      <div class="modal-body">
        <div class="repost-preview">
          <div class="repost-preview-title">{{ targetNote.title }}</div>
          <div class="repost-preview-desc">{{ truncateDesc(targetNote.desc) }}</div>
          <div class="repost-preview-author">
            原文作者：@{{ authorName(targetNote.author) }}
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">附言（可选）</label>
          <textarea
            v-model="comment"
            class="form-textarea"
            placeholder="说说你的想法...（可选）"
            maxlength="500"
            rows="4"
          ></textarea>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" @click="onClose">取消</button>
        <button type="button" class="btn btn-primary" @click="onRepost">转发</button>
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

.repost-preview {
  background: #fafafa;
  border-radius: 12px;
  padding: 14px;
  margin-bottom: 16px;
}

.repost-preview-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
  line-height: 1.5;
  word-break: break-word;
}

.repost-preview-desc {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
  margin-bottom: 8px;
  word-break: break-word;
  white-space: pre-wrap;
}

.repost-preview-author {
  font-size: 12px;
  color: #999;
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

.form-textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  font-size: 15px;
  font-family: inherit;
  outline: none;
  min-height: 100px;
  resize: vertical;
}

.form-textarea:focus {
  border-color: #ff2442;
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
