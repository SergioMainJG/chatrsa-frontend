import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

interface DecodedToken {
  exp: number
  iat?: number
  userId?: number
  username?: string
}

const decodeJWT = (token: string): DecodedToken | null => {
  try {
    const base64Url = token.split('.')[1]
    if (!base64Url) return null

    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const payload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(payload)
  } catch (error) {
    console.error('Error decoding JWT:', error)
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  // Estado
  const token = ref<string | null>(localStorage.getItem('token'))
  const username = ref<string | null>(localStorage.getItem('username'))
  const messages = ref<string[]>(JSON.parse(localStorage.getItem('messages') || '[]'))

  // Computed
  const isAuthenticated = computed(() => {
    if (!token.value) return false

    const decoded = decodeJWT(token.value)
    if (!decoded) return false

    // Verificar si el token ha expirado
    const currentTime = Math.floor(Date.now() / 1000)
    if (decoded.exp && decoded.exp < currentTime) {
      logout()
      return false
    }

    return true
  })

  const tokenExpiration = computed(() => {
    if (!token.value) return null

    const decoded = decodeJWT(token.value)
    if (!decoded || !decoded.exp) return null

    return new Date(decoded.exp * 1000)
  })

  const isTokenExpired = computed(() => {
    if (!tokenExpiration.value) return true
    return tokenExpiration.value < new Date()
  })

  // Acciones
  const setAuth = (newToken: string, newUsername: string, newMessages: string[] = []) => {
    console.log('💾 Guardando auth en store...')
    console.log('Token:', newToken)
    console.log('Username:', newUsername)

    token.value = newToken
    username.value = newUsername
    messages.value = newMessages

    // Guardar en localStorage
    localStorage.setItem('token', newToken)
    localStorage.setItem('username', newUsername)
    localStorage.setItem('messages', JSON.stringify(newMessages))

    console.log('✅ Auth guardado exitosamente')
    console.log('LocalStorage token:', localStorage.getItem('token'))
    console.log('LocalStorage username:', localStorage.getItem('username'))
  }

  const logout = () => {
    token.value = null
    username.value = null
    messages.value = []

    // Limpiar localStorage
    localStorage.removeItem('token')
    localStorage.removeItem('username')
    localStorage.removeItem('messages')
  }

  const updateMessages = (newMessages: string[]) => {
    messages.value = newMessages
    localStorage.setItem('messages', JSON.stringify(newMessages))
  }

  const verifyToken = (): boolean => {
    console.log('🔍 Verificando token...')

    if (!token.value) {
      console.log('❌ No hay token')
      return false
    }

    console.log('🎫 Token presente:', token.value.substring(0, 20) + '...')

    const decoded = decodeJWT(token.value)
    if (!decoded) {
      console.log('❌ Token no se pudo decodificar')
      logout()
      return false
    }

    console.log('✅ Token decodificado:', decoded)

    const currentTime = Math.floor(Date.now() / 1000)
    console.log('⏰ Tiempo actual:', currentTime)
    console.log('⏰ Token expira:', decoded.exp)

    if (decoded.exp && decoded.exp < currentTime) {
      console.log('❌ Token expirado')
      logout()
      return false
    }

    console.log('✅ Token válido')
    return true
  }

  return {
    // Estado
    token,
    username,
    messages,
    // Computed
    isAuthenticated,
    tokenExpiration,
    isTokenExpired,
    // Acciones
    setAuth,
    logout,
    updateMessages,
    verifyToken
  }
})