import { createRouter, createWebHashHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import LoginChat from '@/modules/landing/pages/LoginChat.vue'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'login',
      component: LoginChat,
      meta: { requiresGuest: true }
    },
    {
      path: '/signup',
      name: 'signup',
      component: () => import('@/modules/landing/pages/SignupChat.vue'),
      meta: { requiresGuest: true }
    },
    {
      path: '/u/:username',
      name: 'user-home',
      component: () => import('@/modules/chat/pages/UserChat.vue'),
      meta: { requiresAuth: true },
      beforeEnter: (to, from, next) => {
        const authStore = useAuthStore()

        // Verificar que el usuario de la URL coincida con el usuario autenticado
        if (authStore.username !== to.params.username) {
          next({ name: 'login' })
          return
        }

        next()
      }
    },
    {
      path: '/u/:username/:chatRoom',
      name: 'user-chat',
      component: () => import('@/modules/chat/pages/UserChat.vue'),
      meta: { requiresAuth: true },
      beforeEnter: (to, from, next) => {
        const authStore = useAuthStore()

        // Verificar que el usuario de la URL coincida con el usuario autenticado
        if (authStore.username !== to.params.username) {
          next({ name: 'login' })
          return
        }

        // Verificar que el chatRoom contenga el nombre del usuario
        const chatRoom = to.params.chatRoom as string
        const participants = chatRoom.split('-')

        if (!participants.includes(authStore.username as string)) {
          next({ name: 'user-home', params: { username: authStore.username } })
          return
        }

        next()
      }
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ]
})

// Guard global para proteger rutas
router.beforeEach((to, from, next) => {
  console.log('🛣️  Router guard - Navegando de', from.path, 'a', to.path)

  const authStore = useAuthStore()

  // Verificar autenticación
  const isAuthenticated = authStore.verifyToken()

  console.log('🔐 Estado de autenticación:', isAuthenticated)
  console.log('👤 Usuario en store:', authStore.username)
  console.log('🎫 Token en store:', authStore.token ? 'Presente' : 'Ausente')

  // Si la ruta requiere autenticación
  if (to.meta.requiresAuth && !isAuthenticated) {
    console.log('❌ Ruta requiere auth pero usuario no autenticado')
    console.log('🔄 Redirigiendo a login')
    next({ name: 'login' })
    return
  }

  // Si la ruta requiere ser invitado (no autenticado)
  if (to.meta.requiresGuest && isAuthenticated) {
    console.log('✅ Usuario autenticado intentando acceder a ruta de invitado')
    console.log('🔄 Redirigiendo a chat principal')
    next({ name: 'user-home', params: { username: authStore.username } })
    return
  }

  console.log('✅ Permitiendo navegación')
  next()
})

export default router