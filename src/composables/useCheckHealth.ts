import { healthServerStatus } from '@/services/health.service'
import { onMounted, ref } from 'vue'

export const useCheckHealth = () => {
  const isHealthy = ref<boolean | null>(null)
  const isChecking = ref(false)
  const errorMessage = ref('')

  const checkHealth = async (showAlert = false) => {
    isChecking.value = true
    errorMessage.value = ''

    try {
      const status = await healthServerStatus()
      isHealthy.value = status

      if (showAlert) {
        if (status) {
          console.log('✅ Servidor disponible')
        } else {
          console.warn('⚠️ Servidor no disponible')
        }
      }

      return status
    } catch (error) {
      console.error('❌ Error al verificar el estado del servidor:', error)
      errorMessage.value = 'No se pudo verificar el estado del servidor.'
      isHealthy.value = false
      return false
    } finally {
      isChecking.value = false
    }
  }

  onMounted(() => {
    checkHealth()
  })

  return {
    isHealthy,
    isChecking,
    errorMessage,
    checkHealth,
  }
}