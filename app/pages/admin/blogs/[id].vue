<template>
  <div class="blogs-edit-page">
    <AdminBreadcrumb :items="[{ label: 'Blogs', link: '/admin/blogs' }, { label: 'Modifier l\'article' }]" />

    <div class="page-header">
      <div class="header-text">
        <h1>Modifier l'Article</h1>
        <p>Mettez à jour le contenu, la couverture, la galerie et les pièces jointes.</p>
      </div>
    </div>

    <div v-if="loadingData" class="content-card flex items-center justify-center min-h-[400px]">
      <div class="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
    </div>

    <div v-else class="content-card">
      <form @submit.prevent="updateBlog" class="admin-form">
        <div class="form-grid">
          <!-- Colonne Principale -->
          <div class="form-main">
            <div class="form-group">
              <label>Titre de l'article</label>
              <input type="text" v-model="form.titre" placeholder="Saisissez un titre accrocheur..." required />
            </div>

            <div class="form-group">
              <label>Résumé <span class="text-gray-400 normal-case tracking-normal font-normal">(accroche affichée sur la liste des articles)</span></label>
              <textarea v-model="form.resume" rows="3" placeholder="Rédigez un court résumé de l'article..."></textarea>
            </div>

            <div class="form-group flex-1 quill-wrapper">
              <label>Contenu principal</label>
              <div ref="editorContainer" class="quill-editor"></div>
            </div>

            <!-- DOCUMENTS JOINTS -->
            <div class="attachments-section mt-8 bg-gray-50/70 p-5 sm:p-6 rounded-2xl border border-gray-200">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-4">
                <div class="min-w-0 flex-1">
                  <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider flex items-center gap-2">
                    <component :is="IconFile" class="w-4 h-4 text-primary shrink-0" />
                    Documents & Pièces jointes
                  </h3>
                  <p class="text-xs text-gray-500 mt-1">PDF, Word, Excel, PowerPoint, ZIP (max 50 Mo par fichier)</p>
                </div>
                <label class="cursor-pointer bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold h-10 px-4 rounded-xl border border-gray-200 hover:border-gray-300 transition-all inline-flex items-center justify-center gap-2 shadow-xs shrink-0 whitespace-nowrap self-start sm:self-auto">
                  <component :is="IconPlus" class="w-4 h-4 text-primary" />
                  <span>Ajouter des documents</span>
                  <input type="file" multiple @change="handleDocumentsUpload" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip" class="hidden" />
                </label>
              </div>

              <div v-if="existingDocuments.length === 0 && form.newDocuments.length === 0" class="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center text-gray-400 text-xs">
                Aucun document joint pour le moment.
              </div>

              <div v-else class="space-y-3">
                <div v-for="doc in existingDocuments" :key="doc.id" class="bg-white p-3.5 rounded-xl border border-gray-200 flex items-center justify-between gap-3 shadow-xs">
                  <div class="flex items-center gap-3 flex-1 min-w-0">
                    <span :class="['px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border shrink-0', getExtBadgeClass(doc.extension)]">
                      {{ doc.extension || 'FICHIER' }}
                    </span>
                    <div class="min-w-0">
                      <a :href="doc.url || getImageUrl(doc.chemin)" target="_blank" class="text-xs font-semibold text-gray-800 hover:text-primary truncate block">
                        {{ doc.titre }}
                      </a>
                      <span class="text-[10px] text-gray-400">{{ doc.taille_formatee || '' }}</span>
                    </div>
                  </div>
                  <button type="button" @click="markDeleteFichier(doc.id)" class="text-gray-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors shrink-0" title="Supprimer">
                    <component :is="IconClose" class="w-4 h-4" />
                  </button>
                </div>

                <div v-for="(doc, idx) in form.newDocuments" :key="'new-' + idx" class="bg-white p-3.5 rounded-xl border border-primary/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                  <div class="flex items-center gap-3 flex-1 min-w-0">
                    <span :class="['px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border shrink-0', getExtBadgeClass(doc.ext)]">
                      {{ doc.ext || 'FICHIER' }}
                    </span>
                    <div class="flex-1 min-w-0">
                      <input type="text" v-model="doc.titre" class="w-full text-xs font-semibold text-gray-800 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-primary focus:outline-none transition-colors py-0.5" placeholder="Titre affiché du document..." />
                      <span class="text-[10px] text-gray-400 block mt-0.5">{{ doc.sizeFormatee }} • Nouveau</span>
                    </div>
                  </div>
                  <button type="button" @click="removeNewDocument(idx)" class="text-gray-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors shrink-0" title="Retirer">
                    <component :is="IconClose" class="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <!-- VIDÉOS ASSOCIÉES -->
            <div class="videos-section mt-6 bg-gray-50/70 p-5 sm:p-6 rounded-2xl border border-gray-200">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-4">
                <div class="min-w-0 flex-1">
                  <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider flex items-center gap-2">
                    <component :is="IconVideo" class="w-4 h-4 text-[#FF8A00] shrink-0" />
                    Vidéos de l'article
                  </h3>
                  <p class="text-xs text-gray-500 mt-1">Lien YouTube / Vimeo ou téléversement direct d'une vidéo MP4</p>
                </div>
                <button type="button" @click="addVideo" class="bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold h-10 px-4 rounded-xl border border-gray-200 hover:border-gray-300 transition-all inline-flex items-center justify-center gap-2 shadow-xs shrink-0 whitespace-nowrap self-start sm:self-auto">
                  <component :is="IconPlus" class="w-4 h-4 text-[#FF8A00]" />
                  <span>Ajouter une vidéo</span>
                </button>
              </div>

              <div v-if="existingVideos.length === 0 && form.newVideos.length === 0" class="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center text-gray-400 text-xs">
                Aucune vidéo associée.
              </div>

              <div v-else class="space-y-4">
                <div v-for="vid in existingVideos" :key="vid.id" class="bg-white p-3.5 rounded-xl border border-gray-200 flex items-center justify-between gap-3 shadow-xs">
                  <div class="min-w-0">
                    <p class="text-xs font-bold text-gray-800 truncate">{{ vid.titre || 'Vidéo' }}</p>
                    <p class="text-[11px] text-gray-400 truncate">{{ vid.url_externe || vid.url || vid.chemin }}</p>
                  </div>
                  <button type="button" @click="markDeleteFichier(vid.id)" class="text-gray-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors shrink-0" title="Supprimer">
                    <component :is="IconClose" class="w-4 h-4" />
                  </button>
                </div>

                <div v-for="(vid, idx) in form.newVideos" :key="'new-vid-' + idx" class="bg-white p-4 rounded-xl border border-primary/30 shadow-xs space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2">
                    <div class="flex flex-wrap items-center gap-3">
                      <span class="text-xs font-bold text-gray-600">Nouvelle vidéo #{{ idx + 1 }}</span>
                      <div class="flex rounded-lg bg-gray-100 p-0.5 text-[11px] font-semibold">
                        <button type="button" :class="['px-2.5 py-1 rounded-md transition-colors', vid.mode === 'externe' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500 hover:text-gray-800']" @click="vid.mode = 'externe'">
                          Lien YouTube / Vimeo
                        </button>
                        <button type="button" :class="['px-2.5 py-1 rounded-md transition-colors', vid.mode === 'local' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500 hover:text-gray-800']" @click="vid.mode = 'local'">
                          Fichier vidéo (MP4)
                        </button>
                      </div>
                    </div>
                    <button type="button" @click="removeNewVideo(idx)" class="text-gray-400 hover:text-red-500 p-1 rounded-lg hover:bg-red-50 transition-colors" title="Retirer">
                      <component :is="IconClose" class="w-4 h-4" />
                    </button>
                  </div>

                  <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label class="text-[11px] font-bold text-gray-600 block mb-1">Titre de la vidéo</label>
                      <input type="text" v-model="vid.titre" placeholder="Ex: Démo, Tutoriel..." class="w-full text-xs p-2.5 rounded-lg border border-gray-200 focus:border-primary focus:outline-none" />
                    </div>
                    <div v-if="vid.mode === 'externe'">
                      <label class="text-[11px] font-bold text-gray-600 block mb-1">Lien de la vidéo</label>
                      <input type="url" v-model="vid.url" placeholder="https://www.youtube.com/watch?v=..." class="w-full text-xs p-2.5 rounded-lg border border-gray-200 focus:border-primary focus:outline-none" />
                    </div>
                    <div v-else>
                      <label class="text-[11px] font-bold text-gray-600 block mb-1">Fichier vidéo MP4 / WebM</label>
                      <input type="file" @change="(e) => handleVideoFileUpload(idx, e)" accept="video/mp4,video/webm,video/ogg" class="w-full text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-bold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Colonne Latérale -->
          <div class="form-sidebar bg-gray-50/50 p-6 rounded-2xl border border-gray-100 h-fit">
            <h3 class="text-sm text-gray-800 uppercase tracking-widest mb-6 border-b border-gray-200 pb-3">Détails & Médias</h3>

            <div class="form-group mb-4">
              <label>Catégorie</label>
              <select v-model="form.categorie" required class="custom-select text-sm">
                <option value="" disabled>Sélectionner une catégorie</option>
                <option v-for="cat in availableCategories" :key="cat" :value="cat">
                  {{ cat }}
                </option>
              </select>
            </div>

            <!-- Image de Couverture -->
            <div class="form-group mt-4">
              <label class="flex justify-between items-center">
                Image de Couverture
              </label>

              <div class="image-upload-box cover" :class="{ 'has-image': form.couverturePreview }">
                <div v-if="!form.couverturePreview" class="upload-placeholder">
                  <component :is="IconImage" class="upload-icon" />
                  <p>Changer l'image de couverture</p>
                  <span class="upload-hint">1200 x 630px recommandé</span>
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

            <!-- Galerie d'images -->
            <div class="form-group mt-4 border-t border-gray-200 pt-5">
              <label>Galerie de l'article (Optionnel)</label>
              <span class="text-[10px] text-gray-500 mb-2 block">Gérez les images supplémentaires de l'article.</span>

              <div class="gallery-grid">
                <div v-for="img in existingGallery" :key="img.id" class="gallery-thumb">
                  <img :src="img.url || getImageUrl(img.path)" alt="Gallery" />
                  <button type="button" class="btn-remove-thumb" @click="markDeleteImage(img.id)">
                    <component :is="IconClose" />
                  </button>
                </div>

                <div v-for="(img, idx) in form.newGalerie" :key="'new-' + idx" class="gallery-thumb">
                  <img :src="img.preview" alt="Gallery preview" />
                  <button type="button" class="btn-remove-thumb" @click="removeNewGalleryImg(idx)">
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
          <NuxtLink to="/admin/blogs" class="btn-cancel">Annuler</NuxtLink>
          <button type="submit" class="btn-save" :disabled="blogStore.loading">
            <component :is="IconSave" class="icon-sm" />
            {{ blogStore.loading ? 'Enregistrement...' : 'Enregistrer les modifications' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, h, onMounted, nextTick, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBlogStore } from '~~/stores/blog'
import Swal from 'sweetalert2'
import 'quill/dist/quill.snow.css'

definePageMeta({ layout: 'admin' })

const route = useRoute()
const router = useRouter()
const blogStore = useBlogStore()

const IconSave = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [h('path', { d: 'M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z' }), h('polyline', { points: '17 21 17 13 7 13 7 21' }), h('polyline', { points: '7 3 7 8 15 8' })])
const IconImage = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [h('rect', { x: '3', y: '3', width: '18', height: '18', rx: '2', ry: '2' }), h('circle', { cx: '8.5', cy: '8.5', r: '1.5' }), h('polyline', { points: '21 15 16 10 5 21' })])
const IconClose = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [h('line', { x1: '18', y1: '6', x2: '6', y2: '18' }), h('line', { x1: '6', y1: '6', x2: '18', y2: '18' })])
const IconPlus = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [h('line', { x1: '12', y1: '5', x2: '12', y2: '19' }), h('line', { x1: '5', y1: '12', x2: '19', y2: '12' })])
const IconFile = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
  h('path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }),
  h('polyline', { points: '14 2 14 8 20 8' }),
  h('line', { x1: '16', y1: '13', x2: '8', y2: '13' }),
  h('line', { x1: '16', y1: '17', x2: '8', y2: '17' }),
  h('polyline', { points: '10 9 9 9 8 9' })
])
const IconVideo = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
  h('polygon', { points: '23 7 16 12 23 17 23 7' }),
  h('rect', { x: '1', y: '5', width: '15', height: '14', rx: '2', ry: '2' })
])

const BLOG_CATEGORIES = [
  'Full-Stack',
  'Front-end',
  'Mobile',
  'Backend',
  'Base de données',
  'IA & Automatisation',
  'Outils',
  'Autre'
]

const loadingData = ref(true)
const existingImages = ref<any[]>([])
const existingFichiers = ref<any[]>([])
const deleteImageIds = ref<string[]>([])
const deleteFichierIds = ref<string[]>([])

const form = ref({
  titre: '',
  resume: '',
  categorie: '',
  contenu: '',
  couvertureFile: null as File | null,
  couverturePreview: '',
  newGalerie: [] as { file: File, preview: string }[],
  newDocuments: [] as { file: File, titre: string, size: number, sizeFormatee: string, ext: string }[],
  newVideos: [] as { titre: string, mode: 'externe' | 'local', url: string, file?: File }[]
})

const availableCategories = computed(() => {
  const list = [...BLOG_CATEGORIES]
  if (form.value.categorie && !list.includes(form.value.categorie)) {
    list.unshift(form.value.categorie)
  }
  return list
})

const existingGallery = computed(() =>
  existingImages.value.filter(img => !img.is_couverture && !deleteImageIds.value.includes(img.id))
)
const existingDocuments = computed(() =>
  existingFichiers.value.filter(f => f.type === 'document' && !deleteFichierIds.value.includes(f.id))
)
const existingVideos = computed(() =>
  existingFichiers.value.filter(f => f.type === 'video' && !deleteFichierIds.value.includes(f.id))
)

const getImageUrl = (path?: string | null) => {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  const base = (import.meta.env.VITE_STORAGE_URL || '').replace(/\/$/, '')
  return base ? `${base}/${path.replace(/^\//, '')}` : ''
}

const editorContainer = ref<HTMLElement | null>(null)
let quillInstance: any = null
let imgOverlay: HTMLElement | null = null

const setupImageResize = (quill: any) => {
  const editorRoot = quill.root as HTMLElement
  const container = editorRoot.parentElement as HTMLElement
  container.style.position = 'relative'

  const removeOverlay = () => {
    if (imgOverlay) { imgOverlay.remove(); imgOverlay = null }
  }

  const showOverlay = (img: HTMLImageElement) => {
    removeOverlay()
    imgOverlay = document.createElement('div')
    Object.assign(imgOverlay.style, {
      position: 'absolute',
      border: '2px solid #3b82f6',
      pointerEvents: 'none',
      boxSizing: 'border-box',
      zIndex: '100',
    })

    const reposition = () => {
      if (!imgOverlay) return
      const ir = img.getBoundingClientRect()
      const cr = container.getBoundingClientRect()
      imgOverlay.style.left = (ir.left - cr.left + container.scrollLeft) + 'px'
      imgOverlay.style.top = (ir.top - cr.top + container.scrollTop) + 'px'
      imgOverlay.style.width = ir.width + 'px'
      imgOverlay.style.height = ir.height + 'px'
    }
    reposition()
    container.appendChild(imgOverlay)

    const HANDLES: [string, string, string, string, string, number, number][] = [
      ['-7px', 'auto', 'auto', '-7px', 'nw-resize', -1, -1],
      ['-7px', 'auto', 'auto', 'calc(50% - 7px)', 'n-resize', 0, -1],
      ['-7px', '-7px', 'auto', 'auto', 'ne-resize', 1, -1],
      ['calc(50% - 7px)', '-7px', 'auto', 'auto', 'e-resize', 1, 0],
      ['auto', '-7px', '-7px', 'auto', 'se-resize', 1, 1],
      ['auto', 'auto', '-7px', 'calc(50% - 7px)', 's-resize', 0, 1],
      ['auto', 'auto', '-7px', '-7px', 'sw-resize', -1, 1],
      ['calc(50% - 7px)', 'auto', 'auto', '-7px', 'w-resize', -1, 0],
    ]

    HANDLES.forEach(([top, right, bottom, left, cursor, xSign, ySign]) => {
      const handle = document.createElement('div')
      Object.assign(handle.style, {
        position: 'absolute',
        width: '10px', height: '10px',
        background: '#3b82f6',
        border: '2px solid #ffffff',
        borderRadius: '2px',
        cursor,
        pointerEvents: 'all',
        zIndex: '101',
        boxSizing: 'border-box',
        top, right, bottom, left,
      })
      imgOverlay!.appendChild(handle)

      handle.addEventListener('mousedown', (e: MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        const startX = e.clientX
        const startY = e.clientY
        const startW = img.offsetWidth || img.naturalWidth || 300
        const startH = img.offsetHeight || img.naturalHeight || 200
        img.style.width = startW + 'px'
        img.style.height = startH + 'px'

        const onMove = (ev: MouseEvent) => {
          if (xSign !== 0) {
            const newW = Math.max(40, startW + (ev.clientX - startX) * xSign)
            img.style.width = newW + 'px'
            img.setAttribute('width', String(Math.round(newW)))
          }
          if (ySign !== 0) {
            const newH = Math.max(20, startH + (ev.clientY - startY) * ySign)
            img.style.height = newH + 'px'
            img.setAttribute('height', String(Math.round(newH)))
          }
          reposition()
        }
        const onUp = () => {
          document.removeEventListener('mousemove', onMove)
          document.removeEventListener('mouseup', onUp)
          form.value.contenu = quill.root.innerHTML
        }
        document.addEventListener('mousemove', onMove)
        document.addEventListener('mouseup', onUp)
      })
    })
  }

  quill.on('selection-change', (range: any) => {
    if (!range) { removeOverlay(); return }
    for (const idx of [range.index, range.index - 1]) {
      if (idx < 0) continue
      try {
        const [leaf] = quill.getLeaf(idx)
        const node = leaf?.domNode as HTMLElement
        if (node?.tagName === 'IMG') {
          showOverlay(node as HTMLImageElement)
          return
        }
      } catch (_) { /* ignore */ }
    }
    removeOverlay()
  })

  quill.on('text-change', () => {
    removeOverlay()
    form.value.contenu = quill.root.innerHTML
  })
}

const setupTableButton = (quill: any) => {
  const toolbarEl = quill.getModule('toolbar').container as HTMLElement
  const formats = document.createElement('span')
  formats.className = 'ql-formats'
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.title = 'Insérer un tableau'
  btn.className = 'ql-table-btn'
  btn.innerHTML = `<svg viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" width="18" height="18">
    <rect x="1" y="1" width="16" height="16" rx="1" fill="none" stroke="currentColor" stroke-width="1.5"/>
    <line x1="1" y1="6.5" x2="17" y2="6.5" stroke="currentColor" stroke-width="1.2"/>
    <line x1="1" y1="12" x2="17" y2="12" stroke="currentColor" stroke-width="1.2"/>
    <line x1="6.5" y1="1" x2="6.5" y2="17" stroke="currentColor" stroke-width="1.2"/>
    <line x1="12" y1="1" x2="12" y2="17" stroke="currentColor" stroke-width="1.2"/>
  </svg>`
  formats.appendChild(btn)
  toolbarEl.appendChild(formats)

  let pickerEl: HTMLElement | null = null
  const closePicker = () => { pickerEl?.remove(); pickerEl = null }

  btn.addEventListener('click', (e) => {
    e.stopPropagation()
    if (pickerEl) { closePicker(); return }
    pickerEl = document.createElement('div')
    Object.assign(pickerEl.style, {
      position: 'fixed', background: '#fff', border: '1px solid #e2e8f0',
      borderRadius: '10px', padding: '10px', boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
      zIndex: '9999', userSelect: 'none',
    })
    const grid = document.createElement('div')
    Object.assign(grid.style, { display: 'grid', gridTemplateColumns: 'repeat(8, 22px)', gap: '3px' })
    const label = document.createElement('div')
    Object.assign(label.style, { textAlign: 'center', fontSize: '11px', color: '#64748b', marginTop: '8px', fontFamily: 'inherit' })
    label.textContent = '1 × 1'

    const cells: HTMLElement[][] = []
    let hoverR = 1, hoverC = 1
    const highlight = (r: number, c: number) => {
      for (let rr = 1; rr <= 8; rr++)
        for (let cc = 1; cc <= 8; cc++) {
          const on = rr <= r && cc <= c
          cells[rr][cc].style.background = on ? '#3b82f6' : '#f8fafc'
          cells[rr][cc].style.borderColor = on ? '#2563eb' : '#d1d5db'
        }
      label.textContent = `${r} × ${c}`
    }

    for (let r = 1; r <= 8; r++) {
      cells[r] = []
      for (let c = 1; c <= 8; c++) {
        const cell = document.createElement('div')
        Object.assign(cell.style, { width: '22px', height: '22px', border: '1px solid #d1d5db', borderRadius: '3px', cursor: 'pointer', background: '#f8fafc', transition: 'background 0.08s' })
        cell.addEventListener('mouseover', () => { hoverR = r; hoverC = c; highlight(r, c) })
        cell.addEventListener('click', () => {
          closePicker()
          const tr = Array.from({ length: hoverR }, () =>
            `<tr>${Array.from({ length: hoverC }, () => '<td><p><br></p></td>').join('')}</tr>`
          ).join('')
          const html = `<table><tbody>${tr}</tbody></table><p><br></p>`
          const range = quill.getSelection(true)
          quill.clipboard.dangerouslyPasteHTML(range.index, html)
        })
        cells[r][c] = cell
        grid.appendChild(cell)
      }
    }

    pickerEl.appendChild(grid)
    pickerEl.appendChild(label)
    document.body.appendChild(pickerEl)
    const rect = btn.getBoundingClientRect()
    pickerEl.style.top = rect.bottom + 6 + 'px'
    pickerEl.style.left = rect.left + 'px'
    setTimeout(() => {
      document.addEventListener('click', function close() {
        closePicker()
        document.removeEventListener('click', close)
      })
    }, 0)
  })
}

const initQuill = async (initialHtml: string) => {
  await nextTick()
  if (import.meta.client && editorContainer.value) {
    const Quill = (await import('quill')).default
    quillInstance = new Quill(editorContainer.value, {
      theme: 'snow',
      placeholder: 'Rédigez le contenu complet de l\'article ici...',
      modules: {
        toolbar: {
          container: [
            [{ 'header': [1, 2, 3, 4, 5, 6, false] }, { 'size': ['small', false, 'large', 'huge'] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ 'script': 'sub' }, { 'script': 'super' }],
            [{ 'color': [] }, { 'background': [] }],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }, { 'indent': '-1' }, { 'indent': '+1' }],
            [{ 'align': [] }],
            ['blockquote', 'code-block'],
            ['link', 'image', 'video', 'clean']
          ],
          handlers: {
            image: () => {
              const input = document.createElement('input')
              input.setAttribute('type', 'file')
              input.setAttribute('accept', 'image/*')
              input.click()
              input.onchange = () => {
                const file = input.files?.[0]
                if (!file) return
                const reader = new FileReader()
                reader.onload = (e) => {
                  const range = quillInstance.getSelection(true)
                  quillInstance.insertEmbed(range.index, 'image', e.target?.result)
                  quillInstance.setSelection(range.index + 1)
                }
                reader.readAsDataURL(file)
              }
            },
            video: () => {
              const url = prompt('Collez le lien de la vidéo (YouTube, Vimeo…)')
              if (!url) return
              const range = quillInstance.getSelection(true)
              quillInstance.insertEmbed(range.index, 'video', url)
              quillInstance.setSelection(range.index + 1)
            }
          }
        }
      }
    })

    if (initialHtml) {
      quillInstance.clipboard.dangerouslyPasteHTML(initialHtml)
    }

    quillInstance.on('text-change', () => {
      form.value.contenu = quillInstance.root.innerHTML
    })

    setupImageResize(quillInstance)
    setupTableButton(quillInstance)
  }
}

onMounted(async () => {
  const id = route.params.id as string
  try {
    const data = await blogStore.show(id)
    form.value.titre = data.titre || ''
    form.value.resume = data.resume || ''
    form.value.categorie = data.categorie || ''
    form.value.contenu = data.contenu || ''
    existingImages.value = Array.isArray(data.images) ? data.images : []
    existingFichiers.value = Array.isArray(data.fichiers) ? data.fichiers : []

    const cover = existingImages.value.find((img: any) => img.is_couverture) || existingImages.value[0]
    form.value.couverturePreview = data.couverture_url || cover?.url || getImageUrl(cover?.path)
  } catch (err) {
    Swal.fire('Erreur', 'Impossible de charger l\'article.', 'error')
    router.push('/admin/blogs')
    return
  } finally {
    loadingData.value = false
  }

  await initQuill(form.value.contenu)
})

const handleCoverUpload = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files[0]) {
    form.value.couvertureFile = target.files[0]
    form.value.couverturePreview = URL.createObjectURL(target.files[0])
  }
}

const removeCover = () => {
  const cover = existingImages.value.find((img: any) => img.is_couverture)
  if (cover && !deleteImageIds.value.includes(cover.id)) {
    deleteImageIds.value.push(cover.id)
  }
  form.value.couvertureFile = null
  form.value.couverturePreview = ''
}

const handleGalleryUpload = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    Array.from(target.files).forEach(file => {
      form.value.newGalerie.push({ file, preview: URL.createObjectURL(file) })
    })
  }
}

const removeNewGalleryImg = (index: number) => {
  form.value.newGalerie.splice(index, 1)
}

const markDeleteImage = (id: string) => {
  if (!deleteImageIds.value.includes(id)) deleteImageIds.value.push(id)
}

const markDeleteFichier = (id: string) => {
  if (!deleteFichierIds.value.includes(id)) deleteFichierIds.value.push(id)
}

const getExtBadgeClass = (ext?: string) => {
  const e = (ext || '').toLowerCase()
  if (['pdf'].includes(e)) return 'bg-red-50 text-red-600 border-red-200'
  if (['doc', 'docx'].includes(e)) return 'bg-blue-50 text-blue-600 border-blue-200'
  if (['xls', 'xlsx'].includes(e)) return 'bg-emerald-50 text-emerald-600 border-emerald-200'
  if (['ppt', 'pptx'].includes(e)) return 'bg-amber-50 text-amber-600 border-amber-200'
  if (['zip', 'rar'].includes(e)) return 'bg-purple-50 text-purple-600 border-purple-200'
  return 'bg-gray-50 text-gray-600 border-gray-200'
}

const formatBytes = (bytes?: number) => {
  if (!bytes) return ''
  if (bytes >= 1048576) return (bytes / 1048576).toFixed(1) + ' Mo'
  if (bytes >= 1024) return (bytes / 1024).toFixed(1) + ' Ko'
  return bytes + ' o'
}

const handleDocumentsUpload = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    Array.from(target.files).forEach(file => {
      const ext = file.name.split('.').pop()?.toLowerCase() || ''
      const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name
      form.value.newDocuments.push({
        file,
        titre: baseName,
        size: file.size,
        sizeFormatee: formatBytes(file.size),
        ext,
      })
    })
    target.value = ''
  }
}

const removeNewDocument = (index: number) => {
  form.value.newDocuments.splice(index, 1)
}

const addVideo = () => {
  form.value.newVideos.push({ titre: '', mode: 'externe', url: '', file: undefined })
}

const removeNewVideo = (index: number) => {
  form.value.newVideos.splice(index, 1)
}

const handleVideoFileUpload = (index: number, e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files[0]) {
    const file = target.files[0]
    const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name
    form.value.newVideos[index].file = file
    if (!form.value.newVideos[index].titre) {
      form.value.newVideos[index].titre = baseName
    }
  }
}

const updateBlog = async () => {
  const id = route.params.id as string
  try {
    const formData = new FormData()
    formData.append('titre', form.value.titre)
    formData.append('resume', form.value.resume || '')
    formData.append('categorie', form.value.categorie)
    formData.append('contenu', form.value.contenu)

    if (form.value.couvertureFile) {
      formData.append('couverture', form.value.couvertureFile)
    }

    form.value.newGalerie.forEach(item => {
      formData.append('images[]', item.file)
    })

    deleteImageIds.value.forEach(imgId => {
      formData.append('delete_images[]', imgId)
    })

    deleteFichierIds.value.forEach(fId => {
      formData.append('delete_fichiers[]', fId)
    })

    form.value.newDocuments.forEach(doc => {
      if (doc.file) {
        formData.append('documents[]', doc.file)
        formData.append('documents_titres[]', doc.titre || '')
      }
    })

    form.value.newVideos.forEach(vid => {
      if (vid.mode === 'externe' && vid.url) {
        formData.append('videos_urls[]', vid.url)
        formData.append('videos_urls_titres[]', vid.titre || 'Vidéo')
      } else if (vid.mode === 'local' && vid.file) {
        formData.append('videos_fichiers[]', vid.file)
        formData.append('videos_fichiers_titres[]', vid.titre || 'Vidéo')
      }
    })

    await blogStore.update(id, formData)

    Swal.fire({
      icon: 'success',
      title: 'Modifications enregistrées',
      showConfirmButton: false,
      timer: 1500,
      customClass: { popup: 'swal2-custom-popup' }
    })
    router.push('/admin/blogs')
  } catch (error) {
    Swal.fire('Erreur', 'Impossible de mettre à jour l\'article.', 'error')
  }
}
</script>

<style scoped>
.blogs-edit-page {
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
.form-group textarea,
.custom-select {
  width: 100%;
  padding: 0.9rem 1.15rem;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  font-size: 0.95rem;
  color: #0f172a;
  outline: none;
  transition: all 0.2s ease;
  background: #f8fafc;
  font-family: inherit;
}

.custom-select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 1rem center;
  background-size: 1.25em 1.25em;
  padding-right: 3rem;
  cursor: pointer;
}

.form-group textarea {
  resize: vertical;
  flex: 1;
  line-height: 1.6;
}

.form-group input:focus,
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
  min-height: 400px;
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
  min-height: 400px;
  line-height: 1.6;
}

:deep(.ql-editor img) {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
  margin: 0.5rem 0;
  cursor: pointer;
}

:deep(.ql-table-btn) {
  width: 28px !important;
  height: 24px !important;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 !important;
  color: #444;
  cursor: pointer;
  background: none;
  border: none;
}

:deep(.ql-editor table) {
  border-collapse: collapse;
  width: 100%;
  margin: 0.5rem 0;
  table-layout: fixed;
}
:deep(.ql-editor td),
:deep(.ql-editor th) {
  border: 1px solid #cbd5e1;
  padding: 6px 10px;
  min-width: 60px;
  vertical-align: top;
}
:deep(.ql-editor th) {
  background: #f1f5f9;
  font-weight: 600;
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

.upload-hint {
  font-size: 0.7rem;
  color: #94a3b8;
  margin-top: 0.4rem;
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
