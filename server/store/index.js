import { generateId } from '../utils/id.js'
import { extractTags } from '../utils/html.js'

const users = new Map()
const notes = new Map()

export function getUsers() {
  return users
}

export function getNotes() {
  return notes
}

export function clearStore() {
  users.clear()
  notes.clear()
}

export function createUser({ username, password, nickname }) {
  const id = generateId()
  const user = {
    id,
    username,
    password,
    nickname: nickname || username,
    createdAt: new Date().toISOString()
  }
  users.set(id, user)
  return user
}

export function findUserByUsername(username) {
  for (const user of users.values()) {
    if (user.username === username) return user
  }
  return null
}

export function findUserById(id) {
  return users.get(id) || null
}

export function toPublicUser(user) {
  if (!user) return null
  const { password, ...rest } = user
  return rest
}

export function toSessionUser(user) {
  if (!user) return null
  return { id: user.id, username: user.username, nickname: user.nickname }
}

export function createNote({ title, desc, image, authorId }) {
  const id = generateId()
  const note = {
    id,
    authorId,
    title: title.trim(),
    desc: desc.trim(),
    image: image ?? null,
    tags: extractTags(desc),
    createdAt: new Date().toISOString(),
    likes: [],
    favorites: [],
    comments: [],
    reposts: []
  }
  notes.set(id, note)
  return note
}

export function findNoteById(id) {
  return notes.get(id) || null
}

export function deleteNoteById(id) {
  return notes.delete(id)
}

export function updateNote(note, { title, desc, image }) {
  if (title !== undefined) note.title = title.trim()
  if (desc !== undefined) {
    note.desc = desc.trim()
    note.tags = extractTags(desc)
  }
  if (image !== undefined) note.image = image
  return note
}

export function listNotes({ tag } = {}) {
  let result = Array.from(notes.values()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  if (tag && tag !== '全部') {
    result = result.filter(note => (note.tags || []).includes(tag))
  }
  return result
}

export function listNotesByUser(userId) {
  return listNotes().filter(note => note.authorId === userId)
}

export function addComment(note, { authorId, content }) {
  const comment = {
    id: generateId(),
    authorId,
    content: content.trim(),
    createdAt: new Date().toISOString()
  }
  note.comments.push(comment)
  return comment
}

export function deleteComment(note, commentId) {
  const index = note.comments.findIndex(c => c.id === commentId)
  if (index === -1) return false
  note.comments.splice(index, 1)
  return true
}

export function toggleLike(note, userId) {
  const index = note.likes.indexOf(userId)
  if (index > -1) {
    note.likes.splice(index, 1)
    return false
  }
  note.likes.push(userId)
  return true
}

export function toggleFavorite(note, userId) {
  const index = note.favorites.indexOf(userId)
  if (index > -1) {
    note.favorites.splice(index, 1)
    return false
  }
  note.favorites.push(userId)
  return true
}

export function repostNote(note, { authorId, comment, original }) {
  const originalAuthor = findUserById(original.authorId)
  const originalAuthorName = originalAuthor
    ? originalAuthor.nickname || originalAuthor.username
    : '未知用户'
  const trimmedComment = comment ? comment.trim() : ''
  const prefix = `// 转自 @${originalAuthorName}\n`
  const desc = trimmedComment
    ? `${trimmedComment}\n\n${prefix}${original.desc}`
    : `${prefix}${original.desc}`

  const reposter = findUserById(authorId)
  const reposterName = reposter ? reposter.nickname || reposter.username : '未知用户'

  const repost = {
    id: generateId(),
    authorId,
    title: `转发：${original.title}`,
    desc,
    image: original.image,
    tags: extractTags(trimmedComment),
    repostOf: original.id,
    createdAt: new Date().toISOString(),
    likes: [],
    favorites: [],
    comments: [],
    reposts: []
  }
  notes.set(repost.id, repost)

  if (!original.reposts) original.reposts = []
  if (!original.reposts.includes(authorId)) {
    original.reposts.push(authorId)
  }

  return repost
}

export function enrichNote(note, currentUserId = null) {
  const author = findUserById(note.authorId)
  const reposts = note.reposts || []
  const enriched = {
    ...note,
    repostCount: reposts.length,
    isReposted: currentUserId ? reposts.includes(currentUserId) : false,
    repostOf: note.repostOf ?? null,
    author: author ? toSessionUser(author) : null
  }

  if (note.repostOf) {
    const original = findNoteById(note.repostOf)
    if (original) {
      enriched.originalNote = enrichNote(original, currentUserId)
      delete enriched.originalNote.originalNote
    }
  }

  return enriched
}

export function allTags() {
  const counts = new Map()
  for (const note of notes.values()) {
    for (const tag of note.tags || []) {
      counts.set(tag, (counts.get(tag) || 0) + 1)
    }
  }
  const sorted = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([tag]) => tag)
  return ['全部', ...sorted]
}
