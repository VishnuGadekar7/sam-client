import { api } from './client'

export type Profile = {
  id: string
  email: string
  full_name: string
  handle: string
  bio: string | null
  default_currency: 'INR' | 'USD'
  default_visibility: 'PUBLIC' | 'FRIENDS' | 'PRIVATE'
}

export type ProfileUpdate = {
  full_name?: string
  handle?: string
  bio?: string | null
  default_currency?: 'INR' | 'USD'
  default_visibility?: 'PUBLIC' | 'FRIENDS' | 'PRIVATE'
}

export type ChangePasswordInput = {
  current_password: string
  new_password: string
}

export function getProfile(): Promise<Profile> {
  return api<Profile>('/api/profile')
}

export function updateProfile(input: ProfileUpdate): Promise<Profile> {
  return api<Profile>('/api/profile', {
    method: 'PATCH',
    body: JSON.stringify(input),
  })
}

export function changePassword(input: ChangePasswordInput): Promise<void> {
  return api<void>('/api/profile/password', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}
