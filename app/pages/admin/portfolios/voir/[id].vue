<template>
  <div class="portfolios-voir-page">
    <AdminBreadcrumb :items="[{ label: 'Portfolio', link: '/admin/portfolios' }, { label: 'Détails du projet' }]" />

    <div class="page-header flex justify-between items-end">
      <div class="header-text">
        <h1>Détails du Projet</h1>
        <p>Consultation des informations du projet.</p>
      </div>
      <div class="header-actions">
        <NuxtLink v-if="project" :to="'/admin/portfolios/' + project.id" class="btn-edit">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
          Modifier
        </NuxtLink>
      </div>
    </div>

    <div v-if="loading" class="content-card min-h-[400px] flex items-center justify-center">
      <div class="animate-spin h-8 w-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full"></div>
    </div>

    <div v-else-if="project" class="content-card p-0 overflow-hidden">
      <!-- HEADER PROJET -->
      <div class="flex flex-col md:flex-row border-b border-gray-100">
        <div class="w-full md:w-1/3 bg-gray-50 flex items-center justify-center border-r border-gray-100 min-h-[300px] p-6">
          <div v-if="project.image_principale_url" 
               @click="openLightbox(0)"
               class="w-full h-full rounded-xl overflow-hidden shadow-sm cursor-pointer hover:opacity-90 transition group relative">
            <img :src="project.image_principale_url" class="w-full h-full object-cover" alt="Couverture" />
            <div class="absolute inset-0 bg-black/0 group-hover:bg-black/20 flex items-center justify-center transition-colors">
               <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" /></svg>
            </div>
          </div>
          <div v-else class="text-gray-400 flex flex-col items-center">
            <svg class="w-12 h-12 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            <span class="text-sm font-medium">Aucune image principale</span>
          </div>
        </div>
        <div class="w-full md:w-2/3 p-8 lg:p-12 flex flex-col justify-center">
          <div class="flex items-center gap-2 mb-4">
            <span class="px-3 py-1 bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider rounded-full">{{ project.categorie || 'Sans Catégorie' }}</span>
          </div>
          <h2 class="text-3xl md:text-4xl font-black text-gray-900 mb-8">{{ project.titre }}</h2>
          <div class="grid grid-cols-2 gap-y-8 gap-x-6 mt-4">
            <div>
              <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-2">Client</p>
              <p class="text-base font-semibold text-gray-800">{{ project.client || '-' }}</p>
            </div>
            <div>
              <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-2">Date de livraison</p>
              <p class="text-base font-semibold text-gray-800">{{ formatDate(project.date_realisation) }}</p>
            </div>
           
          </div>
        </div>
      </div>

      <!-- CONTENU -->
      <div v-if="hasText(project.description) || hasText(project.challenge) || hasText(project.solution) || hasText(project.resultats)" class="p-8 lg:p-12 bg-white grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- DESCRIPTION -->
        <div v-if="hasText(project.description)" style="background-color: #f0f9ff; padding: 2rem; border-radius: 1.25rem;">
          <h3 style="font-size: 0.875rem; font-weight: 900; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 1.25rem; display: flex; align-items: center;">
            <div style="width: 2.25rem; height: 2.25rem; border-radius: 9999px; background-color: #dbeafe; color: #2563eb; display: flex; align-items: center; justify-content: center; margin-right: 0.75rem;">
              <svg xmlns="http://www.w3.org/2000/svg" style="width: 1.15rem; height: 1.15rem;" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            Description
          </h3>
          <div class="prose text-sm text-gray-700 leading-relaxed" v-html="project.description"></div>
        </div>

        <!-- LE DEFI -->
        <div v-if="hasText(project.challenge)" style="background-color: #fffbeb; padding: 2rem; border-radius: 1.25rem;">
          <h3 style="font-size: 0.875rem; font-weight: 900; color: #78350f; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 1.25rem; display: flex; align-items: center;">
            <div style="width: 2.25rem; height: 2.25rem; border-radius: 9999px; background-color: #fef3c7; color: #d97706; display: flex; align-items: center; justify-content: center; margin-right: 0.75rem;">
              <svg xmlns="http://www.w3.org/2000/svg" style="width: 1.15rem; height: 1.15rem;" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            </div>
            Le Défi
          </h3>
          <div class="prose text-sm text-gray-700 leading-relaxed" v-html="project.challenge"></div>
        </div>

        <!-- LA SOLUTION -->
        <div v-if="hasText(project.solution)" style="background-color: #ecfdf5; padding: 2rem; border-radius: 1.25rem;">
          <h3 style="font-size: 0.875rem; font-weight: 900; color: #064e3b; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 1.25rem; display: flex; align-items: center;">
            <div style="width: 2.25rem; height: 2.25rem; border-radius: 9999px; background-color: #d1fae5; color: #059669; display: flex; align-items: center; justify-content: center; margin-right: 0.75rem;">
              <svg xmlns="http://www.w3.org/2000/svg" style="width: 1.15rem; height: 1.15rem;" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            La Solution
          </h3>
          <div class="prose text-sm text-gray-700 leading-relaxed" v-html="project.solution"></div>
        </div>

        <!-- RESULTATS -->
        <div v-if="hasText(project.resultats)" style="background-color: var(--color-primary); padding: 2rem; border-radius: 1.25rem; color: white;">
          <h3 style="font-size: 0.875rem; font-weight: 900; color: white; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 1.25rem; display: flex; align-items: center;">
            <div style="width: 2.25rem; height: 2.25rem; border-radius: 9999px; background-color: rgba(255,255,255,0.2); color: white; display: flex; align-items: center; justify-content: center; margin-right: 0.75rem;">
              <svg xmlns="http://www.w3.org/2000/svg" style="width: 1.15rem; height: 1.15rem;" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
            </div>
            Résultats
          </h3>
          <div class="prose prose-invert text-sm text-white/90 leading-relaxed" v-html="project.resultats"></div>
        </div>
      </div>

      <!-- GALERIE -->
      <div v-if="project.images_secondaires_urls && project.images_secondaires_urls.length > 0" class="p-8 lg:p-12 border-t border-gray-100 bg-gray-50/50">
        <h3 class="text-sm font-bold text-gray-800 uppercase tracking-widest mb-6">Galerie Additionnelle</h3>
        <div class="flex gap-4 overflow-x-auto pb-4">
          <div v-for="(img, idx) in project.images_secondaires_urls" :key="idx" 
               @click="openLightbox(project.image_principale_url ? idx + 1 : idx)"
               class="w-48 h-32 flex-shrink-0 rounded-lg overflow-hidden border border-gray-200 cursor-pointer hover:opacity-80 transition group relative">
            <img :src="img" class="w-full h-full object-cover group-hover:scale-105 transition-transform" />
            <div class="absolute inset-0 bg-black/0 group-hover:bg-black/20 flex items-center justify-center transition-colors">
               <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" /></svg>
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- LIGHTBOX MODAL -->
    <Teleport to="body">
      <div v-if="selectedImageIndex !== null" 
           style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 999999; display: flex; align-items: center; justify-content: center; background-color: rgba(0,0,0,0.9); padding: 2rem; backdrop-filter: blur(4px);"
           @click.self="closeLightbox">
        
        <!-- CLOSE BUTTON -->
        <button @click="closeLightbox" style="position: absolute; top: 1.5rem; right: 1.5rem; color: white; background: rgba(0,0,0,0.5); border: none; border-radius: 50%; padding: 0.5rem; cursor: pointer; z-index: 10;">
          <svg xmlns="http://www.w3.org/2000/svg" style="width: 2rem; height: 2rem;" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <!-- PREV BUTTON -->
        <button v-if="allImages.length > 1" @click.stop="prevImage" style="position: absolute; left: 1.5rem; top: 50%; transform: translateY(-50%); color: white; background: rgba(0,0,0,0.5); border: none; border-radius: 50%; padding: 1rem; cursor: pointer; z-index: 10;">
          <svg xmlns="http://www.w3.org/2000/svg" style="width: 2.5rem; height: 2.5rem;" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <!-- CURRENT IMAGE -->
        <img :src="allImages[selectedImageIndex]" style="max-width: 100%; max-height: 90vh; object-fit: contain; border-radius: 0.5rem; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);" />

        <!-- NEXT BUTTON -->
        <button v-if="allImages.length > 1" @click.stop="nextImage" style="position: absolute; right: 1.5rem; top: 50%; transform: translateY(-50%); color: white; background: rgba(0,0,0,0.5); border: none; border-radius: 50%; padding: 1rem; cursor: pointer; z-index: 10;">
          <svg xmlns="http://www.w3.org/2000/svg" style="width: 2.5rem; height: 2.5rem;" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
        
        <!-- INDICATOR -->
        <div v-if="allImages.length > 1" style="position: absolute; bottom: 1.5rem; color: white; font-weight: bold; background: rgba(0,0,0,0.5); padding: 0.5rem 1.5rem; border-radius: 9999px;">
          {{ selectedImageIndex + 1 }} / {{ allImages.length }}
        </div>
      </div>
    </Teleport>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePortfolioStore } from '~~/stores/portfolio'
import Swal from 'sweetalert2'

definePageMeta({ layout: 'admin' })
const route = useRoute()
const router = useRouter()
const portfolioStore = usePortfolioStore()

const project = ref<any>(null)
const loading = ref(true)

const hasText = (html?: string | null) => {
  if (!html) return false
  return html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').trim().length > 0
}

// Etat pour le modal d'image (lightbox avec galerie)
const selectedImageIndex = ref<number | null>(null)

// Computed property qui regroupe toutes les images du projet
const allImages = computed(() => {
  if (!project.value) return []
  const images: string[] = []
  if (project.value.image_principale_url) images.push(project.value.image_principale_url)
  if (Array.isArray(project.value.images_secondaires_urls)) images.push(...project.value.images_secondaires_urls)
  return images
})

const openLightbox = (index: number) => {
  selectedImageIndex.value = index;
}

const closeLightbox = () => {
  selectedImageIndex.value = null;
}

const nextImage = () => {
  if (selectedImageIndex.value !== null && allImages.value.length > 0) {
    selectedImageIndex.value = (selectedImageIndex.value + 1) % allImages.value.length;
  }
}

const prevImage = () => {
  if (selectedImageIndex.value !== null && allImages.value.length > 0) {
    selectedImageIndex.value = (selectedImageIndex.value - 1 + allImages.value.length) % allImages.value.length;
  }
}

const formatDate = (dateString?: string) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
};

onMounted(async () => {
  try {
    project.value = await portfolioStore.show(route.params.id as string)
  } catch (e) {
    Swal.fire('Erreur', 'Projet introuvable', 'error')
    router.push('/admin/portfolios')
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.portfolios-voir-page {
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
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.02);
}

.btn-edit {
  display: inline-flex;
  align-items: center;
  background: var(--color-primary);
  color: #ffffff;
  border: none;
  padding: 0.7rem 1.5rem;
  border-radius: 10px;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s ease;
  text-decoration: none;
}

.btn-edit:hover {
  filter: brightness(1.1);
  transform: translateY(-1px);
}

/* Scoped styles pour le rendu du HTML généré par Quill (prose) */
:deep(.prose p) {
  margin-bottom: 0.75rem;
}
:deep(.prose p:last-child) {
  margin-bottom: 0;
}
:deep(.prose ul) {
  list-style-type: disc;
  padding-left: 1.5rem;
  margin-bottom: 0.75rem;
}
:deep(.prose ol) {
  list-style-type: decimal;
  padding-left: 1.5rem;
  margin-bottom: 0.75rem;
}
:deep(.prose li) {
  margin-bottom: 0.25rem;
}
:deep(.prose strong) {
  font-weight: 700;
  color: #1e293b;
}
</style>
