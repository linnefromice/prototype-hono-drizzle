import { ItemRepository } from './infrastructure/repository/index.js'
import { ItemUseCase } from './usecase/index.js'

// Repository instances
const itemRepository = new ItemRepository()

// UseCase instances (with injected dependencies)
export const itemUseCase = new ItemUseCase(itemRepository)
