import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { Item, CreateItemRequest, UpdateItemRequest } from 'openapi'
import type { ItemUseCase } from '../../usecase/index.js'
import type { ItemEntity } from '../../domain/index.js'

const createItemSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().nullable().optional(),
})

const updateItemSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().nullable().optional(),
})

function toResponse(entity: ItemEntity): Item {
  return {
    id: entity.id,
    name: entity.name,
    description: entity.description,
    createdAt: entity.createdAt.toISOString(),
    updatedAt: entity.updatedAt.toISOString(),
  }
}

export function createItemsRouter(itemUseCase: ItemUseCase) {
  const router = new Hono()

  // GET /items - Get all items
  router.get('/', async (c) => {
    const items = await itemUseCase.getAll()
    return c.json(items.map(toResponse))
  })

  // POST /items - Create a new item
  router.post('/', zValidator('json', createItemSchema), async (c) => {
    const body = c.req.valid('json') as CreateItemRequest
    const created = await itemUseCase.create({
      name: body.name,
      description: body.description ?? null,
    })
    return c.json(toResponse(created), 201)
  })

  // GET /items/:id - Get item by ID
  router.get('/:id', async (c) => {
    const id = c.req.param('id')
    const item = await itemUseCase.getById(id)
    if (!item) {
      return c.json({ message: 'Item not found' }, 404)
    }
    return c.json(toResponse(item))
  })

  // PUT /items/:id - Update item
  router.put('/:id', zValidator('json', updateItemSchema), async (c) => {
    const id = c.req.param('id')
    const body = c.req.valid('json') as UpdateItemRequest
    const updated = await itemUseCase.update(id, {
      name: body.name,
      description: body.description,
    })
    if (!updated) {
      return c.json({ message: 'Item not found' }, 404)
    }
    return c.json(toResponse(updated))
  })

  // DELETE /items/:id - Delete item
  router.delete('/:id', async (c) => {
    const id = c.req.param('id')
    const deleted = await itemUseCase.delete(id)
    if (!deleted) {
      return c.json({ message: 'Item not found' }, 404)
    }
    return c.body(null, 204)
  })

  return router
}
