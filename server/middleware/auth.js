import { createMiddleware } from 'hono/factory'
import { verify } from 'hono/jwt'

const SECRET = 'suishouji-secret-key'

export const optionalAuthMiddleware = createMiddleware(async (c, next) => {
  const authHeader = c.req.header('Authorization')
  if (authHeader) {
    const [scheme, token] = authHeader.split(' ')
    if (scheme === 'Bearer' && token) {
      try {
        const payload = await verify(token, SECRET, 'HS256')
        c.set('jwtPayload', payload)
        c.set('userId', payload.sub || payload.id)
      } catch (err) {
        // ignore invalid token
      }
    }
  }
  await next()
})

export const authMiddleware = createMiddleware(async (c, next) => {
  const authHeader = c.req.header('Authorization')
  if (!authHeader) {
    return c.json({ success: false, message: '未提供认证令牌' }, 401)
  }

  const [scheme, token] = authHeader.split(' ')
  if (scheme !== 'Bearer' || !token) {
    return c.json({ success: false, message: '认证格式错误' }, 401)
  }

  try {
    const payload = await verify(token, SECRET, 'HS256')
    c.set('jwtPayload', payload)
    c.set('userId', payload.sub || payload.id)
    await next()
  } catch (err) {
    return c.json({ success: false, message: '令牌无效或已过期' }, 401)
  }
})
