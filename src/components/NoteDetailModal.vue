<script setup>
import { ref, computed, onMounted } from 'vue'
import { useNotesStore } from '@/stores/notes'
import { useAuthStore } from '@/stores/auth'

const props = defineProps({
  noteId: { type: String, required: true }
})

const emit = defineEmits(['close', 'repost'])

const notesStore = useNotesStore()
const authStore = useAuthStore()

const note = computed(() => notesStore.getNoteById(props.noteId))
const author = computed(() => note.value?.author || null)
const isAuthor = computed(() => authStore.currentUser && note.value && authStore.currentUser.id === note.value.authorId)
const liked = computed(() => authStore.currentUser && note.value && note.value.likes.includes(authStore.currentUser.id))
const favorited = computed(() => authStore.currentUser && note.value && note.value.favorites.includes(authStore.currentUser.id))
const reposted = computed(() => authStore.currentUser && note.value && note.value.isReposted)

const commentText = ref('')

onMounted(async () => {
  await notesStore.fetchNoteById(props.noteId)
})

function onClose() {
  emit('close')
}

async function onLike() {
  if (!authStore.isLoggedIn) return
  await notesStore.toggleLike(props.noteId, authStore.currentUser.id)
}

async function onFavorite() {
  if (!authStore.isLoggedIn) return
  await notesStore.toggleFavorite(props.noteId, authStore.currentUser.id)
}

function onRepost() {
  emit('repost', note.value)
}

async function onDeleteNote() {
  if (!isAuthor.value) return
  if (confirm('确定要删除这条笔记吗？')) {
    await notesStore.deleteNote(props.noteId, authStore.currentUser.id)
    emit('close')
  }
}

async function onAddComment() {
  if (!authStore.isLoggedIn) return
  await notesStore.addComment(props.noteId, authStore.currentUser.id, commentText.value)
  commentText.value = ''
}

async function onDeleteComment(commentId) {
  if (!authStore.isLoggedIn) return
  await notesStore.deleteComment(props.noteId, commentId, authStore.currentUser.id)
}

function commentAuthor(comment) {
  return comment.author || authStore.getCachedUserById(comment.authorId)
}

function authorName(user) {
  return user?.nickname || user?.username || '未知用户'
}

function authorInitial(user) {
  return (user?.nickname || user?.username || '?').charAt(0).toUpperCase()
}

function formatDate(dateStr) {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now - date
  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour
  if (diff < minute) return '刚刚'
  if (diff < hour) return Math.floor(diff / minute) + '分钟前'
  if (diff < day) return Math.floor(diff / hour) + '小时前'
  if (diff < 7 * day) return Math.floor(diff / day) + '天前'
  return date.toLocaleString('zh-CN', { year: '2-digit', month: '2-digit', day: '2-digit' })
}

function selectTag(tag) {
  emit('close', tag)
}
</script>

<template>
  <div class="modal-overlay active" @click.self="onClose">
    <div class="modal detail-modal">
      <div class="modal-header">
        <div class="modal-title">笔记详情</div>
        <button class="modal-close" @click="onClose">×</button>
      </div>
      <div v-if="note">
        <img v-if="note.image" class="detail-image" :src="note.image" :alt="note.title">
        <div v-else class="detail-image no-image">📷</div>
        <div class="detail-content">
          <div v-if="note.repostOf" class="detail-repost-label">
            转发自 @{{ authorName(note.originalNote?.author) }}
          </div>
          <div class="detail-title">{{ note.title }}</div>
          <div class="detail-desc">{{ note.desc }}</div>
          <div v-if="note.tags.length" class="detail-tags">
            <span
              v-for="tag in note.tags"
              :key="tag"
              class="detail-tag"
              @click="selectTag(tag)"
            >
              #{{ tag }}
            </span>
          </div>
          <div class="detail-meta">
            <div class="detail-author">
              <div class="avatar">{{ authorInitial(author) }}</div>
              <div>
                <div>{{ authorName(author) }}</div>
                <div class="detail-time">{{ formatDate(note.createdAt) }}</div>
              </div>
            </div>
            <button v-if="isAuthor" class="btn btn-danger" @click="onDeleteNote">删除笔记</button>
          </div>
          <div class="detail-actions">
            <button class="detail-action-btn" :class="{ liked }" @click="onLike">
              <span>{{ liked ? '❤️' : '🤍' }}</span>
              <span>{{ note.likes.length }} 赞</span>
            </button>
            <button class="detail-action-btn" :class="{ favorited }" @click="onFavorite">
              <span>{{ favorited ? '⭐' : '☆' }}</span>
              <span>{{ favorited ? '已收藏' : '收藏' }}</span>
            </button>
            <button class="detail-action-btn" :class="{ reposted }" @click="onRepost">
              <span>🔄</span>
              <span>{{ note.repostCount || 0 }} 转发</span>
            </button>
          </div>
          <div class="comments-title">评论 ({{ note.comments.length }})</div>
          <div v-if="!note.comments.length" class="empty-comment">还没有评论，快来抢沙发~</div>
          <div
            v-for="comment in note.comments"
            :key="comment.id"
            class="comment"
          >
            <div class="comment-header">
              <span class="comment-author">{{ authorName(commentAuthor(comment)) }}</span>
              <span class="comment-time">{{ formatDate(comment.createdAt) }}</span>
            </div>
            <div class="comment-content">{{ comment.content }}</div>
            <button
              v-if="authStore.currentUser && authStore.currentUser.id === comment.authorId"
              class="btn btn-danger"
              @click="onDeleteComment(comment.id)"
            >
              删除
            </button>
          </div>
          <div class="comment-input-wrap">
            <input
              v-model="commentText"
              type="text"
              class="comment-input"
              :placeholder="authStore.isLoggedIn ? '写下你的评论...' : '登录后评论'"
              :disabled="!authStore.isLoggedIn"
              @keyup.enter="onAddComment"
            >
            <button
              class="btn btn-primary"
              :disabled="!authStore.isLoggedIn"
              @click="onAddComment"
            >
              发送
            </button>
          </div>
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

.detail-modal {
  max-width: 560px;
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

.detail-image {
  width: 100%;
  max-height: 60vh;
  object-fit: contain;
  background: #f5f5f5;
}

.detail-image.no-image {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ddd;
  font-size: 60px;
}

.detail-content {
  padding: 20px;
}

.detail-title {
  font-size: 18px;
  font-weight: 700;
  line-height: 1.6;
  margin-bottom: 12px;
  word-break: break-word;
}

.detail-repost-label {
  font-size: 13px;
  color: #999;
  margin-bottom: 8px;
}

.detail-desc {
  font-size: 15px;
  line-height: 1.7;
  color: #555;
  margin-bottom: 16px;
  word-break: break-word;
  white-space: pre-wrap;
}

.detail-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.detail-tag {
  color: #ff2442;
  font-size: 14px;
  cursor: pointer;
}

.detail-tag:hover {
  text-decoration: underline;
}

.detail-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 0;
  border-top: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 16px;
}

.detail-author {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  color: #666;
}

.detail-time {
  font-size: 12px;
  color: #999;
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
  background: white;
  border: 1px solid #ffe0e0;
}

.detail-actions {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.detail-action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 20px;
  border: 1px solid #f0f0f0;
  background: white;
  cursor: pointer;
  font-size: 14px;
  color: #666;
  transition: all 0.2s;
  font-family: inherit;
}

.detail-action-btn:hover {
  background: #fafafa;
}

.detail-action-btn.liked {
  background: #fff5f5;
  border-color: #ff2442;
  color: #ff2442;
}

.detail-action-btn.favorited {
  background: #fff8e1;
  border-color: #ffa000;
  color: #ffa000;
}

.detail-action-btn.reposted {
  background: #f0f9ff;
  border-color: #0ea5e9;
  color: #0ea5e9;
}

.comments-title {
  font-size: 15px;
  font-weight: 700;
  margin-bottom: 12px;
  color: #333;
}

.empty-comment {
  color: #999;
  font-size: 14px;
  padding: 10px 0;
}

.comment {
  padding: 10px 0;
  border-bottom: 1px solid #f5f5f5;
  font-size: 14px;
  line-height: 1.5;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.comment-author {
  font-weight: 600;
  color: #333;
  font-size: 13px;
}

.comment-time {
  font-size: 11px;
  color: #bbb;
}

.comment-content {
  color: #555;
  word-break: break-word;
}

.comment-input-wrap {
  display: flex;
  gap: 8px;
  margin-top: 14px;
}

.comment-input {
  flex: 1;
  padding: 10px 14px;
  border: 1px solid #e8e8e8;
  border-radius: 20px;
  font-size: 14px;
  outline: none;
  font-family: inherit;
}

.comment-input:focus {
  border-color: #ff2442;
}

.btn {
  padding: 8px 16px;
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

.btn-primary:disabled {
  background: #ffb3c1;
  cursor: not-allowed;
}

.btn-danger {
  background: transparent;
  color: #999;
  padding: 4px 8px;
  font-size: 12px;
}

.btn-danger:hover {
  color: #ff2442;
}
</style>
