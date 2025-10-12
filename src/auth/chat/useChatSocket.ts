// src/composables/useChatSocket.ts
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { ensureSocket, getSocket } from '@/services/socket' // ⬅️ usa la conexión global
import type { Message } from '@/types/message.types'
import type {
  OnlineUsersResponse,
  PendingMessagesResponse,
  NewMessageResponse,
  GetOnlineUsersRequest,
} from '@/types/message.types' // tipos WS        // :contentReference[oaicite:4]{index=4}
import { encryptWithPublicKey, decryptWithPrivateKey } from '@/auth/chat/useCrypto' // :contentReference[oaicite:5]{index=5}

type KeyResolver = (userName: string) => Promise<string | null>
type MyPrivateKeyProvider = () => Promise<string | null>

export function useChatSocket(opts: {
  token: string
  baseUrl?: string // VITE_WS_BASE_URL, ej: ws://localhost:3000/ws
  initialMessages?: Message[]
  myName: string
  resolvePeerPublicKey: KeyResolver
  getMyPrivateKey: MyPrivateKeyProvider
}) {
  // --------- estado UI ----------
  const onlineUsers = ref<string[]>([])             // lista para la barra lateral
  const search = ref('')
  const selectedUser = ref<string | null>(null)
  const threads = ref<Record<string, Message[]>>({})

  // hidrata mensajes iniciales (post-login)
  if (opts.initialMessages?.length) {
    for (const m of opts.initialMessages) {
      const other = m.from === opts.myName ? (m.to || '') : (m.from || '')
      if (!other) continue
        ; (threads.value[other] ||= []).push(m)
    }
  }

  const filteredUsers = computed(() => {
    const q = search.value.trim().toLowerCase()
    return onlineUsers.value
      .filter(u => u !== opts.myName) // no mostrarte a ti
      .filter(u => !q || u.toLowerCase().includes(q))
  })

  const currentThread = computed<Message[]>(() => {
    if (!selectedUser.value) return []
    return threads.value[selectedUser.value] ?? []
  })

  function selectUser(u: string) {
    selectedUser.value = u
    if (!threads.value[u]) threads.value[u] = []
  }

  // --------- conexión WS ----------
  function refreshOnlineUsers() {
    const s = getSocket()
    const payload = { type: 'get_online_users' } as const // igual que en Postman
    if (s?.connected) {
      s.emit('get_online_users', payload as any)
    } else if (s) {
      const once = () => { s.off('connect', once); s.emit('get_online_users', payload as any) }
      s.on('connect', once)
    }
  }

  function onVisibilityChange() {
    if (document.visibilityState === 'visible') refreshOnlineUsers()
  }

  onMounted(() => {
    // Abre o reutiliza la conexión global (si el guard ya la abrió, se reusa)
    const s = ensureSocket(opts.token, opts.baseUrl)

    // Al conectar: pide usuarios online y mensajes pendientes
    s.on('connect', () => {
      // pedir usuarios online al conectar
      refreshOnlineUsers()
      // (opcional) pendientes; si tu tipo requiere timestamp, mantenlo
      s.emit('get_pending_messages', { type: 'get_pending_messages' } as any)
    })
    // Al reconectar (socket.io)
    s.io.on('reconnect', () => refreshOnlineUsers())

    // Respuestas del servidor
    s.on('online_users', (msg: OnlineUsersResponse) => {
      onlineUsers.value = msg.users || []
    })

    s.on('pending_messages', async (msg: PendingMessagesResponse) => {
      for (const m of msg.messages) {
        if (m.content) {
          try {
            const myPriv = await opts.getMyPrivateKey()
            if (myPriv) m.content = await decryptWithPrivateKey(myPriv, m.content)
          } catch { /* deja tal cual si falla */ }
        }
        const peer = m.from === opts.myName ? (m.to || '') : (m.from || '')
        if (!peer) continue
          ; (threads.value[peer] ||= []).push(m)
      }
    })

    s.on('new_message', async (msg: NewMessageResponse) => {
      const peer = msg.from === opts.myName ? msg.to : msg.from
      if (!peer) return
      let content = msg.content
      try {
        const myPriv = await opts.getMyPrivateKey()
        if (myPriv) content = await decryptWithPrivateKey(myPriv, content)
      } catch { /* noop */ }
      ; (threads.value[peer] ||= []).push({
        from: msg.from, to: msg.to, content, timestamp: msg.timestamp, id: msg.messageId,
      })
    })

    // Refresca también al volver al tab
    document.addEventListener('visibilitychange', onVisibilityChange)
  })

  onBeforeUnmount(() => {
    const s = getSocket()
    if (s) {
      s.off('connect')
      s.off('online_users')
      s.off('pending_messages')
      s.off('new_message')
      // no desconectamos aquí: la conexión se gestiona globalmente
    }
    document.removeEventListener('visibilitychange', onVisibilityChange)
  })

  // --------- enviar mensaje (cifrado) ----------
  async function send(text: string) {
    if (!selectedUser.value || !text) return
    const s = getSocket()
    if (!s) return
    let payload = text
    try {
      const pubPem = await opts.resolvePeerPublicKey(selectedUser.value)
      if (pubPem) payload = await encryptWithPublicKey(pubPem, text)
    } catch { /* si falla, se envía en claro (no recomendado) */ }

    const now = new Date().toISOString()
    s.emit('send_message', {
      type: 'send_message',
      to: selectedUser.value,
      content: payload,
      timestamp: now,
    })

      ; (threads.value[selectedUser.value] ||= []).push({
        from: opts.myName, to: selectedUser.value, content: text, timestamp: now,
      })
  }

  return {
    // state
    search,
    onlineUsers,      // ⬅️ por si quieres mostrar el total, etc.
    filteredUsers,
    selectedUser,
    currentThread,
    threads,
    // actions
    selectUser,
    send,
    refreshOnlineUsers, // ⬅️ por si quieres un botón "Recargar"
  }
}
