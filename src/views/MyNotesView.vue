<script setup>
import { computed, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotesStore } from '@/stores/notes'
import { useAuthStore } from '@/stores/auth'
import NoteCard from '@/components/NoteCard.vue'
import NoteDetailModal from '@/components/NoteDetailModal.vue'
import RepostModal from '@/components/RepostModal.vue'
import AuthModal from '@/components/AuthModal.vue'

const router = useRouter()
const notesStore = useNotesStore()
const authStore = useAuthStore()

const selectedNoteId = ref('')
const showAuth = ref(false)
const showRepost = ref(false)
const repostTargetNote = ref(null)

const myNotes = computed(() => notesStore.userNotes)

onMounted(async () => {
  if (authStore.currentUser) {
    await notesStore.getUserNotes(authStore.currentUser.id)
  }
})

function goBack() {
  router.push('/')
}

function onOpenNote(id) {
  selectedNoteId.value = id
}

function onCloseDetail() {
  selectedNoteId.value = ''
}

async function onLike(id) {
  if (!authStore.isLoggedIn) return
  await notesStore.toggleLike(id, authStore.currentUser.id)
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
  if (authStore.currentUser) {
    await notesStore.getUserNotes(authStore.currentUser.id)
  }
}

function onLoginSuccess() {
  showAuth.value = false
  if (authStore.currentUser) {
    notesStore.getUserNotes(authStore.currentUser.id)
  }
}

function onGuest() {
  showAuth.value = false
}
</script>

<template>
  <div class="my-notes-view">
    <div class="page-title">
      <button class="back-btn" @click="goBack">←</button>
      我的笔记
    </div>
    <div v-if="myNotes.length" class="notes-grid">
      <NoteCard
        v-for="note in myNotes"
        :key="note.id"
        :note="note"
        :author="{ nickname: '我' }"
        :liked="authStore.isLoggedIn && note.likes.includes(authStore.currentUser.id)"
        :reposted="authStore.isLoggedIn && note.isReposted"
        @open="onOpenNote"
        @like="onLike"
        @repost="onRepost"
      />
    </div>
    <div v-else class="empty-state">
      <div class="empty-icon">📕</div>
      <p>你还没有发布过笔记，点击右下角 + 开始发布吧~</p>
    </div>

    <NoteDetailModal
      v-if="selectedNoteId"
      :note-id="selectedNoteId"
      @close="onCloseDetail"
      @repost="onRepost"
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
.my-notes-view {
  position: relative;
}

.page-title {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 16px;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
}

.back-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #666;
  padding: 4px;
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

@media (max-width: 480px) {
  .notes-grid {
    gap: 10px;
  }
}
</style>
