<template>
  <div class="gradient-bg page-center">
    <section
      class="card fade-in"
      style="width: 100%; max-width: 450px; text-align: center"
      aria-labelledby="login-title"
    >
      <h2 id="login-title" style="margin-bottom: var(--space-6)">Iniciar Sesión</h2>

      <form @submit.prevent="onSubmit" novalidate>
        <!-- Usuario -->
        <div class="form-group" style="text-align: left">
          <label for="username" class="label">Usuario</label>
          <input
            id="username"
            class="input"
            type="text"
            v-model.trim="name"
            placeholder="Ingresa tu usuario"
            autocomplete="username"
            required
            :aria-invalid="nameErrors.length ? 'true' : 'false'"
          />
          <ul
            v-if="nameErrors.length"
            class="label"
            style="color: #e74c3c; margin-top: var(--space-2)"
          >
            <li v-for="(e, i) in nameErrors" :key="`name-${i}`">{{ e }}</li>
          </ul>
        </div>

        <!-- Contraseña -->
        <div class="form-group" style="text-align: left">
          <label for="password" class="label">Contraseña</label>
          <input
            id="password"
            class="input"
            type="password"
            v-model="password"
            placeholder="Ingresa tu contraseña"
            autocomplete="current-password"
            required
            :aria-invalid="passwordErrors.length ? 'true' : 'false'"
          />
        </div>
        <ul
          v-if="passwordErrors.length"
          class="label"
          style="color: #e74c3c; margin-top: var(--space-2); text-align: left"
        >
          <li v-for="(e, i) in passwordErrors" :key="`pw-${i}`">{{ e }}</li>
        </ul>

        <!-- Botón -->
        <button
          type="submit"
          class="btn btn--gradient"
          style="width: 100%; margin-top: var(--space-4)"
          :disabled="!canSubmit"
          :aria-busy="pending ? 'true' : 'false'"
        >
          {{ pending ? 'Ingresando…' : 'Iniciar Sesión' }}
        </button>

        <!-- Mensajes -->
        <p
          v-if="serverError"
          class="label"
          role="alert"
          style="color: #e74c3c; margin-top: var(--space-4); text-align: center"
        >
          {{ serverError }}
        </p>
        <p
          v-if="serverOk"
          class="label"
          style="color: #27ae60; margin-top: var(--space-4); text-align: center"
        >
          {{ serverOk }}
        </p>
      </form>

      <p class="label" style="margin-top: var(--space-6); text-align: center; color: #666">
        ¿No tienes una cuenta?
        <RouterLink to="/signup" style="font-weight: 600">Regístrate aquí</RouterLink>
      </p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import type { LoginRequest, LoginResponse, ErrorResponse } from '@/types/auth.types'
import { saveLogin } from '@/services/auth'
import { ensureSocket } from '@/services/socket'

/** Si necesitas override puntual del endpoint */
const props = withDefaults(defineProps<{ loginEndpoint?: string }>(), { loginEndpoint: '' })

const router = useRouter()

// Estado formulario
const name = ref('')
const password = ref('')

// UI
const pending = ref(false)
const serverError = ref<string | null>(null)
const serverOk = ref<string | null>(null)

// Validaciones
const nameErrors = computed(() => {
  const errs: string[] = []
  if (!name.value.trim()) errs.push('El usuario es obligatorio.')
  if (name.value.trim().length < 3) errs.push('El usuario debe tener al menos 3 caracteres.')
  return errs
})
const passwordErrors = computed(() => {
  const errs: string[] = []
  if (!password.value) errs.push('La contraseña es obligatoria.')
  if (password.value.length < 8) errs.push('La contraseña debe tener al menos 8 caracteres.')
  return errs
})
const isValid = computed(() => !nameErrors.value.length && !passwordErrors.value.length)
const canSubmit = computed(() => isValid.value && !pending.value)

function resolveEndpoint() {
  if (props.loginEndpoint) return props.loginEndpoint
  const base = import.meta.env.VITE_API_BASE_URL // p.ej. http://localhost:3000/api/auth
  return `${String(base ?? '/api/auth').replace(/\/+$/, '')}/login`
}

async function loginApi(body: LoginRequest, endpoint = resolveEndpoint()) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    let errPayload: ErrorResponse | undefined
    try {
      errPayload = await res.json()
    } catch {}
    const errMsg = errPayload?.error || `Error ${res.status}`
    const e = new Error(errMsg) as Error & { payload?: ErrorResponse }
    e.payload = errPayload
    throw e
  }
  return (await res.json()) as LoginResponse
}

/** Guarda token+user, abre WS y navega a /u/:name/ (sin emitir nada al padre) */
async function onSubmit() {
  serverError.value = null
  serverOk.value = null
  if (!isValid.value) {
    serverError.value = 'Corrige los errores del formulario.'
    return
  }

  pending.value = true
  try {
    const payload: LoginRequest = { name: name.value.trim(), password: password.value }
    const { user, token, messages } = await loginApi(payload)
    saveLogin({ user, token, messages: messages ?? [] })
    const s = ensureSocket(token)
    s.emit('get_online_users', { type: 'get_online_users' } as any)
    ensureSocket(token)
    await router.push({ name: 'chatHome', params: { username: user.name } })
    serverOk.value = '¡Login exitoso! Redirigiendo…'
  } catch (e: any) {
    const maybeTyped = e?.payload as ErrorResponse | undefined
    serverError.value = maybeTyped?.error || e?.message || 'Error al iniciar sesión.'
  } finally {
    pending.value = false
  }
}
</script>
