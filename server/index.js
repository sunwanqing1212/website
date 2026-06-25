import { serve } from '@hono/node-server'
import app from './app.js'
import { seedDemoData } from './store/seed.js'

seedDemoData()

const port = process.env.PORT || 3001

serve({
  fetch: app.fetch,
  port
})

console.log(`Server is running on http://localhost:${port}`)
