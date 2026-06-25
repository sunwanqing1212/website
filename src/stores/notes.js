import { defineStore } from 'pinia'
import { ref } from 'vue'
import { client } from '@/api/client'
import { useAuthStore } from './auth'

export const useNotesStore = defineStore('notes', () => {
  const notes = ref([])
  const userNotes = ref([])
  const tags = ref(['全部'])

  function cacheNoteAuthors(notesList) {
    const auth = useAuthStore()
    notesList.forEach(note => {
      if (note.author) {
        auth.cacheUser(note.author)
      }
    })
  }

  async function fetchNotes(tag = '全部') {
    try {
      const query = tag && tag !== '全部' ? `?tag=${encodeURIComponent(tag)}` : ''
      const data = await client.get(`/api/notes${query}`)
      notes.value = data.notes
      cacheNoteAuthors(data.notes)
      return { success: true, notes: data.notes }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  async function fetchTags() {
    try {
      const data = await client.get('/api/tags')
      tags.value = data.tags
      return { success: true, tags: data.tags }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  async function fetchNoteById(noteId) {
    try {
      const data = await client.get(`/api/notes/${noteId}`)
      const note = data.note
      const index = notes.value.findIndex(n => n.id === note.id)
      if (index > -1) {
        notes.value[index] = note
      } else {
        notes.value.unshift(note)
      }
      if (note.author) {
        const auth = useAuthStore()
        auth.cacheUser(note.author)
      }
      return { success: true, note }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  async function publishNote(title, desc, image, authorId) {
    if (!title.trim()) {
      return { success: false, message: '请填写标题' }
    }
    if (!desc.trim()) {
      return { success: false, message: '请填写正文' }
    }
    if (!authorId) {
      return { success: false, message: '请先登录' }
    }
    try {
      const data = await client.post('/api/notes', { title, desc, image })
      notes.value.unshift(data.note)
      return { success: true, note: data.note }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  async function deleteNote(noteId, userId) {
    try {
      await client.del(`/api/notes/${noteId}`)
      notes.value = notes.value.filter(n => n.id !== noteId)
      userNotes.value = userNotes.value.filter(n => n.id !== noteId)
      return { success: true }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  async function toggleLike(noteId, userId) {
    try {
      const data = await client.post(`/api/notes/${noteId}/like`)
      const note = getNoteById(noteId)
      if (note) {
        if (data.liked) {
          if (!note.likes.includes(userId)) {
            note.likes.push(userId)
          }
        } else {
          const index = note.likes.indexOf(userId)
          if (index > -1) {
            note.likes.splice(index, 1)
          }
        }
      }
      return { success: true, liked: data.liked }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  async function toggleFavorite(noteId, userId) {
    try {
      const data = await client.post(`/api/notes/${noteId}/favorite`)
      const note = getNoteById(noteId)
      if (note) {
        if (data.favorited) {
          if (!note.favorites.includes(userId)) {
            note.favorites.push(userId)
          }
        } else {
          const index = note.favorites.indexOf(userId)
          if (index > -1) {
            note.favorites.splice(index, 1)
          }
        }
      }
      return { success: true, favorited: data.favorited }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  async function repostNote(originalNoteId, comment = '') {
    try {
      const data = await client.post(`/api/notes/${originalNoteId}/repost`, { comment })
      const repostNote = data.note
      if (repostNote) {
        notes.value.unshift(repostNote)
        userNotes.value.unshift(repostNote)
        if (repostNote.author) {
          const auth = useAuthStore()
          auth.cacheUser(repostNote.author)
        }
        let original = notes.value.find(n => n.id === originalNoteId) || userNotes.value.find(n => n.id === originalNoteId)
        if (!original && repostNote.originalNote) {
          original = repostNote.originalNote
        }
        if (original) {
          original.repostCount = (original.repostCount || 0) + 1
          original.isReposted = true
          if (original.author) {
            const auth = useAuthStore()
            auth.cacheUser(original.author)
          }
        }
      }
      await fetchTags()
      return { success: true, note: repostNote }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  async function addComment(noteId, userId, content) {
    if (!content.trim()) {
      return { success: false, message: '评论内容不能为空' }
    }
    try {
      const data = await client.post(`/api/notes/${noteId}/comments`, { content })
      const note = getNoteById(noteId)
      if (note) {
        note.comments.push(data.comment)
      }
      return { success: true, comment: data.comment }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  async function deleteComment(noteId, commentId, userId) {
    try {
      await client.del(`/api/notes/${noteId}/comments/${commentId}`)
      const note = getNoteById(noteId)
      if (note) {
        note.comments = note.comments.filter(c => c.id !== commentId)
      }
      return { success: true }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  function getNoteById(noteId) {
    return notes.value.find(n => n.id === noteId) || userNotes.value.find(n => n.id === noteId)
  }

  function getNotesByTag(tag) {
    if (tag === '全部') return notes.value
    return notes.value.filter(note => (note.tags || []).includes(tag))
  }

  async function getUserNotes(userId) {
    try {
      const data = await client.get(`/api/users/${userId}/notes`)
      userNotes.value = data.notes
      cacheNoteAuthors(data.notes)
      return { success: true, notes: data.notes }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  return {
    notes,
    userNotes,
    tags,
    fetchNotes,
    fetchTags,
    fetchNoteById,
    publishNote,
    repostNote,
    deleteNote,
    toggleLike,
    toggleFavorite,
    addComment,
    deleteComment,
    getNoteById,
    getNotesByTag,
    getUserNotes
  }
})
