<template>
  <div class="portfolios-ajouter-page">
    <AdminBreadcrumb :items="[{ label: 'Projets', link: '/admin/portfolios' }, { label: 'Modifier le projet' }]" />

    <div class="page-header">
      <div class="header-text">
        <h1>Modifier le Projet</h1>
        <p>Mettez à jour les informations de cette réalisation.</p>
      </div>
    </div>

    <div v-if="loading" class="bg-white rounded-2xl h-96 animate-pulse border border-gray-100 shadow-sm"></div>

    <div v-else class="content-card">
      <form @submit.prevent="updateProject" class="admin-form">
        <div class="form-grid">
          <!-- Colonne Principale -->
          <div class="form-main">
            <div class="form-group">
              <label class="flex items-center gap-2">
                Titre du projet
                <span class="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full uppercase tracking-widest font-bold">Requis</span>
              </label>
              <input type="text" v-model="form.titre" required />
            </div>

            <div class="form-group">
              <label>
                Résumé court
                <span class="text-gray-400 normal-case tracking-normal ml-1">(Affiché sur l'accueil et la liste des projets)</span>
              </label>
              <textarea
                v-model="form.resume"
                rows="3"
                placeholder="Une ou deux phrases claires qui résument le projet..."
              ></textarea>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-2">
              <div class="form-group">
                <label>Client <span class="text-gray-400 normal-case tracking-normal ml-1">(Optionnel)</span></label>
                <input type="text" v-model="form.client" />
              </div>
              <div class="form-group">
                <label>Votre rôle <span class="text-gray-400 normal-case tracking-normal ml-1">(Optionnel)</span></label>
                <input type="text" v-model="form.role" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-2">
              <div class="form-group">
                <label>Durée <span class="text-gray-400 normal-case tracking-normal ml-1">(Optionnel)</span></label>
                <input type="text" v-model="form.duree" />
              </div>
              <div class="form-group">
                <label>Date de réalisation <span class="text-gray-400 normal-case tracking-normal ml-1">(Optionnel)</span></label>
                <input type="date" v-model="form.date_realisation" />
              </div>
            </div>

            <!-- Description avec Quill complet -->
            <div class="form-group mb-6">
              <label>Description détaillée <span class="text-gray-400 normal-case tracking-normal ml-1">(Optionnel)</span></label>
              <AdminRichEditor v-model="form.description" placeholder="Décrivez le projet..." />
            </div>

            <!-- Challenge avec Quill complet -->
            <div class="form-group mb-6">
              <label>Le Défi (Challenge) <span class="text-gray-400 normal-case tracking-normal ml-1">(Optionnel)</span></label>
              <AdminRichEditor v-model="form.challenge" placeholder="Quel était le défi ?" />
            </div>

            <!-- Solution avec Quill complet -->
            <div class="form-group mb-6">
              <label>La Solution apportée <span class="text-gray-400 normal-case tracking-normal ml-1">(Optionnel)</span></label>
              <AdminRichEditor v-model="form.solution" placeholder="Quelle solution ?" />
            </div>

            <!-- Résultats avec Quill complet -->
            <div class="form-group mb-6">
              <label>Les Résultats (Impact) <span class="text-gray-400 normal-case tracking-normal ml-1">(Optionnel)</span></label>
              <AdminRichEditor v-model="form.resultats" placeholder="Quels résultats ?" />
            </div>

            <!-- Fonctionnalités implémentées avec captures -->
            <div class="mb-6">
              <AdminProjectFeaturesEditor v-model="form.fonctionnalites" />
            </div>
          </div>

          <!-- Colonne Latérale -->
          <div class="form-sidebar bg-gray-50/50 p-6 rounded-2xl border border-gray-100 h-fit">
            <h3 class="text-sm text-gray-800 uppercase tracking-widest mb-6 border-b border-gray-200 pb-3">Paramètres & Médias</h3>

            <div class="mb-5 p-3.5 rounded-xl bg-white border border-gray-200">
              <label class="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  v-model="form.mis_en_avant"
                  class="mt-0.5 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span>
                  <span class="block text-xs font-semibold text-gray-800">Afficher sur la page d'accueil</span>
                  <span class="block text-[11px] text-gray-500 mt-0.5">Met ce projet dans la section "Projets sélectionnés".</span>
                </span>
              </label>
            </div>

            <div class="form-group mb-4">
              <label>Catégorie</label>
              <select v-model="form.categorie" class="custom-select">
                <option value="Full-Stack">Full-Stack</option>
                <option value="Web">Web</option>
                <option value="Mobile">Mobile</option>
              </select>
            </div>

            <div class="form-group mb-4">
              <label>Statut</label>
              <select v-model="form.statut" class="custom-select">
                <option value="En production">En production</option>
                <option value="Déployé">Déployé</option>
                <option value="En cours">En cours</option>
              </select>
            </div>

            <!-- Technologies depuis la base -->
            <div class="form-group mb-4">
              <div class="flex items-center justify-between gap-2">
                <label class="mb-0">Technologies utilisées</label>
                <NuxtLink to="/admin/technologies" class="text-[11px] font-medium text-primary hover:underline">
                  Gérer les logos
                </NuxtLink>
              </div>
              <div v-if="techStore.technologies.length === 0" class="text-xs text-gray-400 py-2">
                Aucune technologie disponible.
              </div>
              <div v-else class="flex flex-wrap gap-2 mt-1">
                <button
                  v-for="tech in techStore.technologies"
                  :key="tech.id"
                  type="button"
                  @click="toggleTech(tech.id)"
                  :class="[
                    'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition cursor-pointer',
                    form.technology_ids.includes(tech.id)
                      ? 'bg-primary text-white border-primary shadow-xs'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
                  ]"
                >
                  <img
                    v-if="tech.logo_url"
                    :src="tech.logo_url"
                    :alt="tech.nom"
                    class="h-3.5 w-3.5 object-contain"
                  />
                  <span
                    v-else
                    class="h-2.5 w-2.5 rounded-full shrink-0"
                    :style="{ backgroundColor: form.technology_ids.includes(tech.id) ? '#ffffff' : (tech.couleur || '#15493A') }"
                  />
                  <span>{{ tech.nom }}</span>
                </button>
              </div>
            </div>

            <div class="form-group mb-4">
              <label>Lien démo / site live</label>
              <input type="url" v-model="form.lien_demo" placeholder="https://..." />
            </div>

            <div class="form-group mb-4">
              <label>Lien GitHub</label>
              <input type="url" v-model="form.lien_github" placeholder="https://github.com/..." />
            </div>

            <!-- Image de Couverture -->
            <div class="form-group mt-4">
              <label class="flex justify-between items-center">Image Principale</label>

              <div class="image-upload-box cover" :class="{ 'has-image': form.couverturePreview }">
                <div v-if="!form.couverturePreview" class="upload-placeholder">
                  <component :is="IconImage" class="upload-icon" />
                  <p>Mettre à jour l'image</p>
                </div>
                <div v-else class="preview-container">
                  <img :src="form.couverturePreview" class="image-preview" alt="Couverture" />
                  <button type="button" class="btn-remove-img" @click.stop="removeCover" title="Retirer">
                    <component :is="IconClose" />
                  </button>
                </div>
                <input type="file" @change="handleCoverUpload" accept="image/*" class="file-input" />
              </div>
            </div>

            <!-- Galerie d'images additionnelles -->
            <div class="form-group mt-4 border-t border-gray-200 pt-5">
              <label>Galerie du projet (Optionnel)</label>
              <span class="text-[10px] text-gray-500 mb-2 block">
                Ajoutez des images supplémentaires pour le slider. Sélectionner de nouvelles images remplace l'ancienne galerie.
              </span>

              <div v-if="existingGalleryUrls.length > 0 && form.galerie.length === 0" class="mb-3">
                <span class="text-[10px] font-semibold uppercase tracking-wider text-gray-400 block mb-1.5">
                  Galerie actuelle ({{ existingGalleryUrls.length }})
                </span>
                <div class="gallery-grid">
                  <div v-for="(url, idx) in existingGalleryUrls" :key="url" class="gallery-thumb">
                    <img :src="url" :alt="`Image ${idx + 1}`" />
                  </div>
                </div>
              </div>

              <div class="gallery-grid">
                <div v-for="(img, idx) in form.galerie" :key="idx" class="gallery-thumb">
                  <img :src="img.preview" alt="Gallery preview" />
                  <button type="button" class="btn-remove-thumb" @click="removeGalleryImg(idx)">
                    <component :is="IconClose" />
                  </button>
                </div>

                <div class="gallery-add-btn">
                  <component :is="IconPlus" class="h-6 w-6 text-gray-400" />
                  <input type="file" multiple @change="handleGalleryUpload" accept="image/*" class="file-input" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="form-actions border-top">
          <NuxtLink to="/admin/portfolios" class="btn-cancel">Annuler</NuxtLink>
          <button type="submit" class="btn-save edit" :disabled="portfolioStore.loading">
            <component :is="IconSave" class="icon-sm" />
            {{ portfolioStore.loading ? 'Enregistrement...' : 'Mettre à jour' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, h, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { usePortfolioStore } from '~~/stores/portfolio'
import { useTechnologyStore } from '~~/stores/technology'
import type { EditableFeatureItem } from '~/components/admin/ProjectFeaturesEditor.vue'
import Swal from 'sweetalert2'

definePageMeta({ layout: 'admin' })

const portfolioStore = usePortfolioStore()
const techStore = useTechnologyStore()
const router = useRouter()
const route = useRoute()
const id = route.params.id as string

const IconSave = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [h('path', { d: 'M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z' }), h('polyline', { points: '17 21 17 13 7 13 7 21' }), h('polyline', { points: '7 3 7 8 15 8' })])
const IconImage = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [h('rect', { x: '3', y: '3', width: '18', height: '18', rx: '2', ry: '2' }), h('circle', { cx: '8.5', cy: '8.5', r: '1.5' }), h('polyline', { points: '21 15 16 10 5 21' })])
const IconClose = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [h('line', { x1: '18', y1: '6', x2: '6', y2: '18' }), h('line', { x1: '6', y1: '6', x2: '18', y2: '18' })])
const IconPlus = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [h('line', { x1: '12', y1: '5', x2: '12', y2: '19' }), h('line', { x1: '5', y1: '12', x2: '19', y2: '12' })])

const form = ref({
  titre: '',
  resume: '',
  client: '',
  role: '',
  duree: '',
  statut: 'En production',
  categorie: 'Full-Stack',
  technology_ids: [] as string[],
  date_realisation: '',
  description: '',
  challenge: '',
  solution: '',
  resultats: '',
  lien_demo: '',
  lien_github: '',
  mis_en_avant: false,
  couvertureFile: null as File | null,
  couverturePreview: '',
  removeCoverFlag: false,
  galerie: [] as { file: File, preview: string }[],
  fonctionnalites: [] as EditableFeatureItem[]
})

const loading = ref(true)
const existingGalleryUrls = ref<string[]>([])

const toggleTech = (id: string) => {
  const idx = form.value.technology_ids.indexOf(id)
  if (idx === -1) {
    form.value.technology_ids.push(id)
  } else {
    form.value.technology_ids.splice(idx, 1)
  }
}

onMounted(async () => {
  try {
    const [, data] = await Promise.all([
      techStore.fetch(),
      portfolioStore.show(id)
    ])
    form.value.titre = data.titre || ''
    form.value.resume = data.resume || ''
    form.value.client = data.client || ''
    form.value.role = data.role || ''
    form.value.duree = data.duree || ''
    form.value.statut = data.statut || 'En production'
    form.value.categorie = data.categorie || 'Full-Stack'
    form.value.technology_ids = Array.isArray(data.technologies_list)
      ? data.technologies_list.map(t => t.id)
      : []
    form.value.date_realisation = data.date_realisation ? data.date_realisation.split('T')[0] : ''
    form.value.description = data.description || ''
    form.value.challenge = data.challenge || ''
    form.value.solution = data.solution || ''
    form.value.resultats = data.resultats || ''
    form.value.lien_demo = data.lien_demo || ''
    form.value.lien_github = data.lien_github || ''
    form.value.mis_en_avant = Boolean(data.mis_en_avant)
    form.value.couverturePreview = data.image_principale_url || ''
    existingGalleryUrls.value = Array.isArray(data.images_secondaires_urls) ? data.images_secondaires_urls : []
    form.value.fonctionnalites = Array.isArray(data.fonctionnalites)
      ? data.fonctionnalites.map((feat, idx) => ({
          _key: feat.id || `feat-${idx}`,
          id: feat.id,
          titre: feat.titre || '',
          description: feat.description || '',
          imageFile: null,
          imagePreview: feat.image_url || '',
          removeImage: false
        }))
      : []

    loading.value = false
  } catch {
    Swal.fire('Erreur', 'Projet introuvable', 'error')
    router.push('/admin/portfolios')
  }
})

const handleCoverUpload = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    const file = target.files[0]
    if (file) {
      form.value.couvertureFile = file
      form.value.couverturePreview = URL.createObjectURL(file)
      form.value.removeCoverFlag = false
    }
  }
}

const removeCover = () => {
  form.value.couvertureFile = null
  form.value.couverturePreview = ''
  form.value.removeCoverFlag = true
}

const handleGalleryUpload = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    Array.from(target.files).forEach(file => {
      if (file) {
        form.value.galerie.push({
          file,
          preview: URL.createObjectURL(file)
        })
      }
    })
  }
}

const removeGalleryImg = (index: number) => {
  form.value.galerie.splice(index, 1)
}

const updateProject = async () => {
  if (!form.value.titre.trim()) {
    Swal.fire('Attention', 'Le titre est requis.', 'warning')
    return
  }

  try {
    const formData = new FormData()
    formData.append('titre', form.value.titre.trim())
    formData.append('resume', form.value.resume.trim())
    formData.append('client', form.value.client.trim())
    formData.append('role', form.value.role.trim())
    formData.append('duree', form.value.duree.trim())
    formData.append('statut', form.value.statut)
    formData.append('categorie', form.value.categorie)
    formData.append('technology_ids', JSON.stringify(form.value.technology_ids))
    formData.append('date_realisation', form.value.date_realisation)
    formData.append('description', form.value.description)
    formData.append('challenge', form.value.challenge)
    formData.append('solution', form.value.solution)
    formData.append('resultats', form.value.resultats)
    formData.append('lien_demo', form.value.lien_demo.trim())
    formData.append('lien_github', form.value.lien_github.trim())
    formData.append('mis_en_avant', form.value.mis_en_avant ? '1' : '0')

    if (form.value.couvertureFile) {
      formData.append('image_principale', form.value.couvertureFile)
    } else if (form.value.removeCoverFlag) {
      formData.append('remove_image_principale', '1')
    }

    if (form.value.galerie.length > 0) {
      form.value.galerie.forEach(item => {
        formData.append('images_secondaires[]', item.file)
      })
    }

    formData.append('sync_fonctionnalites', '1')
    form.value.fonctionnalites.forEach((feat, idx) => {
      if (feat.id) {
        formData.append(`fonctionnalites[${idx}][id]`, feat.id)
      }
      formData.append(`fonctionnalites[${idx}][titre]`, feat.titre.trim())
      formData.append(`fonctionnalites[${idx}][description]`, feat.description.trim())
      if (feat.imageFile) {
        formData.append(`fonctionnalites[${idx}][image]`, feat.imageFile)
      } else if (feat.removeImage) {
        formData.append(`fonctionnalites[${idx}][remove_image]`, '1')
      }
    })

    await portfolioStore.update(id, formData)

    Swal.fire({
      icon: 'success',
      title: 'Projet mis à jour',
      showConfirmButton: false,
      timer: 1500,
      customClass: { popup: 'swal2-custom-popup' }
    })
    router.push('/admin/portfolios')
  } catch (error: any) {
    Swal.fire('Erreur', error?.response?.data?.message || 'Impossible de mettre à jour le projet.', 'error')
  }
}
</script>

<style scoped>
.portfolios-ajouter-page {
  display: flex;
  flex-direction: column;
}

.page-header {
  margin-top: 1rem;
  margin-bottom: 2.5rem;
}

.header-text h1 {
  font-size: 1.75rem;
  color: #000000;
  margin: 0;
}

.header-text p {
  color: #64748b;
  font-size: 0.95rem;
  margin-top: 0.25rem;
}

.content-card {
  background: #ffffff;
  border-radius: 20px;
  border: 1px solid #eef2f6;
  padding: 2.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.02);
}

.form-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 3rem;
}

.form-main {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1.25rem;
}

.form-group label {
  font-size: 0.75rem;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.form-group input[type="text"],
.form-group input[type="url"],
.form-group input[type="date"],
.form-group textarea,
.custom-select {
  width: 100%;
  padding: 0.85rem 1.1rem;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  font-size: 0.92rem;
  color: #0f172a;
  outline: none;
  transition: all 0.2s ease;
  background: #f8fafc;
  font-family: inherit;
}

.form-group input:focus,
.form-group textarea:focus,
.custom-select:focus {
  background: #ffffff;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 4px rgba(var(--color-primary-rgb), 0.1);
}

.quill-wrapper {
  display: flex;
  flex-direction: column;
}

.quill-editor {
  background: #f8fafc;
  font-family: inherit;
  font-size: 0.95rem;
}

:deep(.ql-toolbar.ql-snow) {
  border-radius: 12px 12px 0 0;
  border-color: #e2e8f0;
  background: #ffffff;
  font-family: inherit;
  padding: 12px;
}

:deep(.ql-container.ql-snow) {
  border-radius: 0 0 12px 12px;
  border-color: #e2e8f0;
  transition: all 0.2s ease;
}

:deep(.ql-container.ql-snow.ql-focus) {
  background: #ffffff;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 4px rgba(var(--color-primary-rgb), 0.1);
}

:deep(.ql-editor) {
  min-height: 150px;
  line-height: 1.6;
}

.image-upload-box.cover {
  position: relative;
  width: 100%;
  height: 160px;
  border: 2px dashed #cbd5e1;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8fafc;
  transition: all 0.3s ease;
  overflow: hidden;
}

.image-upload-box.cover:not(.has-image):hover {
  background: #f1f5f9;
  border-color: var(--color-primary);
  cursor: pointer;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  pointer-events: none;
}

.upload-icon {
  width: 32px;
  height: 32px;
  color: #94a3b8;
  margin-bottom: 0.5rem;
}

.upload-placeholder p {
  color: #475569;
  margin: 0;
  font-size: 0.85rem;
}

.file-input {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.preview-container {
  width: 100%;
  height: 100%;
  position: relative;
}

.image-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.btn-remove-img {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(0, 0, 0, 0.6);
  border: none;
  color: #fff;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  backdrop-filter: blur(4px);
  z-index: 10;
  transition: all 0.2s ease;
}

.btn-remove-img:hover {
  background: #ef4444;
}

.btn-remove-img svg {
  width: 14px;
  height: 14px;
}

.gallery-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.gallery-thumb {
  width: 65px;
  height: 65px;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
  border: 1px solid #e2e8f0;
}

.gallery-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.btn-remove-thumb {
  position: absolute;
  top: 4px;
  right: 4px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  border: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}

.btn-remove-thumb svg {
  width: 10px;
  height: 10px;
}

.btn-remove-thumb:hover {
  background: #ef4444;
}

.gallery-add-btn {
  width: 65px;
  height: 65px;
  border: 2px dashed #cbd5e1;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  cursor: pointer;
  background: #f8fafc;
  transition: all 0.2s ease;
}

.gallery-add-btn:hover {
  border-color: var(--color-primary);
  background: rgba(var(--color-primary-rgb), 0.05);
}

.border-top {
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid #f1f5f9;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}

.btn-cancel {
  background: transparent;
  border: 1px solid #cbd5e1;
  color: #475569;
  padding: 0.8rem 1.8rem;
  border-radius: 10px;
  font-size: 0.95rem;
  text-decoration: none;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
}

.btn-cancel:hover {
  background: #f8fafc;
  border-color: #94a3b8;
}

.btn-save {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: var(--color-primary);
  color: #ffffff;
  border: none;
  padding: 0.8rem 1.8rem;
  border-radius: 10px;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-save:hover {
  filter: brightness(1.1);
  box-shadow: 0 4px 12px rgba(var(--color-primary-rgb), 0.2);
  transform: translateY(-1px);
}

.icon-sm {
  width: 18px;
  height: 18px;
}

@media (max-width: 900px) {
  .form-grid {
    grid-template-columns: 1fr;
    gap: 2rem;
  }

  .form-sidebar {
    height: auto;
  }
}
</style>
