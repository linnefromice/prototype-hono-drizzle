import type { IItemRepository } from '../infrastructure/repository/index.js'
import type { ItemEntity, CreateItemInput, UpdateItemInput } from '../domain/index.js'

export class ItemUseCase {
  constructor(private readonly itemRepository: IItemRepository) {}

  async getAll(): Promise<ItemEntity[]> {
    return this.itemRepository.findAll()
  }

  async getById(id: string): Promise<ItemEntity | null> {
    return this.itemRepository.findById(id)
  }

  async create(input: CreateItemInput): Promise<ItemEntity> {
    return this.itemRepository.create(input)
  }

  async update(id: string, input: UpdateItemInput): Promise<ItemEntity | null> {
    return this.itemRepository.update(id, input)
  }

  async delete(id: string): Promise<boolean> {
    return this.itemRepository.delete(id)
  }
}
