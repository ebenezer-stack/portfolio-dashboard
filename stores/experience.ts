import axios from 'axios'
import { acceptHMRUpdate, defineStore } from 'pinia'

export interface DashboardExperience {
  id: string
  periode: string
  type: string
  poste: string
  organisation: string | null
  lieu: string | null
  description: string | null
  tags: string[]
  ordre: number
}

export const useExperienceStore = defineStore('experience', {
  state: () => ({
    experiences: [] as DashboardExperience[],
    loading: false,
    error: null as string | null
  }),

  actions: {
    async fetch() {
      this.loading = true
      this.error = null
      try {
        const { data } = await axios.get<DashboardExperience[]>('/experiences')
        this.experiences = Array.isArray(data) ? data : []
        return this.experiences
      } catch (err: any) {
        this.error = err?.response?.data?.message || err?.message || 'Erreur lors du chargement'
        throw err
      } finally {
        this.loading = false
      }
    },

    async store(payload: Omit<DashboardExperience, 'id'>) {
      this.loading = true
      this.error = null
      try {
        const { data } = await axios.post<DashboardExperience>('/experiences', payload)
        this.experiences.push(data)
        this.experiences.sort((a, b) => a.ordre - b.ordre)
        return data
      } catch (err: any) {
        this.error = err?.response?.data?.message || err?.message || 'Erreur lors de la création'
        throw err
      } finally {
        this.loading = false
      }
    },

    async update(id: string, payload: Omit<DashboardExperience, 'id'>) {
      this.loading = true
      this.error = null
      try {
        const { data } = await axios.put<DashboardExperience>(`/experiences/${id}`, payload)
        const idx = this.experiences.findIndex(e => e.id === id)
        if (idx !== -1) this.experiences[idx] = data
        this.experiences.sort((a, b) => a.ordre - b.ordre)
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
        await axios.delete(`/experiences/${id}`)
        this.experiences = this.experiences.filter(e => e.id !== id)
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
  import.meta.hot.accept(acceptHMRUpdate(useExperienceStore, import.meta.hot))
}
