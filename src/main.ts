import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

const app = createApp(App)

// Crear instancia de Pinia
const pinia = createPinia()

// Usar Pinia y Router
app.use(pinia)
app.use(router)

// Montar la aplicación
app.mount('#app')