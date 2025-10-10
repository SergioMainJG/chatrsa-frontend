import { healthServerStatus } from "@/services/auth.service"
import { onMounted } from "vue"

export const useCheckHealth = () => {
  onMounted(async () => {
    try {
      const isHealthy = await healthServerStatus()
      if (isHealthy) {
        alert('Puedes logearte, estamos activos!')
      } else {
        alert('No puedes logearte, estamos teniendo problemas!')
      }
    } catch (error) {
      console.error('Error al verificar el estado del servidor:', error)
      alert('No se pudo verificar el estado del servidor.')
    }
  })
}
