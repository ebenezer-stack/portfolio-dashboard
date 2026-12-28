import axios from 'axios'
import { acceptHMRUpdate, defineStore } from 'pinia'

export interface Message {
  id: string
  expediteur: string
  email: string
  telephone: string | null
  objet: string
  contenu: string
  is_read: boolean
  created_at: string
  updated_at: string
}

export interface MessagePayload {
  expediteur: string
  email: string
  telephone?: string | null
  objet: string
  contenu: string
}

export const useMessageStore = defineStore('message', {
  state: () => ({
    messages: [] as Message[],
    loading: false,
    pollingInterval: null as ReturnType<typeof setInterval> | null
  }),

  getters: {
    unreadCount(state) {
      return state.messages.filter(m => !m.is_read).length
    }
  },

  actions: {
    async fetch(silent = false) {
      if (!silent) this.loading = true
      try {
        const { data } = await axios.get<Message[]>('/messages')
        this.messages = Array.isArray(data) ? data : []
        return this.messages
      } finally {
        if (!silent) this.loading = false
      }
    },

    startPolling() {
      if (!this.pollingInterval) {
        this.fetch()
        this.pollingInterval = setInterval(() => {
          this.fetch(true)
        }, 15000)
      }
    },

    stopPolling() {
      if (this.pollingInterval) {
        clearInterval(this.pollingInterval)
        this.pollingInterval = null
      }
    },

    async show(id: string) {
      this.loading = true
      try {
        const { data } = await axios.get<Message>(`/messages/${id}`)
        const index = this.messages.findIndex(m => m.id === id)
        if (index !== -1) {
          this.messages[index] = { ...this.messages[index], ...data }
        }
        return data
      } finally {
        this.loading = false
      }
    },

    async store(payload: MessagePayload) {
      this.loading = true
      try {
        const { data } = await axios.post<Message>('/messages', payload)
        this.messages.unshift(data)
        return data
      } finally {
        this.loading = false
      }
    },

    async destroy(id: string) {
      this.loading = true
      try {
        await axios.delete(`/messages/${id}`)
        this.messages = this.messages.filter(m => m.id !== id)
      } finally {
        this.loading = false
      }
    }
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useMessageStore, import.meta.hot))
}
