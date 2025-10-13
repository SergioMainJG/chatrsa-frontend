import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useChatStore } from '@/store/chat'
import {
  ensureSocket,
  onMessage,
  offMessage,
  sendMessage,
} from '@/services/socket'
import type {
  OnlineUsersResponse,
  PendingMessagesResponse,
  NewMessageResponse,
  MessageAckResponse,
} from '@/types/message.types'
import {
  encryptWithPublicKey,
  decryptWithPrivateKey,
} from '@/auth/chat/useCrypto'

type KeyResolver = (userName: string) => Promise<string | null>
type MyPrivateKeyProvider = () => Promise<string | null>

/** Extrae un nombre desde string u objeto heterogéneo del backend */
function extractUserName(u: unknown): string | null {
  if (typeof u === 'string') return u
  if (u && typeof u === 'object') {
    const obj = u as Record<string, unknown>
    const maybe =
      (obj.userName as unknown) ??
      (obj.username as unknown) ??
      (obj.name as unknown)
    return typeof maybe === 'string' ? maybe : null
  }
  return null
}

/** Normaliza payload de online_users a string[] (sin el propio usuario) */
function normalizeUsers(
  wire: unknown,
  selfName: string,
): string[] {
  const usersUnknown =
    wire &&
      typeof wire === 'object' &&
      Array.isArray((wire as Record<string, unknown>).users)
      ? ((wire as Record<string, unknown>).users as unknown[])
      : []

  const names: string[] = []
  for (const item of usersUnknown) {
    const n = extractUserName(item)
    if (n && n !== selfName) names.push(n)
  }
  const dedup = Array.from(new Set<string>(names))
  dedup.sort((a: string, b: string) => a.localeCompare(b))
  return dedup
}

export function useChatSocket(opts: {
  token: string
  baseUrl?: string
  myName: string
  resolvePeerPublicKey: KeyResolver
  getMyPrivateKey: MyPrivateKeyProvider
}) {
  const store = useChatStore()
  const search = ref('')

  function handleConnect(): void {
    store.setConnected(true)
  }

  function handleDisconnect(): void {
    store.setConnected(false)
  }

  function handleOnlineUsers(data: unknown): void {
    const users = normalizeUsers(data, opts.myName) // siempre string[]
    store.setOnlineUsers(users)
  }

  async function handlePendingMessages(
    data: PendingMessagesResponse,
  ): Promise<void> {
    for (const msg of data.messages) {
      let content = msg.content

      if (content) {
        try {
          const myPriv = await opts.getMyPrivateKey()
          if (myPriv) {
            content = await decryptWithPrivateKey(myPriv, content)
          }
        } catch {
          /* deja tal cual si falla */
        }
      }

      const peer =
        msg.from === opts.myName ? (msg.to || '') : (msg.from || '')
      if (!peer) continue

      store.addMessage(peer, {
        ...msg,
        content,
      })
    }
  }

  async function handleNewMessage(
    data: NewMessageResponse,
  ): Promise<void> {
    const peer = data.from === opts.myName ? data.to : data.from
    if (!peer) return

    let content = data.content
    if (data.from !== opts.myName) {
      try {
        const myPriv = await opts.getMyPrivateKey()
        if (myPriv) content = await decryptWithPrivateKey(myPriv, content)
      } catch {
        /* noop */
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

  function handleAck(data: MessageAckResponse): void {
  }

  function handleError(data: unknown): void {
  }

  /** Envío de mensaje (cifrado si hay PK del peer) */
  async function send(text: string): Promise<void> {
    if (!store.selectedUser || !text) return

    let payload = text
    let cipherB64: string | null = null
    try {
      const pubPem = await opts.resolvePeerPublicKey(store.selectedUser)
      if (pubPem) {
        cipherB64 = await encryptWithPublicKey(pubPem, text)
        payload = cipherB64
      }
    } catch (e) {
      /* si falla, enviará en claro */
      console.warn('[chat/send] RSA encryption failed, sending plaintext.', e)
    }

    try {
      console.groupCollapsed('%c[chat/send]', 'color:#8b5cf6;font-weight:bold')
      console.log('from:', opts.myName, '→ to:', store.selectedUser)
      console.log('plaintext:', text)
      console.log('encrypted (base64):', cipherB64 ?? '(not encrypted, sending plaintext)')
      console.groupEnd()
    } catch { /* noop */ }

    const now = new Date().toISOString()

    sendMessage({
      type: 'send_message',
      to: store.selectedUser,
      content: payload,
      timestamp: now,
    })

    store.addMessage(store.selectedUser, {
      from: opts.myName,
      to: store.selectedUser,
      content: text, // UI local en claro
      timestamp: now,
    })
  }

  function refreshOnlineUsers(): void {
    sendMessage({ type: 'get_online_users' as const })
  }

  function onVisibilityChange(): void {
    if (document.visibilityState === 'visible' && store.isConnected) {
      refreshOnlineUsers()
    }
  }

  onMounted((): void => {
    ensureSocket(opts.token, opts.baseUrl)

    onMessage('connect', handleConnect)
    onMessage('disconnect', handleDisconnect)
    onMessage('online_users', handleOnlineUsers)
    onMessage('pending_messages', handlePendingMessages)
    onMessage('new_message', handleNewMessage)
    onMessage('ack', handleAck)
    onMessage('error', handleError)

    document.addEventListener('visibilitychange', onVisibilityChange)
  })

  onBeforeUnmount((): void => {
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
