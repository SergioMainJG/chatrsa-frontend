<template>
  <div class="auth-wrapper">
    <div class="login-container" :class="{ shake: isShaking }">
      <h2>Crear Cuenta</h2>

      <form @submit.prevent="handleSignup">
        <div class="input-group">
          <label for="newUsername">Usuario</label>
          <input
            v-model="username"
            type="text"
            id="newUsername"
            placeholder="Elige un nombre de usuario"
            required
          />
        </div>

        <div class="input-group">
          <label for="newPassword">Contraseña</label>
          <input
            v-model="password"
            type="password"
            id="newPassword"
            placeholder="Crea una contraseña segura"
            required
          />
        </div>

        <div class="input-group">
          <label for="confirmPassword">Confirmar Contraseña</label>
          <input
            v-model="confirmPassword"
            type="password"
            id="confirmPassword"
            placeholder="Repite tu contraseña"
            required
          />
        </div>

        <button type="submit" class="login-button" :disabled="isLoading">
          {{ isLoading ? 'Registrando...' : 'Registrarse' }}
        </button>

        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>

        <div v-if="successMessage" class="success-message">
          {{ successMessage }}
        </div>
      </form>

      <div class="signup-link">
        ¿Ya tienes una cuenta? <RouterLink to="/">Inicia sesión aquí</RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-wrapper {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.login-container {
  background: white;
  padding: 40px 30px;
  border-radius: 20px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
  width: 100%;
  max-width: 450px;
  text-align: center;
  transition: all 0.3s ease;
  animation: fadeIn 0.6s ease-out;
}

.input-group {
  margin-bottom: 20px;
  text-align: left;
}

.login-button {
  width: 100%;
  padding: 15px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.login-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.6);
}

.login-button:active:not(:disabled) {
  transform: translateY(0);
}

.login-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.signup-link {
  margin-top: 25px;
  color: #666;
  font-size: 14px;
}

.signup-link a {
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.3s;
}

.signup-link a:hover {
  color: #764ba2;
  text-decoration: underline;
}

.error-message {
  color: #e74c3c;
  margin-top: 15px;
  font-size: 14px;
  font-weight: 500;
  background: #fde8e8;
  padding: 10px;
  border-radius: 5px;
  animation: slideDown 0.3s ease-out;
}

.success-message {
  color: #27ae60;
  margin-top: 15px;
  font-size: 14px;
  font-weight: 500;
  background: #e8f8f0;
  padding: 10px;
  border-radius: 5px;
  animation: slideDown 0.3s ease-out;
}

.shake {
  animation: shake 0.5s ease-in-out;
}

@keyframes shake {
  0%,
  100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-8px);
  }
  75% {
    transform: translateX(8px);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 768px) {
  .login-container {
    padding: 30px 25px;
    border-radius: 15px;
    max-width: 400px;
  }

  .login-button {
    padding: 14px;
    font-size: 15px;
  }
}

@media (max-width: 480px) {
  .login-container {
    padding: 25px 20px;
    border-radius: 12px;
    max-width: 100%;
  }

  .input-group {
    margin-bottom: 15px;
  }

  .login-button {
    padding: 13px;
    font-size: 14px;
    border-radius: 8px;
  }

  .signup-link {
    font-size: 13px;
    margin-top: 20px;
  }
}

@media (prefers-color-scheme: dark) {
  .login-container {
    background: #2d3748;
    color: #e2e8f0;
  }

  h2 {
    color: #e2e8f0;
  }

  label {
    color: #cbd5e0;
  }

  input[type='text'],
  input[type='password'] {
    background: #4a5568;
    border-color: #4a5568;
    color: #e2e8f0;
  }

  input[type='text']:focus,
  input[type='password']:focus {
    background: #2d3748;
    border-color: #667eea;
  }

  .signup-link {
    color: #a0aec0;
  }
}
</style>

<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { registerAuth, isErrorResponse } from '@/services/auth.service'

const router = useRouter()

const username = ref('')
const password = ref('')
const confirmPassword = ref('')

const isLoading = ref(false)
const isShaking = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const handleSignup = async () => {
  isLoading.value = true
  errorMessage.value = ''
  successMessage.value = ''
  isShaking.value = false

  // Validar que las contraseñas coincidan
  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Las contraseñas no coinciden, veríficalo de nuevo'
    isShaking.value = true
    isLoading.value = false

    setTimeout(() => {
      isShaking.value = false
    }, 500)

    password.value = ''
    confirmPassword.value = ''
    return
  }

  // Validar longitud mínima de contraseña
  if (password.value.length < 6) {
    errorMessage.value = 'La contraseña debe tener al menos 6 caracteres'
    isShaking.value = true
    isLoading.value = false

    setTimeout(() => {
      isShaking.value = false
    }, 500)
    return
  }

  try {
    const res = await registerAuth(username.value, password.value)

    if (isErrorResponse(res)) {
      errorMessage.value = res.error
      isShaking.value = true

      setTimeout(() => {
        isShaking.value = false
      }, 500)

      username.value = ''
      isLoading.value = false
      return
    }

    successMessage.value = `¡Usuario creado exitosamente! Bienvenido, ${username.value}`

    setTimeout(() => {
      router.push('/')
    }, 1500)
  } catch (error) {
    errorMessage.value = 'Error de conexión. Intenta más tarde.'
    isShaking.value = true

    setTimeout(() => {
      isShaking.value = false
    }, 500)
  } finally {
    isLoading.value = false
  }
}
</script>
