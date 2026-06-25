import { Hono } from 'hono'
import {
  createNote,
  findNoteById,
  deleteNoteById,
  updateNote,
  listNotes,
  enrichNote,
  toggleLike,
  toggleFavorite,
  addComment,
  deleteComment,
  repostNote,
  findUserById,
  toSessionUser
} from '../store/index.js'
import { authMiddleware, optionalAuthMiddleware } from '../middleware/auth.js'

const notes = new Hono()

notes.use(optionalAuthMiddleware)

notes.get('/', (c) => {
  const tag = c.req.query('tag')
  const currentUserId = c.get('userId')
  const result = listNotes({ tag }).map(note => enrichNote(note, currentUserId))
  return c.json({ success: true, notes: result })
})

notes.get('/:id', (c) => {
  const id = c.req.param('id')
  const note = findNoteById(id)
  if (!note) {
    return c.json({ success: false, message: '笔记不存在' }, 404)
  }
  const currentUserId = c.get('userId')
  return c.json({ success: true, note: enrichNote(note, currentUserId) })
})

notes.post('/:id/repost', authMiddleware, async (c) => {
  const id = c.req.param('id')
  const original = findNoteById(id)
  if (!original) {
    return c.json({ success: false, message: '笔记不存在' }, 404)
  }

  const { comment } = await c.req.json()
  const authorId = c.get('userId')
  const repost = repostNote(original, { authorId, comment, original })
  return c.json({ success: true, note: enrichNote(repost, authorId) }, 201)
})

notes.post('/', authMiddleware, async (c) => {
  const { title, desc, image } = await c.req.json()
  const authorId = c.get('userId')

  if (!title || !desc) {
    return c.json({ success: false, message: '标题和描述不能为空' }, 400)
  }

  if (title.length > 60) {
    return c.json({ success: false, message: '标题最多60个字符' }, 400)
  }

  if (desc.length > 1000) {
    return c.json({ success: false, message: '描述最多1000个字符' }, 400)
  }

  const note = createNote({ title, desc, image, authorId })
  return c.json({ success: true, note: enrichNote(note) }, 201)
})

notes.patch('/:id', authMiddleware, async (c) => {
  const id = c.req.param('id')
  const note = findNoteById(id)
  if (!note) {
    return c.json({ success: false, message: '笔记不存在' }, 404)
  }

  const userId = c.get('userId')
  if (note.authorId !== userId) {
    return c.json({ success: false, message: '无权更新' }, 403)
  }

  const { title, desc, image } = await c.req.json()

  if (title !== undefined && title.length > 60) {
    return c.json({ success: false, message: '标题最多60个字符' }, 400)
  }

  if (desc !== undefined && desc.length > 1000) {
    return c.json({ success: false, message: '描述最多1000个字符' }, 400)
  }

  updateNote(note, { title, desc, image })
  return c.json({ success: true, note: enrichNote(note) })
})

notes.delete('/:id', authMiddleware, (c) => {
  const id = c.req.param('id')
  const note = findNoteById(id)
  if (!note) {
    return c.json({ success: false, message: '笔记不存在' }, 404)
  }

  const userId = c.get('userId')
  if (note.authorId !== userId) {
    return c.json({ success: false, message: '无权删除' }, 403)
  }

  deleteNoteById(id)
  return c.json({ success: true })
})

notes.post('/:id/like', authMiddleware, (c) => {
  const id = c.req.param('id')
  const note = findNoteById(id)
  if (!note) {
    return c.json({ success: false, message: '笔记不存在' }, 404)
  }

  const userId = c.get('userId')
  const liked = toggleLike(note, userId)
  return c.json({ liked, likes: note.likes.length })
})

notes.post('/:id/favorite', authMiddleware, (c) => {
  const id = c.req.param('id')
  const note = findNoteById(id)
  if (!note) {
    return c.json({ success: false, message: '笔记不存在' }, 404)
  }

  const userId = c.get('userId')
  const favorited = toggleFavorite(note, userId)
  return c.json({ favorited, favorites: note.favorites.length })
})

notes.post('/:id/comments', authMiddleware, async (c) => {
  const id = c.req.param('id')
  const note = findNoteById(id)
  if (!note) {
    return c.json({ success: false, message: '笔记不存在' }, 404)
  }

  const { content } = await c.req.json()
  if (!content || !content.trim()) {
    return c.json({ success: false, message: '评论内容不能为空' }, 400)
  }

  const authorId = c.get('userId')
  const comment = addComment(note, { authorId, content })
  const author = findUserById(authorId)
  return c.json({
    success: true,
    comment: {
      ...comment,
      author: author ? toSessionUser(author) : null
    }
  }, 201)
})

notes.delete('/:id/comments/:commentId', authMiddleware, (c) => {
  const id = c.req.param('id')
  const commentId = c.req.param('commentId')
  const note = findNoteById(id)
  if (!note) {
    return c.json({ success: false, message: '笔记不存在' }, 404)
  }

  const comment = note.comments.find(c => c.id === commentId)
  if (!comment) {
    return c.json({ success: false, message: '评论不存在' }, 404)
  }

  const userId = c.get('userId')
  if (comment.authorId !== userId) {
    return c.json({ success: false, message: '无权删除' }, 403)
  }

  deleteComment(note, commentId)
  return c.json({ success: true })
})

export default notes
