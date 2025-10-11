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
  const authStore = useAuthStore()
  const isAuthenticated = authStore.verifyToken()

  // Si la ruta requiere auth
  if (to.meta.requiresAuth) {
    if (!isAuthenticated) {
      next({ name: 'login' })
      return
    }
  }

  // Si la ruta es para invitados
  if (to.meta.requiresGuest) {
    if (isAuthenticated && authStore.username) {
      next({
        name: 'user-home',
        params: { username: authStore.username },
        replace: true  // Usar replace en lugar de push
      })
      return
    }
  }

  next()
})

export default router