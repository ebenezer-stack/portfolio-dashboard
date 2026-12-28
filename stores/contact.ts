import axios from 'axios'
import { acceptHMRUpdate, defineStore } from 'pinia'

export interface Contact {
  id: string
  telephone1?: string | null
  telephone2?: string | null
  email?: string | null
  email2?: string | null
  adresse?: string | null
  created_at?: string
  updated_at?: string
}

export interface ContactPayload {
  telephone1?: string | null
  telephone2?: string | null
  email?: string | null
  email2?: string | null
  adresse?: string | null
}

export const useContactStore = defineStore('contact', {
  state: () => ({
    contact: null as Contact | null,
    loading: false
  }),

  actions: {
    async fetch() {
      this.loading = true
      try {
        const { data } = await axios.get<Contact>('/contacts')
        this.contact = data
        return data
      } finally {
        this.loading = false
      }
    },

    async update(payload: ContactPayload) {
      this.loading = true
      try {
        const { data } = await axios.put<Contact>('/contacts', payload)
        this.contact = data
        return data
      } finally {
        this.loading = false
      }
    }
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useContactStore, import.meta.hot))
}
