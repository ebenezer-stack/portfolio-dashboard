import axios from 'axios'
import { acceptHMRUpdate, defineStore } from 'pinia'

import type { DashboardTechnology } from './technology'

export interface DashboardPortfolioFeature {
  id?: string
  titre: string
  description: string | null
  image?: string | null
  image_url?: string | null
  ordre?: number
}

export interface DashboardPortfolio {
  id: string
  titre: string
  client: string | null
  role: string | null
  duree: string | null
  statut: string | null
  categorie: string | null
  technologies: string[]
  technologies_list?: DashboardTechnology[]
  fonctionnalites?: DashboardPortfolioFeature[]
  date_realisation: string | null
  resume: string | null
  description: string | null
  challenge: string | null
  solution: string | null
  resultats: string | null
  lien_demo: string | null
  lien_github: string | null
  mis_en_avant: boolean
  image_principale: string | null
  image_principale_url: string | null
  images_secondaires: string[] | null
  images_secondaires_urls: string[]
  created_at?: string
  updated_at?: string
}

export const usePortfolioStore = defineStore('portfolio', {
  state: () => ({
    portfolios: [] as DashboardPortfolio[],
    loading: false,
    error: null as string | null
  }),

  actions: {
    async fetch() {
      this.loading = true
      this.error = null
      try {
        const { data } = await axios.get<DashboardPortfolio[]>('/portfolios')
        this.portfolios = Array.isArray(data) ? data : []
        return this.portfolios
      } catch (err: any) {
        this.error = err?.response?.data?.message || err?.message || 'Erreur lors du chargement des projets'
        throw err
      } finally {
        this.loading = false
      }
    },

    async show(id: string | number) {
      this.loading = true
      this.error = null
      try {
        const { data } = await axios.get<DashboardPortfolio>(`/portfolios/${id}`)
        return data
      } catch (err: any) {
        this.error = err?.response?.data?.message || err?.message || 'Erreur lors de la récupération du projet'
        throw err
      } finally {
        this.loading = false
      }
    },

    async store(formData: FormData) {
      this.loading = true
      this.error = null
      try {
        const { data } = await axios.post<DashboardPortfolio>('/portfolios', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        this.portfolios.unshift(data)
        return data
      } catch (err: any) {
        this.error = err?.response?.data?.message || err?.message || 'Erreur lors de la création du projet'
        throw err
      } finally {
        this.loading = false
      }
    },

    async update(id: string | number, formData: FormData) {
      this.loading = true
      this.error = null
      try {
        const { data } = await axios.post<DashboardPortfolio>(`/portfolios/${id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        const index = this.portfolios.findIndex(p => p.id == id)
        if (index !== -1) {
          this.portfolios[index] = data
        }
        return data
      } catch (err: any) {
        this.error = err?.response?.data?.message || err?.message || 'Erreur lors de la mise à jour'
        throw err
      } finally {
        this.loading = false
      }
    },

    async destroy(id: string | number) {
      this.loading = true
      this.error = null
      try {
        await axios.delete(`/portfolios/${id}`)
        this.portfolios = this.portfolios.filter(p => p.id != id)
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
  import.meta.hot.accept(acceptHMRUpdate(usePortfolioStore, import.meta.hot))
}
