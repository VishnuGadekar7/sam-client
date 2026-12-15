import { api } from './client'

export type Category = {
  slug: string
  label: string
}

export type WishCategory =
  | 'electronics'
  | 'fashion'
  | 'home'
  | 'books'
  | 'beauty'
  | 'sports'
  | 'toys'
  | 'food'
  | 'other'

export type WishStatus = 'DRAFT' | 'OPEN' | 'TAKEN_DOWN'
export type WishVisibility = 'PUBLIC' | 'FRIENDS' | 'PRIVATE'
export type Currency = 'INR' | 'USD'
export type Priority = 1 | 2 | 3

export type WishOwner = {
  handle: string
  full_name: string
}

export type Wish = {
  id: string
  owner: WishOwner
  title: string
  description: string | null
  category: WishCategory
  priority: Priority
  purchase_url: string | null
  image_url: string | null
  currency: Currency
  listed_amount: number
  target_amount: number
  visibility: WishVisibility
  status: WishStatus
  created_at: string
  updated_at: string
  published_at: string | null
}

export type WishList = {
  items: Wish[]
  next_cursor: string | null
}

export type WishInput = {
  title: string
  description?: string | null
  category: WishCategory
  priority: Priority
  purchase_url?: string | null
  image_url?: string | null
  currency: Currency
  listed_amount: number
  visibility: WishVisibility
  price_source?: 'MANUAL' | 'LINK_PREVIEW'
}

export type WishUpdate = Partial<WishInput>

export type LinkPreview = {
  status: 'ok' | 'partial' | 'unavailable'
  title: string | null
  image_url: string | null
  price_minor: number | null
  currency: Currency | null
  site_name: string | null
}

export type WishFilters = {
  status?: WishStatus
  category?: WishCategory
  limit?: number
  cursor?: string
}

export function getCategories(): Promise<Category[]> {
  return api<Category[]>('/api/categories')
}

export function getWishes(filters: WishFilters = {}): Promise<WishList> {
  const params = new URLSearchParams()

  if (filters.status) params.set('status', filters.status)
  if (filters.category) params.set('category', filters.category)
  if (filters.limit) params.set('limit', String(filters.limit))
  if (filters.cursor) params.set('cursor', filters.cursor)

  const query = params.size ? `?${params.toString()}` : ''
  return api<WishList>(`/api/wishes${query}`)
}

export function getWish(id: string): Promise<Wish> {
  return api<Wish>(`/api/wishes/${id}`)
}

export function createWish(input: WishInput): Promise<Wish> {
  return api<Wish>('/api/wishes', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function updateWish(id: string, input: WishUpdate): Promise<Wish> {
  return api<Wish>(`/api/wishes/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  })
}

export function publishWish(id: string): Promise<Wish> {
  return api<Wish>(`/api/wishes/${id}/publish`, { method: 'POST' })
}

export function takeDownWish(id: string): Promise<Wish> {
  return api<Wish>(`/api/wishes/${id}/take-down`, { method: 'POST' })
}

export function deleteWish(id: string): Promise<void> {
  return api<void>(`/api/wishes/${id}`, { method: 'DELETE' })
}

export function previewLink(url: string): Promise<LinkPreview> {
  return api<LinkPreview>('/api/link-preview', {
    method: 'POST',
    body: JSON.stringify({ url }),
  })
}
