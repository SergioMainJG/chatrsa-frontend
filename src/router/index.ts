// src/router/index.ts
import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
const LoginChat = () => import('@/auth/login/LoginChat.vue')
const SignupChat = () => import('@/auth/register/SignupChat.vue')
const UserChat = () => import('@/auth/chat/UserChat.vue')

import { getToken, getUser } from '@/services/auth'
import { ensureSocket } from '@/services/socket'

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'login', component: LoginChat, meta: { guestOnly: true } },
  { path: '/signup', name: 'signup', component: SignupChat, meta: { guestOnly: true } },

  {
    path: '/u/:username/',
    name: 'chatHome',
    component: UserChat,
    meta: { requiresAuth: true },
    props: (route) => ({ username: route.params.username }),
    children: [
      {
        path: ':room',               // e.g. "localName-foreignName"
        name: 'chatRoom',
        component: UserChat,         // o un hijo específico si lo tienes
        meta: { requiresAuth: true },
        props: (route) => ({
          username: route.params.username,
          room: route.params.room,
        }),
      },
    ],
  },

  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

router.beforeEach((to) => {
  const token = getToken()
  const me = getUser() // { id, name, password } o null

  // Rutas solo para invitados (login / signup)
  if (to.meta.guestOnly && token && me) {
    return { name: 'chatHome', params: { username: me.name } }
  }

  // Rutas protegidas
  if (to.meta.requiresAuth) {
    if (!token || !me) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }
    // Forzar que el :username de la URL sea el del usuario autenticado
    if (typeof to.params.username === 'string' && to.params.username !== me.name) {
      return { name: 'chatHome', params: { username: me.name } }
    }
    // Asegurar WS
    ensureSocket(token)
  }

  return true
})

export default router
