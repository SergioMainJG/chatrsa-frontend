import type { Message } from "./message.service"

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export type User = {
  id: number
  name: string
  password: string
}

export type LoginResponse = {
  user: User
  token: string
  messages: Message[]
}

export type RegisterResponse = {
  user: User
  token: string
}

export type ErrorResponse = {
  error: string
}

export const loginAuth = async (
  name: string,
  password: string
): Promise<LoginResponse | ErrorResponse> => {
  try {
    console.log('🔐 Intentando login para:', name)

    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, password }),
    })

    console.log('📡 Respuesta del servidor:', res.status)

    const body = await res.json()
    console.log('📦 Body de respuesta:', body)

    // Manejo específico de errores según el status
    if (res.status === 401) {
      console.log('❌ Error 401: Credenciales inválidas')
      return {
        error: body.error || 'Credenciales inválidas'
      } as ErrorResponse
    }

    if (res.status === 500) {
      console.log('❌ Error 500: Problema del servidor')
      return {
        error: 'Tenemos un problema con nuestros servicios. Lo lamentamos, intenta más tarde.',
      } as ErrorResponse
    }

    if (!res.ok) {
      console.log('❌ Error:', res.status)
      return {
        error: body.error || 'Error desconocido al iniciar sesión',
      } as ErrorResponse
    }

    // Validar que la respuesta tenga los campos esperados
    if (!body.user || !body.token) {
      console.log('❌ Respuesta inválida del servidor')
      return {
        error: 'Respuesta inválida del servidor',
      } as ErrorResponse
    }

    console.log('✅ Login exitoso para:', body.user)
    return {
      user: body.user,
      token: body.token,
      messages: body.messages || [],
    } as LoginResponse
  } catch (error) {
    console.error('❌ Error en loginAuth:', error)
    return {
      error: 'Error de conexión. Verifica tu conexión a internet e intenta nuevamente.',
    } as ErrorResponse
  }
}

export const registerAuth = async (
  name: string,
  password: string
): Promise<RegisterResponse | ErrorResponse> => {
  try {
    // Validaciones del lado del cliente
    if (!name || name.trim().length < 3) {
      return {
        error: 'El nombre de usuario debe tener al menos 3 caracteres',
      }
    }

    if (!password || password.length < 6) {
      return {
        error: 'La contraseña debe tener al menos 6 caracteres',
      }
    }

    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: name.trim(), password }),
    })

    const body = await res.json()

    // Manejo específico de errores según el status
    if (res.status === 400) {
      return {
        error: body.error || `El nombre de usuario "${name}" ya existe. Prueba con otro.`,
      }
    }

    if (res.status === 500) {
      return {
        error: 'Tenemos un problema con nuestros servicios. Lo lamentamos, intenta más tarde.',
      }
    }

    if (!res.ok) {
      return {
        error: body.error || 'Error desconocido al registrar usuario',
      }
    }

    // Validar que la respuesta tenga los campos esperados
    if (!body.user || !body.token) {
      return {
        error: 'Respuesta inválida del servidor',
      }
    }

    return {
      user: body.user,
      token: body.token,
    }
  } catch (error) {
    console.error('Error en registerAuth:', error)
    return {
      error: 'Error de conexión. Verifica tu conexión a internet e intenta nuevamente.',
    }
  }
}

// Función auxiliar para verificar si una respuesta es un error
export const isErrorResponse = (
  response: LoginResponse | RegisterResponse | ErrorResponse
): response is ErrorResponse => {
  return 'error' in response
}

// Función para obtener el encabezado de autorización
export const getAuthHeader = (token: string): HeadersInit => {
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  }
}