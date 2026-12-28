import axios from 'axios'
import { defineStore } from 'pinia'
import { useAuthStore } from './auth'

export const useUserStore = defineStore('user', {
  state: () => ({
    loading: false
  }),

  actions: {
    async updateProfile(data: { nom: string, prenom: string, email: string, telephone?: string }) {
      const auth = useAuthStore()
      this.loading = true

      try {
        const { data: res } = await axios.put('/profile/info', data)
        const updatedUser = res?.user ?? res

        auth.user = updatedUser
        if (import.meta.client) {
          localStorage.setItem('user', JSON.stringify(updatedUser))
        }

        return updatedUser
      } catch (error: unknown) {
        const err = error as { response?: { data?: { message?: string } } }
        throw err?.response?.data ?? error
      } finally {
        this.loading = false
      }
    },

    async updatePassword(data: { old_password: string, new_password: string, new_password_confirmation: string }) {
      this.loading = true

      try {
        const { data: res } = await axios.put('/profile/password', {
          current_password: data.old_password,
          password: data.new_password
        })
        return res
      } catch (error: unknown) {
        const err = error as { response?: { data?: { message?: string } } }
        throw err?.response?.data ?? error
      } finally {
        this.loading = false
      }
    }
  }
})
