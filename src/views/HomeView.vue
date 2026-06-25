<script setup>
import { ref, computed, watch } from 'vue'
import { useNotesStore } from '@/stores/notes'
import { useAuthStore } from '@/stores/auth'
import NoteCard from '@/components/NoteCard.vue'
import TagsBar from '@/components/TagsBar.vue'
import NoteDetailModal from '@/components/NoteDetailModal.vue'
import PublishModal from '@/components/PublishModal.vue'
import RepostModal from '@/components/RepostModal.vue'
import AuthModal from '@/components/AuthModal.vue'

const notesStore = useNotesStore()
const authStore = useAuthStore()

const activeTag = ref('全部')
const selectedNoteId = ref('')
const showPublish = ref(false)
const showAuth = ref(false)
const showRepost = ref(false)
const repostTargetNote = ref(null)

const filteredNotes = computed(() => notesStore.getNotesByTag(activeTag.value))

watch(() => notesStore.tags, (tags) => {
  if (!tags.includes(activeTag.value)) {
    activeTag.value = '全部'
  }
}, { immediate: true })

async function onTagSelect(tag) {
  activeTag.value = tag
  await notesStore.fetchNotes(tag)
}

function onOpenNote(id) {
  selectedNoteId.value = id
}

function onCloseDetail(tag) {
  selectedNoteId.value = ''
  if (tag) activeTag.value = tag
}

function onLike(id) {
  if (!authStore.isLoggedIn) {
    showAuth.value = true
    return
  }
  notesStore.toggleLike(id, authStore.currentUser.id)
}

function onPublishClick() {
  if (!authStore.isLoggedIn) {
    showAuth.value = true
    return
  }
  showPublish.value = true
}

async function onPublished() {
  showPublish.value = false
  await notesStore.fetchNotes(activeTag.value)
  await notesStore.fetchTags()
}

function onRepost(note) {
  if (!authStore.isLoggedIn) {
    showAuth.value = true
    return
  }
  repostTargetNote.value = note
  showRepost.value = true
}

async function onReposted() {
  showRepost.value = false
  repostTargetNote.value = null
  await notesStore.fetchNotes(activeTag.value)
  await notesStore.fetchTags()
}

function onLoginSuccess() {
  showAuth.value = false
}

function onGuest() {
  showAuth.value = false
}
</script>

<template>
  <div class="home-view">
    <TagsBar :tags="notesStore.tags" :active-tag="activeTag" @select="onTagSelect" />
    <div v-if="filteredNotes.length" class="notes-grid">
      <NoteCard
        v-for="note in filteredNotes"
        :key="note.id"
        :note="note"
        :author="note.author"
        :liked="authStore.isLoggedIn && note.likes.includes(authStore.currentUser.id)"
        :reposted="authStore.isLoggedIn && note.isReposted"
        @open="onOpenNote"
        @like="onLike"
        @repost="onRepost"
      />
    </div>
    <div v-else class="empty-state">
      <div class="empty-icon">📕</div>
      <p>还没有相关笔记，点击右下角 + 发布第一条吧~</p>
    </div>

    <button class="publish-btn" @click="onPublishClick">+</button>

    <NoteDetailModal
      v-if="selectedNoteId"
      :note-id="selectedNoteId"
      @close="onCloseDetail"
      @repost="onRepost"
    />
    <PublishModal
      v-if="showPublish"
      @close="showPublish = false"
      @published="onPublished"
    />
    <RepostModal
      v-if="showRepost"
      :note="repostTargetNote"
      @close="showRepost = false"
      @reposted="onReposted"
    />
    <AuthModal
      v-if="showAuth"
      @login="onLoginSuccess"
      @guest="onGuest"
    />
  </div>
</template>

<style scoped>
.home-view {
  position: relative;
}

.notes-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
  color: #999;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 20px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.publish-btn {
  position: fixed;
  bottom: 24px;
  right: 24px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff2442 0%, #ff6b6b 100%);
  color: white;
  border: none;
  font-size: 28px;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(255, 36, 66, 0.35);
  transition: transform 0.2s;
  z-index: 99;
  display: flex;
  align-items: center;
  justify-content: center;
}

.publish-btn:hover {
  transform: scale(1.05);
}

@media (max-width: 480px) {
  .notes-grid {
    gap: 10px;
  }

  .publish-btn {
    bottom: 16px;
    right: 16px;
  }
}
</style>
