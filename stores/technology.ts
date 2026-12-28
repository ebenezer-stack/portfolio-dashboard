import axios from 'axios'
import { acceptHMRUpdate, defineStore } from 'pinia'

export interface DashboardTechnology {
  id: string
  nom: string
  categorie: string | null
  logo: string | null
  logo_url: string | null
  icone: string | null
  couleur: string | null
}

export const useTechnologyStore = defineStore('technology', {
  state: () => ({
    technologies: [] as DashboardTechnology[],
    loading: false,
    error: null as string | null
  }),

  actions: {
    async fetch() {
      this.loading = true
      this.error = null
      try {
        const { data } = await axios.get<DashboardTechnology[]>('/technologies')
        this.technologies = Array.isArray(data) ? data : []
        return this.technologies
      } catch (err: any) {
        this.error = err?.response?.data?.message || err?.message || 'Erreur lors du chargement des technologies'
        throw err
      } finally {
        this.loading = false
      }
    },

    async store(formData: FormData) {
      this.loading = true
      this.error = null
      try {
        const { data } = await axios.post<DashboardTechnology>('/technologies', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        this.technologies.push(data)
        this.technologies.sort((a, b) => a.nom.localeCompare(b.nom))
        return data
      } catch (err: any) {
        this.error = err?.response?.data?.message || err?.message || 'Erreur lors de la création'
        throw err
      } finally {
        this.loading = false
      }
    },

    async update(id: string, formData: FormData) {
      this.loading = true
      this.error = null
      try {
        const { data } = await axios.post<DashboardTechnology>(`/technologies/${id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        const idx = this.technologies.findIndex(t => t.id === id)
        if (idx !== -1) {
          this.technologies[idx] = data
        }
        this.technologies.sort((a, b) => a.nom.localeCompare(b.nom))
        return data
      } catch (err: any) {
        this.error = err?.response?.data?.message || err?.message || 'Erreur lors de la mise à jour'
        throw err
      } finally {
        this.loading = false
      }
    },

    async destroy(id: string) {
      this.loading = true
      this.error = null
      try {
        await axios.delete(`/technologies/${id}`)
        this.technologies = this.technologies.filter(t => t.id !== id)
      } catch (err: any) {
        this.error = err?.response?.data?.message || err?.message || 'Erreur lors de la suppression'
        throw err
      } finally {
        this.loading = false
      }
    }
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTechnologyStore, import.meta.hot))
}
