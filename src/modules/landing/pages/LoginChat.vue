<template>
  <div class="auth-wrapper">
    <div class="login-container" :class="{ shake: isShaking }">
      <h2>Iniciar Sesión</h2>

      <form @submit.prevent="handleLogin">
        <div class="input-group">
          <label for="username">Usuario</label>
          <input
            v-model="username"
            type="text"
            id="username"
            placeholder="Ingresa tu usuario"
            required
          />
        </div>

        <div class="input-group">
          <label for="password">Contraseña</label>
          <input
            v-model="password"
            type="password"
            id="password"
            placeholder="Ingresa tu contraseña"
            required
          />
        </div>

        <button type="submit" class="login-button" :disabled="isLoading">
          {{ isLoading ? 'Iniciando sesión...' : 'Iniciar Sesión' }}
        </button>

        <div v-if="hasError" class="error-message">
          {{ errorMessage }}
        </div>
      </form>

      <div class="signup-link">
        ¿No tienes una cuenta? <RouterLink to="/signup">Regístrate aquí</RouterLink>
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
import { loginAuth } from '@/services/auth.service'
import { useAuthStore } from '@/stores/auth.store'

const router = useRouter()
const authStore = useAuthStore()

const username = ref('')
const password = ref('')
const hasError = ref(false)
const errorMessage = ref('')
const isShaking = ref(false)
const isLoading = ref(false)

const handleLogin = async () => {
  hasError.value = false
  errorMessage.value = ''
  isShaking.value = false
  isLoading.value = true

  console.log('🚀 Iniciando login...')

  try {
    const res = await loginAuth(username.value, password.value)

    console.log('📥 Respuesta recibida:', res)

    // Verificar si es una respuesta de error
    if ('error' in res) {
      // console.log('❌ Error detectado:', res.error)
      hasError.value = true
      isShaking.value = true

      if (res.error === 'Invalid credentials') {
        errorMessage.value = 'El nombre de usuario no coincide'
      } else if (res.error === 'Invalid credentials, password is wrong') {
        errorMessage.value = 'La contraseña no coincide'
      } else {
        errorMessage.value = res.error
      }

      setTimeout(() => {
        isShaking.value = false
      }, 500)

      isLoading.value = false
      return
    }

    // Si llegamos aquí, es LoginResponse
    // console.log('✅ Login exitoso, guardando datos...')
    // console.log('Token:', res.token)
    // console.log('Usuario:', res.user)

    // Guardar datos de autenticación
    authStore.setAuth(res.token, res.user.name, res.messages || [])
    // Después de authStore.setAuth(res.token, res.user, res.messages || [])
    if (authStore.verifyToken()) {
      await router.push(`/u/${res.user.name}`)
    } else {
      hasError.value = true
      errorMessage.value = 'Error de autenticación. Por favor, intenta de nuevo.'
    }
    // console.log('✅ Datos guardados en store')
    //console.log('Store isAuthenticated:', authStore.isAuthenticated)
    //console.log('Store username:', authStore.username)

    // Redirigir al chat
    //console.log('🔄 Redirigiendo a:', `/u/${res.user}`)
    await router.replace(`/u/${res.user}`)
    //console.log('✅ Redirección completada')
  } catch (error) {
    console.error('💥 Error capturado:', error)
    hasError.value = true
    errorMessage.value = 'Error de conexión. Intenta más tarde.'
    isShaking.value = true

    setTimeout(() => {
      isShaking.value = false
    }, 500)
  } finally {
    isLoading.value = false
    // console.log('🏁 Proceso de login finalizado')
  }
}
</script>
