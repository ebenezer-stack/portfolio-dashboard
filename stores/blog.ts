import axios from 'axios'
import { acceptHMRUpdate, defineStore } from 'pinia'

export interface BlogImage {
  id: string
  path: string
  blog_id: string
  is_couverture: boolean
  created_at: string
  updated_at: string
}

export interface BlogFichier {
  id: string
  blog_id: string
  titre?: string
  type: 'document' | 'video'
  source: 'local' | 'externe'
  chemin?: string
  url_externe?: string
  extension?: string
  taille_octets?: number
  taille_formatee?: string
  url?: string
  embed_url?: string
  ordre?: number
  created_at?: string
  updated_at?: string
}

export interface Blog {
  id: string
  titre: string
  resume?: string
  extrait?: string
  contenu: string
  categorie: string
  couverture_url?: string | null
  galerie_urls?: string[]
  temps_lecture?: string
  images: BlogImage[]
  fichiers?: BlogFichier[]
  created_at: string
  updated_at: string
}

export const useBlogStore = defineStore('blog', {
  state: () => ({
    blogs: [] as Blog[],
    loading: false
  }),

  actions: {
    async fetch() {
      this.loading = true
      try {
        const { data } = await axios.get<Blog[]>('/blogs')
        this.blogs = Array.isArray(data) ? data : []
        return this.blogs
      } finally {
        this.loading = false
      }
    },

    async show(id: string) {
      this.loading = true
      try {
        const { data } = await axios.get<Blog>(`/blogs/${id}`)
        return data
      } finally {
        this.loading = false
      }
    },

    async store(formData: FormData) {
      this.loading = true
      try {
        const { data } = await axios.post<Blog>('/blogs', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        if (data?.id) {
          this.blogs.unshift(data)
        }
        return data
      } finally {
        this.loading = false
      }
    },

    async update(id: string, formData: FormData) {
      this.loading = true
      try {
        if (!formData.has('_method')) formData.append('_method', 'PUT')
        const { data } = await axios.post<Blog>(`/blogs/${id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        const index = this.blogs.findIndex(b => b.id === id)
        if (index !== -1) {
          this.blogs[index] = data
        }
        return data
      } finally {
        this.loading = false
      }
    },

    async destroy(id: string) {
      this.loading = true
      try {
        await axios.delete(`/blogs/${id}`)
        this.blogs = this.blogs.filter(b => b.id !== id)
      } finally {
        this.loading = false
      }
    }
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useBlogStore, import.meta.hot))
}
