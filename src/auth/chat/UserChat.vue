<!-- src/auth/chat/UserChat.vue -->
<template>
  <div
    class="gradient-bg"
    style="min-height: 100vh; display: flex; align-items: center; justify-content: center"
  >
    <div class="container" :class="{ 'chat-active': !!store.selectedUser }">
      <!-- Sidebar -->
      <aside class="sidebar">
        <section class="user-profile">
          <header class="profile-header">
            <h2
              class="label"
              style="font-weight: 400; font-size: 12px; color: var(--color-primary); margin: 0"
            >
              Your username:
            </h2>
            <p class="username" style="margin: 0; color: var(--color-secondary); font-weight: 600">
              {{ meName }}
            </p>
          </header>
        </section>

        <section class="search-section">
          <div class="search-box">
            <svg class="search-icon" width="16" height="16" viewBox="0 0 16 16">
              <circle cx="6" cy="6" r="4" stroke="currentColor" fill="none" stroke-width="1.5" />
              <path d="M9 9L13 13" stroke="currentColor" stroke-width="1.5" />
            </svg>
            <input
              type="search"
              class="input search"
              placeholder="Search user"
              style="padding-left: 35px"
              v-model.trim="search"
            />
          </div>
        </section>

        <nav class="tabs">
          <button class="tab-btn active">Online Users ({{ filteredUsers.length }})</button>
        </nav>

        <section class="user-list scrollbar-thin">
          <ul v-if="filteredUsers.length">
            <li
              v-for="u in filteredUsers"
              :key="u"
              class="user-item"
              @click="store.selectUser(u)"
              :class="{ active: store.selectedUser === u }"
            >
              <span class="user-badge">{{ getInitial(u) }}</span>
              <span class="user-label">{{ u }}</span>
            </li>
          </ul>
          <p v-else style="text-align: center; color: #999; padding: 20px; font-size: 14px">
            {{
              store.onlineUsers.length === 0
                ? 'No hay usuarios online'
                : 'No se encontraron usuarios'
            }}
          </p>
        </section>
      </aside>

      <!-- Main chat -->
      <main class="chat-main">
        <header class="chat-header">
          <button class="back-btn" aria-label="Volver atrás" @click="store.selectedUser = null">
            ←
          </button>
          <h1>
            {{ store.selectedUser ? `Chat with ${store.selectedUser}` : `Welcome, ${meName}` }}
          </h1>
          <button
            class="logout-btn"
            @click="logout"
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
          >
            Cerrar sesión
          </button>
        </header>

        <section class="chat-messages scrollbar-thin">
          <!-- HOME: bienvenida cuando no hay chat seleccionado -->
          <div v-if="!store.selectedUser" class="empty-chat" style="text-align: center">
            <img
              class="logo"
              :src="logoUrl"
              alt="logo"
              style="max-width: 240px; width: 60%; height: auto; opacity: 0.9"
            />
            <h2 style="color: var(--color-secondary); margin-top: 12px">¡Bienvenido!</h2>
            <p style="color: #aaa">Selecciona un chat en la lista para comenzar a conversar.</p>
          </div>

          <!-- Hilo de chat -->
          <template v-else>
            <article
              v-for="(m, idx) in store.currentThread"
              :key="`${m.timestamp}-${idx}`"
              class="message"
              :class="m.from === meName ? 'message-local' : 'message-foreign'"
            >
              <p>{{ m.content }}</p>
              <small class="message-meta">{{ formatTime(m.timestamp) }}</small>
            </article>
          </template>
        </section>

        <!-- Input SOLO si hay chat activo -->
        <footer v-if="store.selectedUser" class="chat-input-section">
          <form class="message-form" @submit.prevent="handleSendMessage">
            <input
              v-model.trim="draft"
              type="text"
              class="input message-input"
              placeholder="Escribe un mensaje…"
              aria-label="Message input"
            />
            <button type="submit" class="btn btn--gradient send-btn" aria-label="Send message">
              Enviar
            </button>
          </form>
        </footer>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getUser, getToken, clearAuth } from '@/services/auth'
import { useChatStore } from '@/store/chat'
import { useChatSocket } from '@/auth/chat/useChatSocket'
import { disconnectSocket } from '@/services/socket'
import { ensureMyKeyPair } from '@/auth/chat/useCrypto' // ← asegura/usa llaves desde .env o genera

const router = useRouter()
const store = useChatStore()

const me = getUser()!
const meName = me.name
const token = getToken() || ''

// si tu template usa esta imagen, la dejamos
const logoUrl = '/background-homepage.png'
const draft = ref('')

// ---------- Claves públicas (sin endpoint) ----------
/** Lee un mapa opcional de públicas por usuario desde VITE_PUBKEYS (JSON en .env) */
function readEnvPubKeys(): Record<string, string> {
  try {
    const raw = import.meta.env.VITE_PUBKEYS as string | undefined
    return raw ? (JSON.parse(raw) as Record<string, string>) : {}
  } catch {
    console.warn('[crypto] VITE_PUBKEYS is not valid JSON')
    return {}
  }
}
const ENV_PUBKEYS = readEnvPubKeys()

// Cache simple en memoria para públicas por usuario
const pubPemCache = new Map<string, string>()

/** Resuelve la pública del peer: 1) cache, 2) VITE_PUBKEYS[user], 3) PUBLIC_KEY_RSA única, 4) null */
// pública por-usuario desde VITE_PUBKEYS (JSON) o una única desde VITE_PUBLIC_KEY_RSA
async function resolvePeerPublicKey(userName: string): Promise<string | null> {
  const cached = pubPemCache.get(userName)
  if (cached) return cached

  const pemFromMap = ENV_PUBKEYS[userName]
  if (typeof pemFromMap === 'string' && pemFromMap.includes('BEGIN PUBLIC KEY')) {
    pubPemCache.set(userName, pemFromMap)
    return pemFromMap
  }

  // ⬅️ usar VITE_PUBLIC_KEY_RSA
  const singlePem = import.meta.env.VITE_PUBLIC_KEY_RSA as string | undefined
  if (singlePem && singlePem.includes('BEGIN PUBLIC KEY')) {
    pubPemCache.set(userName, singlePem)
    return singlePem
  }

  return null
}

async function getMyPrivateKey(): Promise<string | null> {
  // ⬅️ usar VITE_PRIVATE_KEY_RSA primero; si no, localStorage
  const envPriv = import.meta.env.VITE_PRIVATE_KEY_RSA as string | undefined
  if (envPriv && envPriv.includes('PRIVATE KEY')) return envPriv
  return localStorage.getItem('myPrivateKeyPem')
}

// ---------- Socket/chat ----------
const { search, send, refreshOnlineUsers } = useChatSocket({
  token,
  myName: meName,
  // si usas mensajes iniciales, añade: initialMessages: [] as Message[],
  resolvePeerPublicKey,
  getMyPrivateKey,
})

// La búsqueda usa tu store (interfaz original), filtrando al propio usuario
const filteredUsers = computed(() => {
  return store.filteredUsers(search.value).filter((u) => u !== meName)
})

// ---------- Utilidades UI originales ----------
function getInitial(username: string): string {
  if (!username || typeof username !== 'string') return '?'
  return username.charAt(0).toUpperCase()
}

function formatTime(timestamp: string): string {
  try {
    return new Date(timestamp).toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}

function handleSendMessage() {
  if (!draft.value.trim()) return
  send(draft.value) // ← tu useChatSocket ya loguea plaintext y cifrado
  draft.value = ''
}

async function logout() {
  disconnectSocket()
  clearAuth()
  store.reset()
  await router.push({ name: 'login' })
}

// Al montar: asegurar par de claves y refrescar usuarios online (misma UX que tenías)
onMounted(async () => {
  await ensureMyKeyPair() // usa PRIVATE_KEY_RSA/PUBLIC_KEY_RSA del .env o genera y guarda en localStorage
  refreshOnlineUsers()
})
</script>

<style scoped>
.container {
  display: flex;
  width: 100%;
  max-width: 1200px;
  height: 88vh;
  margin: 0;
  padding: 0;
  border-radius: var(--radius-xl);
  overflow: hidden;
  background: var(--bg-dark);
  box-shadow: var(--shadow-md);
}

.sidebar {
  width: 260px;
  background-color: var(--bg-darker);
  display: flex;
  flex-direction: column;
  border-right: 1px solid rgba(255, 255, 255, 0.08);
}

.user-profile {
  padding: 16px 16px 8px;
  background-color: var(--bg-darker);
}

.profile-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.username {
  font-size: 14px;
  color: var(--color-secondary);
  font-weight: 600;
}

.search-section {
  padding: 10px 16px;
  background-color: var(--bg-darker);
}

.search-box {
  position: relative;
}

.search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: #9aa0a6;
}

.tabs {
  display: flex;
  background: var(--bg-darker);
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.tab-btn {
  flex: 1;
  padding: 10px 12px;
  background: none;
  border: none;
  color: var(--text-light);
  font-size: 13px;
  cursor: default;
  font-weight: 600;
}

.user-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}

.user-list ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.user-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background 0.2s;
}

.user-item:hover {
  background: rgba(255, 255, 255, 0.06);
}

.user-item.active {
  background: rgba(102, 126, 234, 0.2);
}

.user-badge {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(to bottom right, var(--color-primary), var(--color-secondary));
  color: #fff;
  font-weight: 700;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.user-label {
  color: var(--text-light);
  font-size: 14px;
}

.chat-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #151a22;
}

.chat-header {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 18px;
  background: #0f141b;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.chat-header h1 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-light);
}

.back-btn {
  display: none;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  border: 0;
  background: linear-gradient(to bottom right, var(--color-primary), var(--color-secondary));
  color: #000;
  font-size: 1.2rem;
  cursor: pointer;
  transition: filter 0.2s;
}

.back-btn:hover {
  filter: brightness(1.1);
}

.logout-btn {
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  padding: 8px 12px;
  border: none;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
  color: #fff;
  transition:
    filter 0.2s ease,
    transform 0.2s ease;
}

.logout-btn:hover {
  filter: brightness(1.05);
  transform: translateY(-50%) translateY(-1px);
}

.logout-btn:active {
  transform: translateY(-50%) scale(0.98);
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  background: #12161d;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.empty-chat {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 10px;
}

.message {
  max-width: 62%;
  padding: 12px 16px;
  border-radius: 10px;
  font-size: 14px;
  line-height: 1.4;
  word-wrap: break-word;
}

.message-foreign {
  align-self: flex-start;
  background: var(--color-primary);
  color: #000;
}

.message-local {
  align-self: flex-end;
  background: var(--color-secondary);
  color: #000;
}

.message-meta {
  display: block;
  font-size: 10px;
  opacity: 0.7;
  margin-top: 4px;
}

.chat-input-section {
  padding: 14px 18px;
  background: #0f141b;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.message-form {
  display: flex;
  align-items: center;
  gap: 10px;
}

.message-input {
  flex: 1;
}

@media (max-width: 768px) {
  .container {
    height: 92vh;
  }

  .back-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .sidebar,
  .chat-main {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    transition: transform 0.28s ease;
  }

  .chat-main {
    transform: translateX(100%);
  }

  .container.chat-active .sidebar {
    transform: translateX(-100%);
  }

  .container.chat-active .chat-main {
    transform: translateX(0);
  }
}
</style>
