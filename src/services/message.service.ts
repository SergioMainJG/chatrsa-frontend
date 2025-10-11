const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export interface Message {
  id?: string
  text: string
  sender: 'local' | 'foreign'
  senderId: string
  receiverId: string
  timestamp: Date
  encrypted?: boolean
}

export interface ChatRoom {
  participants: string[]
  messages: Message[]
  lastMessage?: Message
}

export type SendMessageResponse = {
  success: boolean
  message?: Message
  error?: string
}

export type GetMessagesResponse = {
  messages: Message[]
  error?: string
}

/**
 * Enviar un mensaje a otro usuario
 */
export const sendMessage = async (
  token: string,
  receiverUsername: string,
  messageText: string
): Promise<SendMessageResponse> => {
  try {
    if (!messageText.trim()) {
      return {
        success: false,
        error: 'El mensaje no puede estar vacío',
      }
    }

    const res = await fetch(`${API_BASE_URL}/messages/send`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: receiverUsername,
        message: messageText.trim(),
      }),
    })

    const body = await res.json()

    if (!res.ok) {
      return {
        success: false,
        error: body.error || 'Error al enviar el mensaje',
      }
    }

    return {
      success: true,
      message: body.message,
    }
  } catch (error) {
    console.error('Error en sendMessage:', error)
    return {
      success: false,
      error: 'Error de conexión al enviar el mensaje',
    }
  }
}

/**
 * Obtener mensajes de un chat específico
 */
export const getMessages = async (
  token: string,
  otherUsername: string
): Promise<GetMessagesResponse> => {
  try {
    const res = await fetch(`${API_BASE_URL}/messages/${otherUsername}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })

    const body = await res.json()

    if (!res.ok) {
      return {
        messages: [],
        error: body.error || 'Error al obtener los mensajes',
      }
    }

    return {
      messages: body.messages || [],
    }
  } catch (error) {
    console.error('Error en getMessages:', error)
    return {
      messages: [],
      error: 'Error de conexión al obtener los mensajes',
    }
  }
}

/**
 * Obtener todas las salas de chat del usuario
 */
export const getChatRooms = async (token: string): Promise<ChatRoom[]> => {
  try {
    const res = await fetch(`${API_BASE_URL}/messages/rooms`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })

    if (!res.ok) {
      console.error('Error al obtener las salas de chat')
      return []
    }

    const body = await res.json()
    return body.rooms || []
  } catch (error) {
    console.error('Error en getChatRooms:', error)
    return []
  }
}

/**
 * Marcar mensajes como leídos
 */
export const markAsRead = async (
  token: string,
  otherUsername: string
): Promise<boolean> => {
  try {
    const res = await fetch(`${API_BASE_URL}/messages/read/${otherUsername}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })

    return res.ok
  } catch (error) {
    console.error('Error en markAsRead:', error)
    return false
  }
}

/**
 * Generar nombre de sala de chat (ordenado alfabéticamente)
 */
export const generateChatRoomName = (user1: string, user2: string): string => {
  return [user1, user2].sort().join('-')
}