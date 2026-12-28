import axios from 'axios'
import { useAuthStore } from '~~/stores/auth'

let interceptorsRegistered = false

export default defineNuxtPlugin(() => {
  const isLocal = import.meta.env.VITE_IS_LOCAL === 'true'
  const baseURL = isLocal
    ? import.meta.env.VITE_API_DEV_URL || ''
    : import.meta.env.VITE_APP_PROD_URL || ''
  const storageUrl = import.meta.env.VITE_STORAGE_URL || ''

  axios.defaults.baseURL = baseURL
  axios.defaults.timeout = 15_000
  axios.defaults.headers.common.Accept = 'application/json'

  if (!interceptorsRegistered) {
    interceptorsRegistered = true

    axios.interceptors.request.use((request) => {
      const auth = useAuthStore()
      if (!auth.token && import.meta.client) {
        auth.init()
      }
      if (auth.token) {
        request.headers.Authorization = `Bearer ${auth.token}`
      }
      return request
    })

    axios.interceptors.response.use(
      response => response,
      (error) => {
        if (error.response?.status === 401) {
          const auth = useAuthStore()
          auth.token = null
          auth.user = null
          if (import.meta.client) {
            localStorage.removeItem('mapko-token')
            localStorage.removeItem('user')
          }
        }

        if (import.meta.dev) {
          console.error('[Axios]', error.response?.status ?? 'NETWORK', error.config?.url, error.message)
        }
        return Promise.reject(error)
      }
    )
  }

  return {
    provide: {
      axios,
      storageUrl
    }
  }
})
