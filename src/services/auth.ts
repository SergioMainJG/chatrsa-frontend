// src/services/auth.ts
import type { User, LoginResponse } from '@/types/auth.types'

const TOKEN_KEY = 'auth_token'
const USER_KEY = 'auth_user' // JSON stringified

export function saveLogin({ token, user }: LoginResponse) {
  // user: { id:number, name:string, password:string }
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function getUser(): User | null {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null
  try { return JSON.parse(raw) as User } catch { return null }
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

