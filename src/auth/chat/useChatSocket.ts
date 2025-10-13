// src/auth/chat/useChatSocket.ts
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useChatStore } from '@/store/chat'
import { ensureSocket, onMessage, offMessage, sendMessage } from '@/services/socket'
import type {
  OnlineUsersResponse,
  PendingMessagesResponse,
  NewMessageResponse,
  MessageAckResponse,
  ConnectionResponse,
} from '@/types/message.types'
import { encryptWithPublicKey, decryptWithPrivateKey } from '@/auth/chat/useCrypto'

type KeyResolver = (userName: string) => Promise<string | null>
type MyPrivateKeyProvider = () => Promise<string | null>

export function useChatSocket(opts: {
  token: string
  baseUrl?: string
  myName: string
  resolvePeerPublicKey: KeyResolver
  getMyPrivateKey: MyPrivateKeyProvider
}) {
  const store = useChatStore()
  const search = ref('')

  function handleConnect() {
    console.log('🎉 Socket connected')
    store.setConnected(true)
  }

  function handleDisconnect() {
    console.log('👋 Socket disconnected')
    store.setConnected(false)
  }

  function pickUserName(u: any): string | null {
    if (typeof u === 'string') return u
    if (!u || typeof u !== 'object') return null
    // tolera distintas formas que pueda mandar el backend
    return u.userName ?? u.username ?? u.name ?? null
  }

  async function handleOnlineUsers(data: OnlineUsersResponse | any) {
    // data.users puede ser string[] o array de objetos
    const names = Array.isArray(data?.users)
      ? data.users
        .map((u: any) => pickUserName(u))
        .filter((v: string | null): v is string => Boolean(v))
      : []

    // quita al usuario actual, deduplica y ordena
    const users = [...new Set(names.filter(n => n !== opts.myName))].sort(
      (a, b) => a.localeCompare(b)
    )

    store.setOnlineUsers(users)
  }

  async function handlePendingMessages(data: PendingMessagesResponse) {
    console.log('📬 Pending messages:', data.count)

    for (const msg of data.messages) {
      let content = msg.content

      // Descifrar el contenido si es necesario
      if (content) {
        try {
          const myPriv = await opts.getMyPrivateKey()
          if (myPriv) {
            content = await decryptWithPrivateKey(myPriv, content)
          }
        } catch (error) {
          console.error('❌ Error decrypting message:', error)
        }
      }

      const peer = msg.from === opts.myName ? (msg.to || '') : (msg.from || '')
      if (!peer) continue

      store.addMessage(peer, {
        ...msg,
        content,
      })
    }
  }

  async function handleNewMessage(data: NewMessageResponse) {
    console.log('💬 New message from:', data.from)

    const peer = data.from === opts.myName ? data.to : data.from
    if (!peer) return

    let content = data.content

    // Descifrar si es un mensaje recibido
    if (data.from !== opts.myName) {
      try {
        const myPriv = await opts.getMyPrivateKey()
        if (myPriv) {
          content = await decryptWithPrivateKey(myPriv, content)
        }
      } catch (error) {
        console.error('❌ Error decrypting message:', error)
      }
    }

    store.addMessage(peer, {
      id: data.messageId,
      from: data.from,
      to: data.to,
      content,
      timestamp: data.timestamp,
    })
  }

  function handleAck(data: MessageAckResponse) {
    console.log('✅ Message ACK:', data.status, data.delivered ? 'delivered' : 'saved')
  }

  function handleError(data: any) {
    console.error('❌ WebSocket error:', data)
  }

  async function send(text: string) {
    if (!store.selectedUser || !text) return

    let payload = text

    // Cifrar el mensaje
    try {
      const pubPem = await opts.resolvePeerPublicKey(store.selectedUser)
      if (pubPem) {
        payload = await encryptWithPublicKey(pubPem, text)
      }
    } catch (error) {
      console.error('❌ Error encrypting message:', error)
    }

    const now = new Date().toISOString()

    // Enviar al servidor
    sendMessage({
      type: 'send_message',
      to: store.selectedUser,
      content: payload,
      timestamp: now,
    })

    // Agregar a la UI localmente (texto plano)
    store.addMessage(store.selectedUser, {
      from: opts.myName,
      to: store.selectedUser,
      content: text, // Mostrar texto plano en la UI local
      timestamp: now,
    })
  }

  function refreshOnlineUsers() {
    sendMessage({ type: 'get_online_users' })
  }

  function onVisibilityChange() {
    if (document.visibilityState === 'visible' && store.isConnected) {
      refreshOnlineUsers()
    }
  }

  onMounted(() => {
    // Conectar WebSocket
    ensureSocket(opts.token, opts.baseUrl)

    // Registrar handlers
    onMessage('connect', handleConnect)
    onMessage('disconnect', handleDisconnect)
    onMessage('online_users', handleOnlineUsers)
    onMessage('pending_messages', handlePendingMessages)
    onMessage('new_message', handleNewMessage)
    onMessage('ack', handleAck)
    onMessage('error', handleError)

    // Detectar cuando la página vuelve a estar visible
    document.addEventListener('visibilitychange', onVisibilityChange)
  })

  onBeforeUnmount(() => {
    // Limpiar handlers
    offMessage('connect', handleConnect)
    offMessage('disconnect', handleDisconnect)
    offMessage('online_users', handleOnlineUsers)
    offMessage('pending_messages', handlePendingMessages)
    offMessage('new_message', handleNewMessage)
    offMessage('ack', handleAck)
    offMessage('error', handleError)

    document.removeEventListener('visibilitychange', onVisibilityChange)
  })

  return {
    search,
    send,
    refreshOnlineUsers,
  }
}