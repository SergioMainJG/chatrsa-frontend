<template>
  <div class="chat-container">
    <aside class="sidebar">
      <section class="user-profile">
        <div class="user-icon" id="userIcon">{{ userInitial }}</div>
        <header class="profile-header">
          <h2>Tu usuario:</h2>
          <p class="username">{{ currentUser }}</p>
        </header>
        <button class="copy-btn" @click="copyUsername" aria-label="Copiar nombre de usuario">
          📋
        </button>
      </section>

      <section class="search-section">
        <div class="search-box">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 16 16">
            <circle cx="6" cy="6" r="4" stroke="currentColor" fill="none" stroke-width="1.5" />
            <path d="M9 9L13 13" stroke="currentColor" stroke-width="1.5" />
          </svg>
          <input
            type="search"
            v-model="searchQuery"
            class="search-input"
            placeholder="Buscar usuario"
            aria-label="Buscar usuarios"
          />
        </div>
      </section>

      <nav class="tabs">
        <button class="tab-btn active">Amigos</button>
        <button class="tab-btn">Solicitudes</button>
      </nav>

      <section class="user-list">
        <ul>
          <li
            v-for="friend in filteredFriends"
            :key="friend"
            class="user-item"
            :class="{ active: selectedFriend === friend }"
            @click="selectFriend(friend)"
          >
            <span class="user-badge">{{ friend.charAt(0).toUpperCase() }}</span>
            <span class="user-label">{{ friend }}</span>
          </li>
        </ul>
      </section>
    </aside>

    <main class="chat-main">
      <header class="chat-header">
        <button class="back-btn" @click="goBack" aria-label="Volver atrás">←</button>
        <h1>{{ selectedFriend ? `Chat con ${selectedFriend}` : 'Selecciona un chat' }}</h1>
        <button v-if="selectedFriend" class="logout-btn" @click="logout">Cerrar Sesión</button>
      </header>

      <section class="chat-messages" id="chatMessages" ref="messagesContainer">
        <div v-if="!selectedFriend" class="empty-chat">
          <div class="empty-icon">💬</div>
          <h2>¡Bienvenido!</h2>
          <p>Selecciona un chat en la lista para comenzar a conversar.</p>
        </div>

        <div v-else class="messages-list">
          <article
            v-for="(message, index) in currentMessages"
            :key="index"
            class="message"
            :class="message.sender === 'local' ? 'message-local' : 'message-foreign'"
          >
            <p>{{ message.text }}</p>
            <span class="message-time">{{ formatTime(message.timestamp) }}</span>
          </article>
        </div>
      </section>

      <footer v-if="selectedFriend" class="chat-input-section">
        <form class="message-form" @submit.prevent="sendMessage">
          <input
            v-model="newMessage"
            type="text"
            class="message-input"
            placeholder="Escribe un mensaje..."
            aria-label="Campo de mensaje"
          />
          <button
            type="submit"
            class="send-btn"
            aria-label="Enviar mensaje"
            :disabled="!newMessage.trim()"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M18 2L9 11M18 2L12 18L9 11M18 2L2 8L9 11"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
        </form>
      </footer>
    </main>
  </div>
</template>

<style scoped>
.chat-container {
  display: flex;
  margin: 0;
  width: 100%;
  height: 100vh;
  overflow: hidden;
}

/* Sidebar */
.sidebar {
  width: 280px;
  background-color: #171c23;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #2d3748;
}

.user-profile {
  padding: 20px;
  background-color: #0e1115;
  position: relative;
  text-align: center;
}

.user-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(to bottom right, #667eea, #764ba2);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
  font-weight: bold;
  text-transform: uppercase;
  margin: 0 auto 15px;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.profile-header h2 {
  font-size: 12px;
  color: #667eea;
  margin-bottom: 5px;
  font-weight: normal;
}

.username {
  font-size: 16px;
  color: #e2e8f0;
  font-weight: 600;
}

.copy-btn {
  position: absolute;
  top: 20px;
  right: 20px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px;
  font-size: 18px;
  transition: transform 0.2s;
}

.copy-btn:hover {
  transform: scale(1.2);
}

.logout-btn {
  padding: 8px 16px;
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s;
}

.logout-btn:hover {
  background: #c0392b;
}

.search-section {
  padding: 15px;
  background-color: #0e1115;
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 12px;
  color: #666;
}

.search-input {
  width: 100%;
  padding: 10px 12px 10px 38px;
  border: 1px solid #2d3748;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  background-color: #171c23;
  color: #e2e8f0;
}

.search-input::placeholder {
  color: #667eea;
  opacity: 0.7;
}

.search-input:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2);
}

.tabs {
  display: flex;
  background-color: #0e1115;
  border-bottom: 1px solid #2d3748;
}

.tab-btn {
  flex: 1;
  padding: 14px 12px;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 13px;
  color: #cbd5e0;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
}

.tab-btn.active {
  color: #667eea;
  border-bottom-color: #667eea;
  font-weight: 600;
}

.tab-btn:hover {
  background-color: #1a2029;
  color: #e2e8f0;
}

.user-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}

.user-list ul {
  list-style: none;
}

.loading-users {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: #667eea;
}

.loader-small {
  border: 3px solid #2d3748;
  border-top: 3px solid #667eea;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  animation: spin 1s linear infinite;
  margin-bottom: 12px;
}

.no-users {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px 20px;
  color: #cbd5e0;
  font-size: 14px;
  text-align: center;
}

.user-badge {
  width: 42px;
  height: 42px;
  background: linear-gradient(to bottom right, #667eea, #764ba2);
  color: white;
  font-weight: bold;
  font-size: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.user-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  margin-bottom: 6px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.user-item:hover {
  background-color: #1a2029;
}

.user-item.active {
  background-color: #667eea;
}

.user-item.active .user-label {
  color: white;
  font-weight: 600;
}

.user-label {
  font-size: 15px;
  color: #cbd5e0;
}

/* Chat Main */
.chat-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #171c23;
  color: #e5e5e5;
  height: 100%;
}

.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  background-color: #0e1115;
  border-bottom: 1px solid #2d3748;
}

.chat-header h1 {
  font-size: 18px;
  font-weight: 600;
  color: #e2e8f0;
  flex: 1;
}

.back-btn {
  display: none;
  background: linear-gradient(to bottom right, #667eea, #764ba2);
  border: 0;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  color: white;
  font-size: 1.4rem;
  margin-right: 12px;
  cursor: pointer;
  transition: all 0.2s;
  align-items: center;
  justify-content: center;
}

.back-btn:hover {
  transform: scale(1.1);
}

.empty-chat {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100%;
  text-align: center;
  color: #667eea;
  opacity: 0.9;
  padding: 40px;
}

.empty-icon {
  font-size: 80px;
  margin-bottom: 20px;
  animation: float 3s ease-in-out infinite;
}

.empty-chat h2 {
  color: #667eea;
  margin-bottom: 12px;
  font-size: 24px;
}

.empty-chat p {
  color: #cbd5e0;
  font-size: 16px;
}

.loading-messages {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: #667eea;
}

.loader {
  border: 4px solid #2d3748;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

.no-messages {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: #cbd5e0;
  font-size: 14px;
  opacity: 0.7;
}

.error-message {
  background: #e74c3c;
  color: white;
  padding: 12px 24px;
  text-align: center;
  font-size: 14px;
  font-weight: 500;
}

.chat-messages {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background-color: #171c23;
}

.messages-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.message {
  max-width: 65%;
  padding: 12px 16px;
  border-radius: 12px;
  font-size: 14px;
  line-height: 1.5;
  position: relative;
  animation: messageSlide 0.3s ease-out;
}

.message-foreign {
  align-self: flex-start;
  background-color: #2d3748;
  color: #e2e8f0;
  border-bottom-left-radius: 4px;
}

.message-local {
  align-self: flex-end;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border-bottom-right-radius: 4px;
}

.message-time {
  display: block;
  font-size: 11px;
  margin-top: 4px;
  opacity: 0.7;
}

.chat-input-section {
  padding: 20px 24px;
  background-color: #0e1115;
  border-top: 1px solid #2d3748;
}

.message-form {
  display: flex;
  gap: 12px;
  align-items: center;
}

.message-input {
  flex: 1;
  padding: 14px 18px;
  border: 2px solid #2d3748;
  border-radius: 24px;
  font-size: 14px;
  outline: none;
  background-color: #171c23;
  color: #e2e8f0;
  transition: all 0.2s;
}

.message-input::placeholder {
  color: #667eea;
  opacity: 0.7;
}

.message-input:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.send-btn {
  width: 48px;
  height: 48px;
  padding: 0;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border: none;
  border-radius: 50%;
  cursor: pointer;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  flex-shrink: 0;
}

.send-btn:hover:not(:disabled) {
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.5);
}

.send-btn:active:not(:disabled) {
  transform: scale(0.95);
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Scrollbar */
.user-list::-webkit-scrollbar,
.chat-messages::-webkit-scrollbar {
  width: 6px;
}

.user-list::-webkit-scrollbar-thumb,
.chat-messages::-webkit-scrollbar-thumb {
  background-color: #667eea;
  border-radius: 3px;
}

.user-list::-webkit-scrollbar-thumb:hover,
.chat-messages::-webkit-scrollbar-thumb:hover {
  background-color: #764ba2;
}

/* Animations */
@keyframes float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

@keyframes messageSlide {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* Responsive */
@media (max-width: 768px) {
  .back-btn {
    display: flex;
  }

  .chat-container {
    position: relative;
    overflow: hidden;
  }

  .sidebar {
    width: 100%;
    height: 100vh;
    position: absolute;
    top: 0;
    left: 0;
    transition: transform 0.3s ease-in-out;
    z-index: 10;
  }

  .chat-main {
    width: 100%;
    height: 100vh;
    position: absolute;
    top: 0;
    left: 0;
    transition: transform 0.3s ease-in-out;
    transform: translateX(100%);
  }

  .chat-container.chat-active .sidebar {
    transform: translateX(-100%);
  }

  .chat-container.chat-active .chat-main {
    transform: translateX(0);
  }
}

@media (max-width: 480px) {
  .user-icon {
    width: 50px;
    height: 50px;
    font-size: 1.5rem;
  }

  .chat-header h1 {
    font-size: 16px;
  }

  .message {
    max-width: 80%;
  }
}
</style>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const searchQuery = ref('')
const selectedFriend = ref('')
const newMessage = ref('')
const messagesContainer = ref<HTMLElement | null>(null)

// Datos del usuario actual
const currentUser = computed(() => authStore.username || '')
const userInitial = computed(() => currentUser.value.charAt(0).toUpperCase())

// Lista de amigos (esto vendría de tu backend)
const friends = ref<string[]>([])

// Mensajes simulados (esto vendría de tu backend)
const messagesData = ref<
  Record<string, Array<{ text: string; sender: 'local' | 'foreign'; timestamp: Date }>>
>({})

// Filtrar amigos según búsqueda
const filteredFriends = computed(() => {
  if (!searchQuery.value) return friends.value
  return friends.value.filter((friend) =>
    friend.toLowerCase().includes(searchQuery.value.toLowerCase()),
  )
})

// Mensajes del chat actual
const currentMessages = computed(() => {
  return messagesData.value[selectedFriend.value] || []
})

// Seleccionar amigo
const selectFriend = (friend: string) => {
  selectedFriend.value = friend
  const chatRoomName = [currentUser.value, friend].sort().join('-')
  router.push(`/u/${currentUser.value}/${chatRoomName}`)

  // En móvil, activar la vista de chat
  if (window.innerWidth <= 768) {
    const container = document.querySelector('.chat-container')
    container?.classList.add('chat-active')
  }

  nextTick(() => {
    scrollToBottom()
  })
}

// Volver a la lista (móvil)
const goBack = () => {
  const container = document.querySelector('.chat-container')
  container?.classList.remove('chat-active')
}

// Enviar mensaje
const sendMessage = () => {
  if (!newMessage.value.trim() || !selectedFriend.value) return

  const message = {
    text: newMessage.value,
    sender: 'local' as const,
    timestamp: new Date(),
  }

  if (!messagesData.value[selectedFriend.value]) {
    messagesData.value[selectedFriend.value] = []
  }

  messagesData.value[selectedFriend.value].push(message)
  newMessage.value = ''

  nextTick(() => {
    scrollToBottom()
  })
}

// Copiar nombre de usuario
const copyUsername = async () => {
  try {
    await navigator.clipboard.writeText(currentUser.value)
    alert('¡Usuario copiado al portapapeles!')
  } catch (err) {
    console.error('Error al copiar:', err)
  }
}

// Cerrar sesión
const logout = () => {
  if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
    authStore.logout()
    router.push('/')
  }
}

// Formatear tiempo
const formatTime = (timestamp: Date) => {
  const hours = timestamp.getHours().toString().padStart(2, '0')
  const minutes = timestamp.getMinutes().toString().padStart(2, '0')
  return `${hours}:${minutes}`
}

// Scroll al final del chat
const scrollToBottom = () => {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

// Al montar, verificar si hay un chat en la URL
onMounted(() => {
  const chatRoom = route.params.chatRoom as string
  if (chatRoom) {
    const friendName = chatRoom.split('-').find((name) => name !== currentUser.value)
    if (friendName) {
      selectedFriend.value = friendName
    }
  }
})

// Watch para cambios en la ruta
watch(
  () => route.params.chatRoom,
  (newChatRoom) => {
    if (newChatRoom) {
      const friendName = (newChatRoom as string)
        .split('-')
        .find((name) => name !== currentUser.value)
      if (friendName) {
        selectedFriend.value = friendName
      }
    } else {
      selectedFriend.value = ''
    }
  },
)
</script>
