<template>
  <div
    class="gradient-bg"
    style="min-height: 100vh; display: flex; align-items: center; justify-content: center"
  >
    <div class="container" :class="{ 'chat-active': !!selectedUser }">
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
              aria-label="Search users"
              style="padding-left: 35px"
              v-model.trim="search"
            />
          </div>
        </section>

        <!-- Solo Friends (quitamos Received Request) -->
        <nav class="tabs">
          <button class="tab-btn active">Friends</button>
        </nav>

        <section class="user-list scrollbar-thin">
          <ul>
            <li v-for="u in filteredUsers" :key="u" class="user-item" @click="selectUser(u)">
              <span class="user-label">{{ u }}</span>
            </li>
          </ul>
        </section>
      </aside>

      <!-- Main chat -->
      <main class="chat-main">
        <header class="chat-header">
          <button class="back-btn" aria-label="Volver atrás" @click="selectedUser = null">←</button>
          <h1>Chat with {{ selectedUser ?? meName }}</h1>
          <!-- Botón Logout (esquina derecha) -->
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
          <!-- HOME: bienvenida con imagen cuando no hay chat seleccionado -->
          <div v-if="!selectedUser" class="empty-chat" style="text-align: center">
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
              v-for="(m, idx) in currentThread"
              :key="idx"
              class="message"
              :class="m.from === meName ? 'message-local' : 'message-foreign'"
            >
              <p>{{ m.content }}</p>
            </article>
          </template>
        </section>

        <!-- Input SOLO si hay chat activo -->
        <footer v-if="selectedUser" class="chat-input-section">
          <form class="message-form" @submit.prevent="onSend">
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
import { onMounted, ref } from 'vue'
import { getUser, getToken, clearAuth } from '@/services/auth'
import { useChatSocket } from '@/auth/chat/useChatSocket'
import type { Message } from '@/types/message.types'
import { disconnectSocket } from '@/services/socket'
import router from '@/router'

// Usuario autenticado (guard ya lo aseguró)
const me = getUser()!
const meName = me.name

// Imagen desde /public/IMG/… (mejor URL-encode si hay espacios/acentos)
const logoUrl = '/background-homepage.png'

// Conexión/chat via composable
const token = getToken() || ''

// Resuelve llave pública del peer (si aún no tienes endpoint, devuelve null y envía en claro)
async function resolvePeerPublicKey(userName: string): Promise<string | null> {
  try {
    const res = await fetch(`/api/keys/${encodeURIComponent(userName)}`)
    if (!res.ok) return null
    const data = await res.json()
    return data.publicKeyPem || null
  } catch {
    return null
  }
}

// Tu privada (si no gestionas PKI aún, devuelve null y recibe en claro)
async function getMyPrivateKey(): Promise<string | null> {
  return localStorage.getItem('myPrivateKeyPem')
}

const { search, filteredUsers, selectedUser, currentThread, send, selectUser, refreshOnlineUsers } =
  useChatSocket({
    token,
    myName: meName,
    initialMessages: [] as Message[],
    resolvePeerPublicKey,
    getMyPrivateKey,
  })

const draft = ref('')
function onSend() {
  if (!draft.value) return
  send(draft.value)
  draft.value = ''
}
async function logout() {
  // 1) Cerrar WS
  disconnectSocket()
  // 2) Limpiar credenciales
  clearAuth()
  // 3) Volver al login
  await router.push({ name: 'login' })
}
onMounted(() => {
  // 👉 si la conexión ya está abierta (p. ej., tras recarga), pide la lista
  refreshOnlineUsers()
})
</script>

<!-- Sin estilos locales: usa tus globales -->
<style scoped>
/* ======= Shell ======= */
.container {
  /* sobreescribe utilidades globales que agregan padding/gaps */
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

/* ======= Sidebar ======= */
.sidebar {
  width: 260px; /* ancho fijo como en el mock */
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
  display: grid;
  grid-template-columns: 48px 1fr;
  column-gap: 12px;
  align-items: center;
}
.user-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(to bottom right, var(--color-primary), var(--color-secondary));
  color: #fff;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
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
.search {
  padding-left: 34px;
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
  color: var(--text-muted);
  font-size: 13px;
  cursor: default; /* es solo título "Friends" */
}
.tab-btn.active {
  color: var(--text-light);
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
}
.user-item:hover {
  background: rgba(255, 255, 255, 0.06);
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
}
.user-label {
  color: var(--text-light);
  font-size: 14px;
}

/* ======= Main chat ======= */
.chat-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #151a22; /* un poco más claro que bg-darker para contraste */
}

.chat-header {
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
}

/* contenido scrollable */
.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  background: #12161d;
}

/* Bienvenida centrada como en el mock */
.empty-chat {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 10px;
}
.empty-chat .logo {
  width: min(260px, 60%);
  height: auto;
  opacity: 0.95;
}

/* Mensajería (cuando sí haya chat) */
.message {
  max-width: 62%;
  padding: 12px 16px;
  border-radius: 10px;
  font-size: 14px;
  line-height: 1.4;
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

/* ======= Responsive (mobile) ======= */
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
.chat-header {
  position: relative;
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
</style>
