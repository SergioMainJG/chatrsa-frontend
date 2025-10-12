import type { Message } from "./message.types"

// Interfaces para autenticación
export interface LoginRequest {
  name: string
  password: string
}

export interface RegisterRequest {
  name: string
  password: string
}

export interface User {
  id: number
  name: string
  password: string
}

export interface HealthResponse {
  status: 'ok'
  timestamp: string
  onlineUsers: User[]
}

export interface RegisterResponse {
  user: User
  token: string
}
export interface LoginResponse {
  user: User
  token: string
  messages: Message[]
}

export interface ErrorResponse {
  error: string
}
