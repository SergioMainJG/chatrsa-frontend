<template>
  <RouterView />
</template>

<script setup lang="ts">
// import SignupChat from './auth/register/SignupChat.vue'
// En el padre que monta <LoginChat />
import { RouterView } from 'vue-router'

// function handleLoginSuccess({ user, token, messages }: any) {
//   // 1) Persistir auth antes de navegar (el guard lo requiere)
//   saveLogin({ user, token, messages: messages ?? [] })
//   // 2) Abrir WS (opcional; el guard también lo hará)
//   ensureSocket(token)
//   // 3) Ir al home del chat del usuario autenticado
//   router.push({ name: 'chatHome', params: { username: user.name } })
// }

// import { ref, reactive, onBeforeUnmount } from 'vue'
// import { io, Socket } from 'socket.io-client'
// import type { LoginRequest, LoginResponse, User } from './types/auth.types'
// import type { Message, NewMessageResponse, SendMessageRequest } from './types/message.types'

// // --- STATE ---
// const credentials = reactive<LoginRequest>({ name: '', password: '' })
// const user = ref<User | null>(null)
// const token = ref<string | null>(null)
// const messages = ref<Message[]>([])
// const onlineUsers = ref<string[]>([])
// const newMessage = ref('')
// const recipient = ref<string | null>(null)
// const error = ref<string | null>(null)

// let socket: Socket | null = null

// const wsPath = 'ws://localhost:3000'
// const authPath = 'http://localhost:3000/api/auth'

// // --- API CALLS ---
// const loginUser = async (creds: LoginRequest): Promise<LoginResponse | null> => {
//   try {
//     const res = await fetch(`${authPath}/login`, {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify(creds),
//     })
//     if (!res.ok) {
//       const body = await res.json()
//       throw new Error(body.error || 'Login failed')
//     }
//     return await res.json()
//   } catch (e: any) {
//     error.value = e.message
//     return null
//   }
// }
</script>
<style>
/* =====================================================
   Global Stylesheet (global.css)
   - Consolidated styles for Chat + Auth pages
   - Ready to import in Vue (App.vue or main.ts)
   - Non-invasive defaults + utility classes
   ===================================================== */

/* -----------------------------
   CSS Variables (Design Tokens)
   ----------------------------- */
:root {
  --color-primary: #667eea;
  --color-secondary: #764ba2;
  --color-accent-1: #cc0060;
  --color-accent-2: #00ffff;

  --bg-dark: #171c23;
  --bg-darker: #0e1115;
  --bg-light: #ffffff;

  --text-light: #e2e8f0;
  --text-muted: #cbd5e0;
  --text-dark: #111827;

  --border-color: #ddd;
  --shadow-md: 0 5px 15px rgba(0, 0, 0, 0.2);

  --radius-sm: 4px;
  --radius-md: 10px;
  --radius-lg: 20px;
  --radius-xl: 30px;

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;

  --container-max: 1200px;
}

/* -----------------------------
   Base Reset (minimal & safe)
   ----------------------------- */
*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body,
#app {
  height: 100%;
}

html {
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  color: var(--text-dark);
  background: var(--bg-light);
  line-height: 1.5;
}

/* Optional page backdrop you can use per-view */
.gradient-bg {
  background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%);
  min-height: 100vh;
}

/* Helpful wrapper to center content vertically */
.page-center {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-6);
}

/* -----------------------------
   Typography & Links
   ----------------------------- */
h1,
h2,
h3,
h4,
h5,
h6 {
  margin: 0 0 var(--space-4);
  line-height: 1.2;
  color: var(--text-dark);
}

p {
  margin: 0 0 var(--space-4);
}

a {
  color: var(--color-primary);
  text-decoration: none;
}
a:hover {
  color: var(--color-secondary);
  text-decoration: underline;
}

/* -----------------------------
   Utilities
   ----------------------------- */
.container {
  width: 100%;
  max-width: var(--container-max);
  margin: 0 auto;
  padding-left: var(--space-6);
  padding-right: var(--space-6);
}

.flex {
  display: flex;
}
.flex-col {
  flex-direction: column;
}
.items-center {
  align-items: center;
}
.justify-center {
  justify-content: center;
}
.gap-2 {
  gap: var(--space-2);
}
.gap-3 {
  gap: var(--space-3);
}
.gap-4 {
  gap: var(--space-4);
}
.rounded {
  border-radius: var(--radius-sm);
}
.rounded-md {
  border-radius: var(--radius-md);
}
.rounded-lg {
  border-radius: var(--radius-lg);
}
.shadow-md {
  box-shadow: var(--shadow-md);
}

/* Dark surface helpers */
.surface-dark {
  background-color: var(--bg-dark);
  color: var(--text-light);
}
.surface-darker {
  background-color: var(--bg-darker);
  color: var(--text-light);
}

/* -----------------------------
   Cards / Panels
   ----------------------------- */
.card {
  background: var(--bg-light);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  padding: var(--space-6);
}

.card--glass {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

/* -----------------------------
   Buttons
   ----------------------------- */
.btn {
  --btn-bg: var(--color-primary);
  --btn-bg-hover: var(--color-secondary);
  --btn-color: #fff;

  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: 10px 15px;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  background: var(--btn-bg);
  color: var(--btn-color);
  transition: all 0.3s ease;
}

.btn:hover {
  background: var(--btn-bg-hover);
  transform: translateY(-1px);
}
.btn:active {
  transform: scale(0.98);
}

.btn--gradient {
  background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
}
.btn--icon {
  width: 40px;
  height: 40px;
  border-radius: 999px;
  padding: 0;
  font-size: 1.1rem;
}

/* Back button used in chat (mobile) */
.back-btn {
  display: none;
  background: linear-gradient(to bottom right, var(--color-primary), var(--color-secondary));
  border: 0;
  width: 40px;
  height: 40px;
  border-radius: 100%;
  color: #000;
  font-size: 1.4rem;
  margin-right: 10px;
  cursor: pointer;
  transition: color 0.2s;
}
.back-btn:hover {
  color: var(--color-primary);
}

/* -----------------------------
   Inputs & Forms
   ----------------------------- */
.input,
input[type='text'],
input[type='password'],
input[type='email'],
textarea {
  width: 100%;
  padding: 12px 15px;
  border: 1.5px solid var(--border-color);
  border-radius: var(--radius-sm);
  font-size: 14px;
  outline: none;
  background-color: #fff;
  color: #000;
  transition: all 0.3s ease;
}
.input::placeholder,
input::placeholder,
textarea::placeholder {
  color: var(--color-primary);
  opacity: 1;
}
.input:focus,
input:focus,
textarea:focus {
  border-color: #999;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-group {
  margin-bottom: var(--space-4);
}
.label {
  display: block;
  margin-bottom: var(--space-2);
  font-weight: 600;
  color: #555;
}

/* -----------------------------
   Avatars & Badges
   ----------------------------- */
.avatar,
.user-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(to bottom right, var(--color-primary), var(--color-secondary));
  color: var(--bg-darker);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  font-weight: bold;
  text-transform: uppercase;
  box-shadow: 0 0 8px rgba(0, 255, 255, 0.4);
}

.badge,
.user-badge {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(to bottom right, var(--color-primary), var(--color-secondary));
  color: #fff;
  font-weight: 700;
  font-size: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* -----------------------------
   Tabs
   ----------------------------- */
.tabs {
  display: flex;
  border: 1px solid var(--border-color);
  background-color: var(--bg-darker);
}
.tab-btn,
.tab {
  flex: 1;
  padding: 12px 10px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 13px;
  color: var(--text-muted);
  border-bottom: 2px solid transparent;
  transition: background-color 0.2s;
}
.tab-btn:hover,
.tab:hover {
  background-color: #333333;
  color: #e2e8f0;
}
.tab-btn.active,
.tab--active {
  color: #cbd5e0;
  border-bottom-color: #333;
  font-weight: 500;
}

/* -----------------------------
   Scrollbars (WebKit)
   ----------------------------- */
.scrollbar-thin::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.scrollbar-thin::-webkit-scrollbar-thumb {
  background-color: #ccc;
  border-radius: 3px;
}
.scrollbar-thin::-webkit-scrollbar-thumb:hover {
  background-color: #999;
}

/* Apply to specific containers if desired */
.user-list.scrollbar,
.chat-messages.scrollbar {
  scrollbar-width: thin;
}

/* -----------------------------
   Animations & Motion
   ----------------------------- */
@keyframes shake {
  0%,
  100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-8px);
  }
  75% {
    transform: translateX(8px);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-in {
  animation: fadeIn 0.6s ease-out;
}

/* Respect reduced motion */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* -----------------------------
   Dark Mode (automatic)
   ----------------------------- */
@media (prefers-color-scheme: dark) {
  body {
    background: var(--bg-dark);
    color: var(--text-light);
  }

  .card {
    background: #2d3748;
    color: var(--text-light);
  }
  .label {
    color: var(--text-muted);
  }

  .input,
  input,
  textarea {
    background: #4a5568;
    border-color: #4a5568;
    color: var(--text-light);
  }
  .input:focus,
  input:focus,
  textarea:focus {
    background: #2d3748;
    border-color: var(--color-primary);
  }
}

/* -----------------------------
   Responsive helpers
   ----------------------------- */
@media (max-width: 768px) {
  .back-btn {
    display: inline-flex;
  }
  .container {
    padding-left: var(--space-4);
    padding-right: var(--space-4);
  }
}

@media (max-width: 480px) {
  .btn {
    padding: 12px;
    font-size: 14px;
  }
  .card {
    border-radius: var(--radius-md);
    padding: var(--space-5);
  }
}

/* -----------------------------
   Accessibility helpers
   ----------------------------- */
.visually-hidden {
  position: absolute !important;
  height: 1px;
  width: 1px;
  overflow: hidden;
  clip: rect(1px, 1px, 1px, 1px);
  white-space: nowrap;
  border: 0;
  padding: 0;
  margin: -1px;
}
</style>
