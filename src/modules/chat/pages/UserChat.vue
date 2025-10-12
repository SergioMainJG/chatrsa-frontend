<!-- src/views/UserChat.vue -->
<template>
  <section class="chat-main">
    <header class="chat-header">
      <button class="back-btn" type="button" aria-label="Volver" @click="handleBack">←</button>
      <h1>{{ chatTitle }}</h1>
    </header>

    <section class="chat-messages" ref="listRef">
      <div v-if="!hasActiveChat" class="empty-chat">
        <h2>¡Bienvenido!</h2>
        <p>Selecciona un chat en la lista para comenzar a conversar.</p>
      </div>
      <template v-else>
        <article
          v-for="m in messages"
          :key="m.id"
          class="message"
          :class="m.sender === 'local' ? 'message-local' : 'message-foreign'"
        >
          <header class="message__meta">
            <span class="message__sender">
              {{ m.sender === 'local' ? 'Tú' : otherUsername }}
            </span>
            <time class="message__time">{{ formatTime(m.timestamp) }}</time>
          </header>
          <p class="message__text">{{ m.text }}</p>
        </article>

        <div v-if="loading" class="loading">Cargando...</div>
        <div v-if="error" class="error">{{ error }}</div>
      </template>
    </section>

    <footer class="chat-input-section" :class="{ 'chat-input-section--disabled': !hasActiveChat }">
      <form class="message-form" @submit.prevent="onSend">
        <input
          v-model="draft"
          type="text"
          class="message-input"
          :placeholder="hasActiveChat ? 'Escribe un mensaje…' : 'Selecciona un chat para enviar mensajes'"
          autocomplete="off"
          :disabled="sending || !hasActiveChat"
        />
        <button class="send-btn" :disabled="sending || !hasActiveChat || !draft.trim()" type="submit">
          <span v-if="sending">Enviando…</span>
          <span v-else>Enviar</span>
        </button>
      </form>
    </footer>
  </section>
</template>

<script setup lang="ts">
import { ref, watch, computed, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import { getMessages, sendMessage, type UiMessage } from '@/services/message.service'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const token = computed(() => auth.token)
const currentUserId = computed(() => auth.currentUserId)
const currentUsername = computed(() => auth.currentUsername)

const requestedUsername = computed(() => {
  const raw = route.query.with
  if (Array.isArray(raw)) {
    return raw[0] ?? ''
  }
  return typeof raw === 'string' ? raw : ''
})

const chatRoomParam = computed(() => route.params.chatRoom as string | undefined)

const otherUsername = computed(() => {
  const explicit = requestedUsername.value.trim()
  if (explicit) {
    return explicit
  }

  const chatRoom = chatRoomParam.value
  const current = currentUsername.value ?? ''
  if (!chatRoom) {
    return ''
  }

  const participants = chatRoom
    .split('-')
    .map((part) => part.trim())
    .filter(Boolean)

  if (!participants.length) {
    return ''
  }

  if (current) {
    const other = participants.find(
      (participant) => participant.toLowerCase() !== current.toLowerCase()
    )
    if (other) {
      return other
    }
  }

  const fallback = participants[participants.length - 1] ?? ''
  if (current && fallback.toLowerCase() === current.toLowerCase()) {
    return ''
  }
  return fallback
})

const hasActiveChat = computed(() => Boolean(otherUsername.value))
const chatTitle = computed(() =>
  hasActiveChat.value && otherUsername.value
    ? `Chat con ${otherUsername.value}`
    : 'Selecciona un chat'
)

const messages = ref<UiMessage[]>([])
const loading = ref(false)
const sending = ref(false)
const error = ref<string | null>(null)
const draft = ref('')

const listRef = ref<HTMLElement | null>(null)

function scrollToBottom() {
  nextTick(() => {
    const el = listRef.value
    if (!el) return
    el.scrollTop = el.scrollHeight
  })
}

function formatTime(d: Date) {
  try {
    return new Date(d).toLocaleString()
  } catch {
    return ''
  }
}

async function handleBack() {
  const historyLength = window.history.length
  if (historyLength > 1) {
    router.back()
    return
  }

  const username = currentUsername.value ?? auth.username
  if (username) {
    await router.push({ name: 'user-home', params: { username } })
    return
  }

  await router.push({ name: 'login' })
}

let activeFetchId = 0
async function loadMessages() {
  const authToken = token.value
  const userId = currentUserId.value
  const other = otherUsername.value.trim()

  if (!authToken || !userId || !other) {
    return
  }

  const fetchId = ++activeFetchId
  loading.value = true
  error.value = null

  try {
    const { messages: msgs, error: err } = await getMessages(authToken, other, userId)
    if (fetchId !== activeFetchId) {
      return
    }

    if (err) {
      error.value = err
      messages.value = []
      return
    }

    messages.value = msgs
    scrollToBottom()
  } finally {
    if (fetchId === activeFetchId) {
      loading.value = false
    }
  }
}

async function onSend() {
  const authToken = token.value
  const userId = currentUserId.value
  const other = otherUsername.value.trim()

  if (!authToken || !userId || !other) {
    return
  }

  const content = draft.value.trim()
  if (!content) return

  sending.value = true
  const res = await sendMessage(authToken, other, content, userId)
  sending.value = false

  if (!res.success || !res.message) {
    error.value = res.error ?? 'No se pudo enviar el mensaje'
    return
  }

  error.value = null
  messages.value.push(res.message)
  draft.value = ''
  scrollToBottom()
}

watch(
  [() => otherUsername.value, () => currentUserId.value, () => token.value],
  ([other, userId, authToken]) => {
    if (!other || !userId || !authToken) {
      activeFetchId += 1
      messages.value = []
      loading.value = false
      if (!other) {
        error.value = null
        draft.value = ''
      }
      return
    }

    loadMessages()
  },
  { immediate: true }
)
</script>

<style scoped>
.chat-main {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #171c23;
  color: #e5e5e5;
  border-radius: 20px;
  border: 1px solid #1f2937;
  overflow: hidden;
}

.chat-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px;
  background-color: #0e1115;
}

.chat-header h1 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: #764ba2;
}

.back-btn {
  display: none;
  background: linear-gradient(to bottom right, #667eea, #764ba2);
  border: 0;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  color: #0e1115;
  font-size: 1.4rem;
  margin-right: 10px;
  cursor: pointer;
  transition: color 0.2s ease;
}

.back-btn:hover {
  color: #667eea;
}

.chat-messages {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 15px;
  background-color: #171c23;
}

.empty-chat {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  color: #9ca3af;
  font-size: 1.05rem;
  opacity: 0.85;
  padding: 2rem 1rem;
}

.empty-chat h2 {
  margin: 0 0 0.5rem;
  color: #764ba2;
}

.message {
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 10px;
  font-size: 14px;
  line-height: 1.4;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.message-foreign {
  align-self: flex-start;
  background-color: #667eea;
  color: #0e1115;
}

.message-local {
  align-self: flex-end;
  background-color: #764ba2;
  color: #0e1115;
}

.message__meta {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
  opacity: 0.8;
}

.message__sender {
  font-weight: 600;
}

.message__text {
  margin: 0;
  word-break: break-word;
  white-space: pre-wrap;
}

.message__time {
  font-variant-numeric: tabular-nums;
}

.chat-input-section {
  padding: 20px;
  background-color: #171c23;
  border-top: 1px solid #1f2937;
}

.chat-input-section--disabled {
  opacity: 0.6;
  pointer-events: none;
}

.message-form {
  display: flex;
  gap: 10px;
  align-items: center;
}

.message-input {
  flex: 1;
  padding: 12px 15px;
  border: 1px solid #2b2b2b;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  background-color: #0b0d12;
  color: #e5e5e5;
}

.message-input::placeholder {
  color: #667eea;
  opacity: 1;
}

.message-input:focus {
  border-color: #667eea;
}

.send-btn {
  padding: 12px 18px;
  background-color: #667eea;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  color: #0e1115;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s ease;
}

.send-btn:hover {
  background-color: #764ba2;
}

.send-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading {
  text-align: center;
  opacity: 0.8;
  font-size: 0.9rem;
}

.error {
  text-align: center;
  color: #ef4444;
  font-size: 0.9rem;
}

.chat-messages::-webkit-scrollbar {
  width: 6px;
}

.chat-messages::-webkit-scrollbar-thumb {
  background-color: #4b5563;
  border-radius: 3px;
}

.chat-messages::-webkit-scrollbar-thumb:hover {
  background-color: #9ca3af;
}

@media (max-width: 768px) {
  .back-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .chat-main {
    border-radius: 0;
    min-height: 100vh;
  }

  .message {
    max-width: 85%;
  }
}
</style>
