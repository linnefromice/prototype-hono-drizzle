import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { db, items } from '../db/index.js'
import { eq } from 'drizzle-orm'
import type { Item, CreateItemRequest, UpdateItemRequest } from 'openapi'

const createItemSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().nullable().optional(),
})

const updateItemSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().nullable().optional(),
})

const router = new Hono()

// GET /items - Get all items
router.get('/', async (c) => {
  const result = await db.select().from(items)
  const response: Item[] = result.map((item) => ({
    id: item.id,
    name: item.name,
    description: item.description,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  }))
  return c.json(response)
})

// POST /items - Create a new item
router.post('/', zValidator('json', createItemSchema), async (c) => {
  const body = c.req.valid('json') as CreateItemRequest
  const id = crypto.randomUUID()
  const now = new Date()

  await db.insert(items).values({
    id,
    name: body.name,
    description: body.description ?? null,
    createdAt: now,
    updatedAt: now,
  })

  const [created] = await db.select().from(items).where(eq(items.id, id))

  const response: Item = {
    id: created.id,
    name: created.name,
    description: created.description,
    createdAt: created.createdAt.toISOString(),
    updatedAt: created.updatedAt.toISOString(),
  }

  return c.json(response, 201)
})

// GET /items/:id - Get item by ID
router.get('/:id', async (c) => {
  const id = c.req.param('id')
  const [item] = await db.select().from(items).where(eq(items.id, id))

  if (!item) {
    return c.json({ message: 'Item not found' }, 404)
  }

  const response: Item = {
    id: item.id,
    name: item.name,
    description: item.description,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  }

  return c.json(response)
})

// PUT /items/:id - Update item
router.put('/:id', zValidator('json', updateItemSchema), async (c) => {
  const id = c.req.param('id')
  const body = c.req.valid('json') as UpdateItemRequest

  const [existing] = await db.select().from(items).where(eq(items.id, id))

  if (!existing) {
    return c.json({ message: 'Item not found' }, 404)
  }

  const now = new Date()
  await db
    .update(items)
    .set({
      name: body.name ?? existing.name,
      description: body.description !== undefined ? body.description : existing.description,
      updatedAt: now,
    })
    .where(eq(items.id, id))

  const [updated] = await db.select().from(items).where(eq(items.id, id))

  const response: Item = {
    id: updated.id,
    name: updated.name,
    description: updated.description,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
  }

  return c.json(response)
})

// DELETE /items/:id - Delete item
router.delete('/:id', async (c) => {
  const id = c.req.param('id')
  const [existing] = await db.select().from(items).where(eq(items.id, id))

  if (!existing) {
    return c.json({ message: 'Item not found' }, 404)
  }

  await db.delete(items).where(eq(items.id, id))

  return c.body(null, 204)
})

export default router
