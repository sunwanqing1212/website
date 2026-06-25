import { Hono } from 'hono'
import { findUserById, toPublicUser, listNotesByUser, enrichNote } from '../store/index.js'
import { optionalAuthMiddleware } from '../middleware/auth.js'

const users = new Hono()

users.get('/:id', (c) => {
  const id = c.req.param('id')
  const user = findUserById(id)
  if (!user) {
    return c.json({ success: false, message: '用户不存在' }, 404)
  }
  return c.json({ success: true, user: toPublicUser(user) })
})

users.use(optionalAuthMiddleware)

users.get('/:id/notes', (c) => {
  const id = c.req.param('id')
  const user = findUserById(id)
  if (!user) {
    return c.json({ success: false, message: '用户不存在' }, 404)
  }
  const currentUserId = c.get('userId')
  const notes = listNotesByUser(id).map(note => enrichNote(note, currentUserId))
  return c.json({ success: true, notes })
})

export default users
