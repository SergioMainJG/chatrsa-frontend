// src/composables/useChatSocket.ts
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { ensureSocket, getSocket } from '@/services/socket'
import type { Message } from '@/types/message.types'
import type {
  OnlineUsersResponse,
  PendingMessagesResponse,
  NewMessageResponse,
  GetOnlineUsersRequest,
} from '@/types/message.types'
import { encryptWithPublicKey, decryptWithPrivateKey } from '@/auth/chat/useCrypto'

type KeyResolver = (userName: string) => Promise<string | null>
type MyPrivateKeyProvider = () => Promise<string | null>

export function useChatSocket(opts: {
  token: string
  baseUrl?: string
  initialMessages?: Message[]
  myName: string
  resolvePeerPublicKey: KeyResolver
  getMyPrivateKey: MyPrivateKeyProvider
}) {
  const onlineUsers = ref<string[]>([])
  const search = ref('')
  const selectedUser = ref<string | null>(null)
  const threads = ref<Record<string, Message[]>>({})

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
      .filter(u => u !== opts.myName)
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

  function refreshOnlineUsers() {
    const s = getSocket()
    const payload = { type: 'get_online_users' } as const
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
    const s = ensureSocket(opts.token, opts.baseUrl)

    s.on('connect', () => {
      refreshOnlineUsers()
      s.emit('get_pending_messages', { type: 'get_pending_messages' } as any)
    })
    s.io.on('reconnect', () => refreshOnlineUsers())

    s.on('online_users', (msg: OnlineUsersResponse) => {
      onlineUsers.value = msg.users || []
    })

    s.on('pending_messages', async (msg: PendingMessagesResponse) => {
      for (const m of msg.messages) {
        if (m.content) {
          try {
            const myPriv = await opts.getMyPrivateKey()
            if (myPriv) m.content = await decryptWithPrivateKey(myPriv, m.content)
          } catch { }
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
      } catch { }
      ; (threads.value[peer] ||= []).push({
        from: msg.from, to: msg.to, content, timestamp: msg.timestamp, id: msg.messageId,
      })
    })

    document.addEventListener('visibilitychange', onVisibilityChange)
  })

  onBeforeUnmount(() => {
    const s = getSocket()
    if (s) {
      s.off('connect')
      s.off('online_users')
      s.off('pending_messages')
      s.off('new_message')
    }
    document.removeEventListener('visibilitychange', onVisibilityChange)
  })

  async function send(text: string) {
    if (!selectedUser.value || !text) return
    const s = getSocket()
    if (!s) return
    let payload = text
    try {
      const pubPem = await opts.resolvePeerPublicKey(selectedUser.value)
      if (pubPem) payload = await encryptWithPublicKey(pubPem, text)
    } catch { }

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
    search,
    onlineUsers,
    filteredUsers,
    selectedUser,
    currentThread,
    threads,
    selectUser,
    send,
    refreshOnlineUsers,
  }
}
