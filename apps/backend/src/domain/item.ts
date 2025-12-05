export interface ItemEntity {
  id: string
  name: string
  description: string | null
  createdAt: Date
  updatedAt: Date
}

export interface CreateItemInput {
  name: string
  description?: string | null
}

export interface UpdateItemInput {
  name?: string
  description?: string | null
}
