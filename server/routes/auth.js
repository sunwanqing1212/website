import { Hono } from 'hono'
import { sign } from 'hono/jwt'
import {
  createUser,
  findUserByUsername,
  findUserById,
  toSessionUser
} from '../store/index.js'
import { authMiddleware } from '../middleware/auth.js'

const auth = new Hono()
const SECRET = 'suishouji-secret-key'
const TOKEN_EXPIRES_IN_SECONDS = 60 * 60 * 24 * 7

auth.post('/register', async (c) => {
  const { username, password, nickname } = await c.req.json()

  if (!username || !password) {
    return c.json({ success: false, message: '用户名和密码不能为空' }, 400)
  }

  if (findUserByUsername(username)) {
    return c.json({ success: false, message: '用户名已存在' }, 400)
  }

  const user = createUser({ username, password, nickname })
  return c.json({ success: true, user: toSessionUser(user) }, 201)
})

auth.post('/login', async (c) => {
  const { username, password } = await c.req.json()

  if (!username || !password) {
    return c.json({ success: false, message: '用户名和密码不能为空' }, 400)
  }

  const user = findUserByUsername(username)
  if (!user || user.password !== password) {
    return c.json({ success: false, message: '用户名或密码错误' }, 401)
  }

  const token = await sign(
    {
      sub: user.id,
      id: user.id,
      username: user.username,
      nickname: user.nickname,
      exp: Math.floor(Date.now() / 1000) + TOKEN_EXPIRES_IN_SECONDS
    },
    SECRET
  )

  return c.json({
    success: true,
    token,
    user: toSessionUser(user)
  })
})

auth.get('/me', authMiddleware, (c) => {
  const userId = c.get('userId')
  const user = findUserById(userId)
  if (!user) {
    return c.json({ success: false, message: '用户不存在' }, 404)
  }
  return c.json(toSessionUser(user))
})

export default auth
