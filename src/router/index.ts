import LoginChat from "@/modules/landing/pages/LoginChat.vue";
import { createRouter, createWebHashHistory } from "vue-router";

export const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'login',
      component: LoginChat,
    },
    {
      path: '/signup',
      name: 'signup',
      component: () => import('@/modules/landing/pages/SignupChat.vue'),
    }
  ]
});

export default router;