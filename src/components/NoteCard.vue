<script setup>
import { computed } from 'vue'

const props = defineProps({
  note: { type: Object, required: true },
  author: { type: Object, default: () => ({ nickname: '未知用户' }) },
  liked: { type: Boolean, default: false },
  reposted: { type: Boolean, default: false }
})

const emit = defineEmits(['open', 'like', 'repost'])

const isReposted = computed(() => props.reposted || props.note.isReposted)
const repostCount = computed(() => props.note.repostCount || 0)
const originalAuthorName = computed(() => {
  const author = props.note.originalNote?.author
  return author?.nickname || author?.username || '未知用户'
})

function onOpen() {
  emit('open', props.note.id)
}

function onLike(e) {
  e.stopPropagation()
  emit('like', props.note.id)
}

function onRepost(e) {
  e.stopPropagation()
  emit('repost', props.note)
}
</script>

<template>
  <div class="note-card" @click="onOpen">
    <img v-if="note.image" class="note-image" :src="note.image" :alt="note.title" loading="lazy">
    <div v-else class="note-image no-image">📷</div>
    <div class="note-body">
      <div v-if="note.repostOf" class="repost-label">转发自 @{{ originalAuthorName }}</div>
      <div class="note-title">{{ note.title }}</div>
      <div class="note-footer">
        <div class="note-author">
          <div class="avatar">{{ (author.nickname || author.username || '?').charAt(0).toUpperCase() }}</div>
          <span>{{ author.nickname || author.username || '未知用户' }}</span>
        </div>
        <div class="note-actions">
          <div class="note-reposts" :class="{ reposted: isReposted }" @click="onRepost">
            <span>🔄</span>
            <span>{{ repostCount }}</span>
          </div>
          <div class="note-likes" @click="onLike">
            <span>{{ liked ? '❤️' : '🤍' }}</span>
            <span>{{ note.likes.length }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.note-card {
  background: rgba(255, 255, 255, 0.96);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.note-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.note-image {
  width: 100%;
  aspect-ratio: 3/4;
  object-fit: cover;
  display: block;
  background: #f5f5f5;
}

.note-image.no-image {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ddd;
  font-size: 48px;
}

.note-body {
  padding: 12px;
}

.repost-label {
  font-size: 12px;
  color: #999;
  margin-bottom: 6px;
}

.note-title {
  font-size: 14px;
  line-height: 1.5;
  color: #333;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 10px;
  word-break: break-word;
}

.note-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.note-author {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #666;
}

.note-author .avatar {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: #ff2442;
  font-size: 10px;
  background: white;
  border: 1px solid #ffe0e0;
}

.note-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.note-likes,
.note-reposts {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #999;
}

.note-reposts.reposted {
  color: #ff2442;
}
</style>
