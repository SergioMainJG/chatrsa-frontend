<template>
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
      <button type="submit" class="login-button">Iniciar Sesión</button>
      <div v-if="hasError" class="error-message" id="errorMessage">
        ¡Usuario o contraseña incorrectos!
      </div>
    </form>

    <div class="signup-link">
      ¿No tienes una cuenta? <RouterLink to="/signup"> Regístrate aquí</RouterLink>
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
</style>
<script setup lang="ts">
import { loginAuth } from '@/services/auth.service'
import { ref } from 'vue'

const username = ref('')
const password = ref('')
const hasError = ref(false)
const isShaking = ref(false)

const handleLogin = async () => {
  const res = await loginAuth(username.value, password.value)
  if (res.error) {
    if (res.error === 'Invalid credentials') alert('El nombre de usuario no coincide')
    if (res.error === 'Invalid credentials, password is wrong') alert('La contraseña no coincide')
    return
  }
  alert('Accediste')
}
// if (username.value === 'blah blah' && password.value === 'jasja') {
// alert('¡Login exitoso! Bienvenido.')
// hasError.value = false
// } else {
// hasError.value = true
// isShaking.value = true
// setTimeout(() => {
// isShaking.value = false
// }, 500)
// }

// useCheckHealth()
</script>
