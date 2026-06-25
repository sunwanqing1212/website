import { Hono } from 'hono'
import { cors } from 'hono/cors'
import authRoutes from './routes/auth.js'
import usersRoutes from './routes/users.js'
import notesRoutes from './routes/notes.js'
import tagsRoutes from './routes/tags.js'

const app = new Hono()

app.use(
  '*',
  cors({
    origin: 'http://localhost:5173',
    allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    credentials: true
  })
)

app.route('/api/auth', authRoutes)
app.route('/api/users', usersRoutes)
app.route('/api/notes', notesRoutes)
app.route('/api/tags', tagsRoutes)

app.notFound((c) => c.json({ success: false, message: '接口不存在' }, 404))

app.onError((err, c) => {
  console.error(err)
  return c.json({ success: false, message: '服务器内部错误' }, 500)
})

export default app
