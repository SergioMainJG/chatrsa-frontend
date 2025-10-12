<template>
  <div class="gradient-bg page-center">
    <section
      class="card fade-in"
      style="width: 100%; max-width: 450px; text-align: center"
      aria-labelledby="signup-title"
    >
      <h2 id="signup-title" style="margin-bottom: var(--space-6)">Crear Cuenta</h2>

      <form @submit.prevent="onSubmit" novalidate>
        <!-- Usuario -->
        <div class="form-group" style="text-align: left">
          <label for="newUsername" class="label">Usuario</label>
          <input
            id="newUsername"
            class="input"
            type="text"
            v-model.trim="name"
            placeholder="Elige un nombre de usuario"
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
          <label for="newPassword" class="label">Contraseña</label>
          <input
            id="newPassword"
            class="input"
            type="password"
            v-model="password"
            placeholder="Crea una contraseña segura"
            autocomplete="new-password"
            required
            :aria-invalid="passwordErrors.length ? 'true' : 'false'"
          />
          <ul
            v-if="passwordErrors.length"
            class="label"
            style="color: #e74c3c; margin-top: var(--space-2)"
          >
            <li v-for="(e, i) in passwordErrors" :key="`pw-${i}`">{{ e }}</li>
          </ul>
        </div>

        <!-- Confirmación -->
        <div class="form-group" style="text-align: left">
          <label for="confirmPassword" class="label">Confirmar Contraseña</label>
          <input
            id="confirmPassword"
            class="input"
            type="password"
            v-model="confirm"
            placeholder="Repite tu contraseña"
            autocomplete="new-password"
            required
            :aria-invalid="confirmErrors.length ? 'true' : 'false'"
          />
          <ul
            v-if="confirmErrors.length"
            class="label"
            style="color: #e74c3c; margin-top: var(--space-2)"
          >
            <li v-for="(e, i) in confirmErrors" :key="`cf-${i}`">{{ e }}</li>
          </ul>
        </div>

        <!-- Botón -->
        <button
          type="submit"
          class="btn btn--gradient"
          style="width: 100%; margin-top: var(--space-4)"
          :disabled="!canSubmit"
          :aria-busy="pending ? 'true' : 'false'"
        >
          {{ pending ? 'Registrando…' : 'Registrarse' }}
        </button>

        <!-- Mensajes de servidor -->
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
        ¿Ya tienes una cuenta?
        <RouterLink to="/" style="font-weight: 600">Inicia sesión aquí</RouterLink>
      </p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, getCurrentInstance } from 'vue'
import type { RegisterRequest, RegisterResponse, ErrorResponse } from '@/types/auth.types' // ajusta la ruta si tu proyecto la usa distinta

// Emits
const emit = getCurrentInstance()!.emit as (
  e: 'success' | 'error' | 'go-login',
  payload?: unknown,
) => void

// Estado del formulario
const name = ref('')
const password = ref('')
const confirm = ref('')

// Estado UI
const pending = ref(false)
const serverError = ref<string | null>(null)
const serverOk = ref<string | null>(null)

// Validaciones básicas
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
  if (
    !/[A-Z]/.test(password.value) ||
    !/[a-z]/.test(password.value) ||
    !/\d/.test(password.value)
  ) {
    errs.push('Usa mayúsculas, minúsculas y números.')
  }
  return errs
})

const confirmErrors = computed(() => {
  const errs: string[] = []
  if (!confirm.value) errs.push('Debes confirmar la contraseña.')
  if (confirm.value && confirm.value !== password.value) errs.push('Las contraseñas no coinciden.')
  return errs
})

const isValid = computed(
  () => !nameErrors.value.length && !passwordErrors.value.length && !confirmErrors.value.length,
)
const canSubmit = computed(() => isValid.value && !pending.value)

// Cliente de registro
async function registerApi(body: RegisterRequest) {
  const base = import.meta.env.VITE_API_BASE_URL
  const res = await fetch(`${base}/register`, {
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

  const data = (await res.json()) as RegisterResponse
  return data
}

// Submit
async function onSubmit() {
  serverError.value = null
  serverOk.value = null

  if (!isValid.value) {
    serverError.value = 'Corrige los errores del formulario.'
    return
  }

  pending.value = true
  try {
    const payload: RegisterRequest = {
      name: name.value.trim(),
      password: password.value,
    }
    const { user, token } = await registerApi(payload)
    serverOk.value = '¡Cuenta creada exitosamente!'
    emit('success', { user, token })
  } catch (e: any) {
    const maybeTyped = e?.payload as ErrorResponse | undefined
    serverError.value = maybeTyped?.error || e?.message || 'Error al registrar.'
    emit('error', { message: serverError.value })
  } finally {
    pending.value = false
  }
}

// Expose (opcional para tests)
defineExpose({
  state: { name, password, confirm, pending, serverError, serverOk },
  validation: { nameErrors, passwordErrors, confirmErrors, isValid },
  actions: { onSubmit },
  canSubmit,
})
</script>
