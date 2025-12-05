import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { createItemsRouter } from './presentation/routes/index.js'
import { itemUseCase } from './container.js'

const app = new Hono()

// Health check endpoint
app.get('/health', (c) => c.json({ ok: true }))

// Mount routes with DI
app.route('/items', createItemsRouter(itemUseCase))

const port = 3000
console.log(`Server is running on http://localhost:${port}`)

serve({
  fetch: app.fetch,
  port
})

export default app
