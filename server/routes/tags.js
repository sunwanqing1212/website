import { Hono } from 'hono'
import { allTags } from '../store/index.js'

const tags = new Hono()

tags.get('/', (c) => {
  return c.json({ success: true, tags: allTags() })
})

export default tags
