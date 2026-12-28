import axios from 'axios'
import { acceptHMRUpdate, defineStore } from 'pinia'

interface PublicProfileResponse {
  nom?: string | null
  prenom?: string | null
  avatar?: string | null
  avatar_url?: string | null
  cv?: string | null
  cv_url?: string | null
}

export const useProfileStore = defineStore('profile', {
  state: () => ({
    avatar: null as string | null,
    avatarUrl: null as string | null,
    cv: null as string | null,
    cvUrl: null as string | null,
    loading: false,
    uploading: false,
    uploadingCv: false
  }),

  actions: {
    async fetchProfile() {
      this.loading = true
      try {
        const { data } = await axios.get<PublicProfileResponse>('/profile/public')
        this.avatar = data.avatar ?? null
        this.avatarUrl = data.avatar_url ?? null
        this.cv = data.cv ?? null
        this.cvUrl = data.cv_url ?? null
      } finally {
        this.loading = false
      }
    },

    async uploadAvatar(file: File) {
      this.uploading = true
      try {
        const formData = new FormData()
        formData.append('avatar', file)

        const { data } = await axios.post<PublicProfileResponse>('/profile/avatar', formData)
        this.avatar = data.avatar ?? null
        this.avatarUrl = data.avatar_url ?? null
        return data
      } finally {
        this.uploading = false
      }
    },

    async deleteAvatar() {
      this.uploading = true
      try {
        await axios.delete('/profile/avatar')
        this.avatar = null
        this.avatarUrl = null
      } finally {
        this.uploading = false
      }
    },

    async uploadCv(file: File) {
      this.uploadingCv = true
      try {
        const formData = new FormData()
        formData.append('cv', file)

        const { data } = await axios.post<PublicProfileResponse>('/profile/cv', formData)
        this.cv = data.cv ?? null
        this.cvUrl = data.cv_url ?? null
        return data
      } finally {
        this.uploadingCv = false
      }
    },

    async deleteCv() {
      this.uploadingCv = true
      try {
        await axios.delete('/profile/cv')
        this.cv = null
        this.cvUrl = null
      } finally {
        this.uploadingCv = false
      }
    }
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useProfileStore, import.meta.hot))
}
