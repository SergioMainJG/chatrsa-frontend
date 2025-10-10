<template>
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

      <div v-if="errorMessage" class="error-message" style="display: block">
        {{ errorMessage }}
      </div>

      <div v-if="successMessage" class="success-message" style="display: block">
        {{ successMessage }}
      </div>
    </form>

    <div class="signup-link">
      ¿Ya tienes una cuenta? <RouterLink to="/">Inicia sesión aquí</RouterLink>
    </div>
  </div>
</template>
<style>
.login-container {
  background: white;
  padding: 40px 30px;
  border-radius: 20px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
  width: 100%;
  max-width: 450px;
  text-align: center;
  transition: all 0.3s ease;
}

.logo {
  width: 70px;
  height: 70px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 50%;
  margin: 0 auto 25px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 22px;
  font-weight: bold;
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.input-group {
  margin-bottom: 20px;
  text-align: left;
}
.password-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  font-size: 14px;
  flex-wrap: wrap;
  gap: 10px;
}

.remember-me {
  display: flex;
  align-items: center;
}

.remember-me input {
  margin-right: 8px;
  transform: scale(1.1);
}

.forgot-password {
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.3s;
}

.forgot-password:hover {
  color: #764ba2;
  text-decoration: underline;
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

.login-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.6);
}

.login-button:active {
  transform: translateY(0);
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
  display: none;
  font-size: 14px;
  font-weight: 500;
}

.success-message {
  color: #27ae60;
  margin-top: 15px;
  display: none;
  font-size: 14px;
  font-weight: 500;
}

/* Responsive styles remain the same */
@media (max-width: 768px) {
  .login-container {
    padding: 30px 25px;
    border-radius: 15px;
    max-width: 400px;
  }

  .logo {
    width: 60px;
    height: 60px;
    font-size: 20px;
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

  .logo {
    width: 55px;
    height: 55px;
    font-size: 18px;
    margin-bottom: 20px;
  }

  .input-group {
    margin-bottom: 15px;
  }
  .password-options {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
    margin-bottom: 20px;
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

@media (max-width: 320px) {
  .login-container {
    padding: 20px 15px;
  }

  .login-button {
    padding: 12px;
  }
}

/* Animations */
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

.login-container {
  animation: fadeIn 0.6s ease-out;
}

@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

@media (prefers-color-scheme: dark) {
  .login-container {
    background: #2d3748;
    color: #e2e8f0;
  }
  .signup-link {
    color: #a0aec0;
  }
}
</style>
<script setup lang="ts">
import router from '@/router'
import { registerAuth } from '@/services/auth.service'
import { ref } from 'vue'
import { RouterLink } from 'vue-router'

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

  if (password.value !== confirmPassword.value) {
    alert('Las contraseñas no coinciden, verificalo de nuevo')
    password.value = ''
    confirmPassword.value = ''
    return
  }
  const wasCreated = await registerAuth(username.value, password.value)
  if (wasCreated.error) {
    alert(wasCreated.error)
    isShaking.value = true
    setTimeout(() => {
      isShaking.value = false
    }, 500)
    isLoading.value = false
    username.value = ''
    return
  }
  alert('Usuario creado, bienvenido: ' + username.value)
  isLoading.value = false
  setTimeout(() => {
    router.push('/')
  }, 1000)
}
</script>
