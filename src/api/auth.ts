import { api } from './client'

export type AuthUser = {
  id: string
  email: string
  full_name: string
}

export type SignUpInput = {
  email: string
  password: string
  full_name: string
}

export type LoginInput = {
  email: string
  password: string
}

export function signUp(input: SignUpInput): Promise<AuthUser> {
  return api<AuthUser>('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function logIn(input: LoginInput): Promise<AuthUser> {
  return api<AuthUser>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function logOut(): Promise<void> {
  return api<void>('/api/auth/logout', {
    method: 'POST',
  })
}

export function getMe(): Promise<AuthUser> {
  return api<AuthUser>('/api/auth/me')
}
