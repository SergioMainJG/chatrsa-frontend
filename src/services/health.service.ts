import type { User } from './auth.service'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

type HealthResponse = {
  onlineUsers: Array<User>
  status: 'ok' | 'error'
  timestamp: string
  message?: string
}

export const healthServerStatus = async (): Promise<boolean> => {
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 segundos timeout

    const res = await fetch(`${API_BASE_URL}/health`, {
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    clearTimeout(timeoutId)

    if (!res.ok) {
      console.error('Health check failed with status:', res.status)
      return false
    }

    const data = await res.json() as HealthResponse

    return data.status === 'ok'
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        console.error('Health check timeout')
      } else {
        console.error('Health check error:', error.message)
      }
    }
    return false
  }
}

export const getOnlineUsers = async (token: string): Promise<User[] | null> => {
  try {
    const res = await fetch(`${API_BASE_URL}/health`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })

    if (!res.ok) {
      return null
    }

    const data = await res.json() as HealthResponse

    return data.onlineUsers || []
  } catch (error) {
    console.error('Error fetching online users:', error)
    return null
  }
}