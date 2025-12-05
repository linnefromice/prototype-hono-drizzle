import { eq } from 'drizzle-orm'
import { db, items } from '../../db/index.js'
import type { ItemEntity, CreateItemInput, UpdateItemInput } from '../../domain/index.js'

export interface IItemRepository {
  findAll(): Promise<ItemEntity[]>
  findById(id: string): Promise<ItemEntity | null>
  create(input: CreateItemInput): Promise<ItemEntity>
  update(id: string, input: UpdateItemInput): Promise<ItemEntity | null>
  delete(id: string): Promise<boolean>
}

export class ItemRepository implements IItemRepository {
  async findAll(): Promise<ItemEntity[]> {
    const result = await db.select().from(items)
    return result.map(this.toEntity)
  }

  async findById(id: string): Promise<ItemEntity | null> {
    const [item] = await db.select().from(items).where(eq(items.id, id))
    return item ? this.toEntity(item) : null
  }

  async create(input: CreateItemInput): Promise<ItemEntity> {
    const id = crypto.randomUUID()
    const now = new Date()

    await db.insert(items).values({
      id,
      name: input.name,
      description: input.description ?? null,
      createdAt: now,
      updatedAt: now,
    })

    const [created] = await db.select().from(items).where(eq(items.id, id))
    return this.toEntity(created)
  }

  async update(id: string, input: UpdateItemInput): Promise<ItemEntity | null> {
    const [existing] = await db.select().from(items).where(eq(items.id, id))
    if (!existing) return null

    const now = new Date()
    await db
      .update(items)
      .set({
        name: input.name ?? existing.name,
        description: input.description !== undefined ? input.description : existing.description,
        updatedAt: now,
      })
      .where(eq(items.id, id))

    const [updated] = await db.select().from(items).where(eq(items.id, id))
    return this.toEntity(updated)
  }

  async delete(id: string): Promise<boolean> {
    const [existing] = await db.select().from(items).where(eq(items.id, id))
    if (!existing) return false

    await db.delete(items).where(eq(items.id, id))
    return true
  }

  private toEntity(row: typeof items.$inferSelect): ItemEntity {
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }
  }
}
