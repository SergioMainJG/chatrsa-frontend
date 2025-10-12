// src/services/socket.ts
import { io, Socket } from 'socket.io-client'

let socket: Socket | null = null

export function getSocket() {
  return socket
}

/** Conecta si no está conectado aún (o reusa la conexión). */
export function ensureSocket(token: string, baseUrl?: string) {
  if (socket?.connected) return socket

  const base = (baseUrl ?? import.meta.env.VITE_WS_BASE_URL) as string // ws://localhost:3000/ws :contentReference[oaicite:4]{index=4}
  const url = `${base.replace(/\/+$/, '')}?token=${encodeURIComponent(token)}`

  socket = io(url, {
    transports: ['websocket'],
    autoConnect: true,
    withCredentials: false,
  })
  return socket
}

/** Desconecta explícitamente si necesitas cerrar sesión */
export function disconnectSocket() {
  try { socket?.disconnect() } finally { socket = null }
}
