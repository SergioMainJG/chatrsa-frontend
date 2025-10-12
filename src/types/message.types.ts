// Interfaces para mensajes y WebSocket
export interface Message {
  id?: number
  from?: string
  to?: string
  content: string
  timestamp: string
}

// Tipos de mensajes WebSocket
export type WebSocketMessageType =
  | 'connection'
  | 'get_pending_messages'
  | 'pending_messages'
  | 'send_message'
  | 'new_message'
  | 'get_online_users'
  | 'online_users'
  | 'ack'
  | 'error'

// Mensajes Base
interface BaseWSMessage {
  type: WebSocketMessageType
  timestamp: string
}

// Mensajes enviados por el cliente
export interface SendMessageRequest extends BaseWSMessage {
  type: 'send_message'
  to: string
  content: string
}

export interface GetPendingMessagesRequest extends BaseWSMessage {
  type: 'get_pending_messages'
}

export interface GetOnlineUsersRequest extends BaseWSMessage {
  type: 'get_online_users'
}

// Mensajes recibidos del servidor
export interface ConnectionResponse extends BaseWSMessage {
  type: 'connection'
  status: 'connected'
  userId: number
  userName: string
}

export interface PendingMessagesResponse extends BaseWSMessage {
  type: 'pending_messages'
  messages: Message[]
  count: number
}

export interface NewMessageResponse extends BaseWSMessage {
  type: 'new_message'
  messageId?: number
  from: string
  to: string
  content: string
}

export interface OnlineUsersResponse extends BaseWSMessage {
  type: 'online_users'
  users: string[]
  count: number
}

export interface MessageAckResponse extends BaseWSMessage {
  type: 'ack'
  status: 'delivered' | 'saved'
  messageId?: number
  to: string
  delivered?: boolean
}

export interface ErrorMessageResponse extends BaseWSMessage {
  type: 'error'
  error: string
}

// Union type para todos los mensajes WebSocket recibidos
export type WebSocketServerMessage =
  | ConnectionResponse
  | PendingMessagesResponse
  | NewMessageResponse
  | OnlineUsersResponse
  | MessageAckResponse
  | ErrorMessageResponse

// Union type para todos los mensajes WebSocket enviados
export type WebSocketClientMessage =
  | SendMessageRequest
  | GetPendingMessagesRequest
  | GetOnlineUsersRequest
