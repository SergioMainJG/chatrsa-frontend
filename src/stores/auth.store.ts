// src/stores/auth.store.ts
import { defineStore } from 'pinia';

type DecodedToken = {
  sub?: string | number;        // id del usuario (numérico preferido)
  userId?: number;              // alternativo
  username?: string;
  exp?: number;
  [k: string]: unknown;
};

function safeDecodeJwt(token?: string | null): DecodedToken | null {
  try {
    if (!token) return null;
    const [, payload] = token.split('.');
    if (!payload) return null;
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: null as string | null,
    username: null as string | null,
  }),
  getters: {
    isAuthenticated: (s) => Boolean(s.token),
    decoded: (s): DecodedToken | null => safeDecodeJwt(s.token),
    currentUserId(): number | null {
      const d = this.decoded;
      if (!d) return null;
      const id = (typeof d.userId === 'number' && d.userId) ?? (typeof d.sub === 'number' ? d.sub : Number(d.sub));
      return Number.isFinite(id) ? Number(id) : null;
    },
    currentUsername(): string | null {
      return this.username ?? this.decoded?.username ?? null;
    },
  },
  actions: {
    setAuth(token: string, username?: string | null, _messages: unknown[] = []) {
      this.token = token;
      this.username = username ?? this.decoded?.username ?? null;
      // _messages reservado para futuros escenarios (prefetch de conversaciones, etc.)
    },
    loginSuccess(token: string, username?: string | null, messages: unknown[] = []) {
      this.setAuth(token, username, messages);
    },
    verifyToken(): boolean {
      if (!this.token) return false;

      const decoded = this.decoded;
      if (!decoded) {
        this.logout();
        return false;
      }

      if (decoded.exp && Date.now() >= decoded.exp * 1000) {
        this.logout();
        return false;
      }

      return true;
    },
    logout() {
      this.token = null;
      this.username = null;
    },
  },
});
