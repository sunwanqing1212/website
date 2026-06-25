import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useLocalStorage } from '@/composables/useLocalStorage'
import { generateId } from '@/utils/id'
import { extractTags } from '@/utils/html'

const notesStorage = useLocalStorage('notes')

const DEMO_NOTES = [
  {
    id: 'demo_note_1',
    authorId: 'demo_user',
    title: '周末在家做的猫饭，主子吃得超香！',
    desc: '用了鸡胸肉、南瓜和一点点胡萝卜，蒸15分钟就好了。营养又健康，关键是主子很给面子~ 🐱 #猫饭 #宠物 #周末',
    image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    tags: ['猫饭', '宠物', '周末'],
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    likes: [],
    favorites: [],
    comments: []
  },
  {
    id: 'demo_note_2',
    authorId: 'demo_user',
    title: '这本书真的太治愈了，推荐给大家',
    desc: '最近睡前都会读几页，心情都变好了。你们最近在看什么书？ #读书 #治愈',
    image: null,
    tags: ['读书', '治愈'],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    likes: [],
    favorites: [],
    comments: []
  },
  {
    id: 'demo_note_3',
    authorId: 'demo_user',
    title: '今日份早餐打卡 🥪',
    desc: '牛油果滑蛋三明治 + 拿铁，简单又满足 #早餐 #美食',
    image: 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    tags: ['早餐', '美食'],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    likes: [],
    favorites: [],
    comments: []
  }
]

export const useNotesStore = defineStore('notes', () => {
  const notes = ref(notesStorage.getItem([]))

  const allTags = computed(() => {
    const tagSet = new Set()
    notes.value.forEach(note => {
      (note.tags || []).forEach(tag => tagSet.add(tag))
    })
    return ['全部', ...Array.from(tagSet)]
  })

  function save() {
    notesStorage.setItem(notes.value)
  }

  function initDemoData() {
    if (!notes.value.length) {
      notes.value = DEMO_NOTES
      save()
    }
  }

  function publishNote(title, desc, image, authorId) {
    if (!title.trim()) {
      return { success: false, message: '请填写标题' }
    }
    if (!authorId) {
      return { success: false, message: '请先登录' }
    }
    notes.value.unshift({
      id: generateId(),
      authorId,
      title: title.trim(),
      desc: desc.trim(),
      image,
      tags: extractTags(desc),
      createdAt: new Date().toISOString(),
      likes: [],
      favorites: [],
      comments: []
    })
    save()
    return { success: true }
  }

  function deleteNote(noteId, userId) {
    const note = notes.value.find(n => n.id === noteId)
    if (!note) return { success: false, message: '笔记不存在' }
    if (note.authorId !== userId) return { success: false, message: '无权删除' }
    notes.value = notes.value.filter(n => n.id !== noteId)
    save()
    return { success: true }
  }

  function toggleLike(noteId, userId) {
    const note = notes.value.find(n => n.id === noteId)
    if (!note) return
    const index = note.likes.indexOf(userId)
    if (index > -1) {
      note.likes.splice(index, 1)
    } else {
      note.likes.push(userId)
    }
    save()
  }

  function toggleFavorite(noteId, userId) {
    const note = notes.value.find(n => n.id === noteId)
    if (!note) return
    const index = note.favorites.indexOf(userId)
    if (index > -1) {
      note.favorites.splice(index, 1)
    } else {
      note.favorites.push(userId)
    }
    save()
  }

  function addComment(noteId, userId, content) {
    if (!content.trim()) return { success: false, message: '评论内容不能为空' }
    const note = notes.value.find(n => n.id === noteId)
    if (!note) return { success: false, message: '笔记不存在' }
    note.comments.push({
      id: generateId(),
      authorId: userId,
      content: content.trim(),
      createdAt: new Date().toISOString()
    })
    save()
    return { success: true }
  }

  function deleteComment(noteId, commentId, userId) {
    const note = notes.value.find(n => n.id === noteId)
    if (!note) return { success: false, message: '笔记不存在' }
    const comment = note.comments.find(c => c.id === commentId)
    if (!comment) return { success: false, message: '评论不存在' }
    if (comment.authorId !== userId) return { success: false, message: '无权删除' }
    note.comments = note.comments.filter(c => c.id !== commentId)
    save()
    return { success: true }
  }

  function getNoteById(noteId) {
    return notes.value.find(n => n.id === noteId)
  }

  function getNotesByTag(tag) {
    if (tag === '全部') return notes.value
    return notes.value.filter(note => (note.tags || []).includes(tag))
  }

  function getUserNotes(userId) {
    return notes.value.filter(n => n.authorId === userId)
  }

  return {
    notes,
    allTags,
    initDemoData,
    publishNote,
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
