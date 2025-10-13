// src/services/socket.ts
import type {
  WebSocketServerMessage,
  OnlineUsersResponse,
  PendingMessagesResponse,
  NewMessageResponse,
  MessageAckResponse,
  ConnectionResponse,
  ErrorMessageResponse,
} from '@/types/message.types'

type MessageHandler = (data: any) => void

class WebSocketService {
  private ws: WebSocket | null = null
  private token: string = ''
  private baseUrl: string = ''
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 1000
  private handlers = new Map<string, Set<MessageHandler>>()
  private isIntentionalDisconnect = false

  connect(token: string, baseUrl?: string): WebSocket {
    if (this.ws?.readyState === WebSocket.OPEN) {
      return this.ws
    }

    this.token = token
    this.baseUrl = baseUrl ?? import.meta.env.VITE_WS_BASE_URL ?? 'wss://localhost:3000/ws'

    const url = `${this.baseUrl.replace(/\/+$/, '')}?token=${encodeURIComponent(token)}`
    console.log('🔌 Connecting to WebSocket:', url)

    this.ws = new WebSocket(url)
    this.setupEventHandlers()

    return this.ws
  }

  private setupEventHandlers() {
    if (!this.ws) return

    this.ws.onopen = () => {
      console.log('✅ WebSocket connected')
      this.reconnectAttempts = 0
      this.emit('connect', {})

      // Solicitar datos iniciales
      this.send({ type: 'get_online_users' })
      this.send({ type: 'get_pending_messages' })
    }

    this.ws.onmessage = (event) => {
      try {
        const data: WebSocketServerMessage = JSON.parse(event.data)
        console.log('📨 WebSocket message:', data.type, data)

        // Emitir evento genérico
        this.emit('message', data)

        // Emitir evento específico por tipo
        this.emit(data.type, data)
      } catch (error) {
        console.error('❌ Error parsing WebSocket message:', error)
      }
    }

    this.ws.onerror = (error) => {
      console.error('❌ WebSocket error:', error)
      this.emit('error', error)
    }

    this.ws.onclose = (event) => {
      console.log('🔌 WebSocket closed:', event.code, event.reason)
      this.emit('disconnect', { code: event.code, reason: event.reason })

      // Reconectar automáticamente si no fue intencional
      if (!this.isIntentionalDisconnect && this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++
        const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1)
        console.log(`🔄 Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`)

        setTimeout(() => {
          if (this.token) {
            this.connect(this.token, this.baseUrl)
          }
        }, delay)
      }
    }
  }

  send(data: any) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data))
      console.log('📤 Sent:', data)
    } else {
      console.warn('⚠️ WebSocket not connected, queuing message:', data)
      // Opcional: encolar mensaje para enviar cuando se conecte
    }
  }

  on(event: string, handler: MessageHandler) {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, new Set())
    }
    this.handlers.get(event)!.add(handler)
  }

  off(event: string, handler?: MessageHandler) {
    if (!handler) {
      this.handlers.delete(event)
    } else {
      this.handlers.get(event)?.delete(handler)
    }
  }

  private emit(event: string, data: any) {
    this.handlers.get(event)?.forEach(handler => {
      try {
        handler(data)
      } catch (error) {
        console.error(`❌ Error in handler for ${event}:`, error)
      }
    })
  }

  disconnect() {
    this.isIntentionalDisconnect = true
    this.ws?.close(1000, 'Client disconnect')
    this.ws = null
    this.handlers.clear()
    this.reconnectAttempts = 0
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN
  }

  getSocket(): WebSocket | null {
    return this.ws
  }
}

// Singleton instance
const wsService = new WebSocketService()

export function ensureSocket(token: string, baseUrl?: string): WebSocket {
  return wsService.connect(token, baseUrl)
}

export function getSocket(): WebSocket | null {
  return wsService.getSocket()
}

export function disconnectSocket() {
  wsService.disconnect()
}

export function sendMessage(data: any) {
  wsService.send(data)
}

export function onMessage(event: string, handler: MessageHandler) {
  wsService.on(event, handler)
}

export function offMessage(event: string, handler?: MessageHandler) {
  wsService.off(event, handler)
}

export default wsService