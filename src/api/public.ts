import { api } from './client'
import type { Wish, WishList } from './wishes'

export type PublicProfile = {
  handle: string
  full_name: string
  bio: string | null
}

export function getPublicProfile(handle: string): Promise<PublicProfile> {
  return api<PublicProfile>(`/api/users/${encodeURIComponent(handle)}`)
}

export function getPublicWishes(
  handle: string,
  cursor?: string,
): Promise<WishList> {
  const query = cursor
    ? `?cursor=${encodeURIComponent(cursor)}`
    : ''
  return api<WishList>(
    `/api/users/${encodeURIComponent(handle)}/wishes${query}`,
  )
}

export function getPublicWish(id: string): Promise<Wish> {
  return api<Wish>(`/api/wishes/${id}`)
}
