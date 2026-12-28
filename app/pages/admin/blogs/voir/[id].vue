<template>
  <div class="blogs-voir-page min-h-screen bg-[#f8fafc] p-6 space-y-6">
    <AdminBreadcrumb :items="[{ label: 'Blogs', link: '/admin/blogs' }, { label: 'Détails de l\'article' }]" />

    <div class="page-header flex justify-between items-end bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
      <div class="header-text">
        <h1 class="text-xl font-bold text-gray-900">Détails de l'Article</h1>
        <p class="text-xs text-gray-500 mt-1 uppercase tracking-wider">Consultation des informations de l'article de blog.</p>
      </div>
      <div class="header-actions">
        <NuxtLink v-if="blog" :to="'/admin/blogs/' + blog.id" class="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-colors text-sm font-semibold">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
          Modifier
        </NuxtLink>
      </div>
    </div>

    <div v-if="loading" class="bg-white rounded-2xl shadow-sm border border-gray-100 min-h-[400px] flex items-center justify-center">
      <div class="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
    </div>

    <div v-else-if="blog" class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <!-- HEADER ARTICLE -->
      <div class="flex flex-col md:flex-row border-b border-gray-100">
        <div class="w-full md:w-1/3 bg-gray-50 flex items-center justify-center border-r border-gray-100 min-h-[300px] p-6">
          <div v-if="couvertureUrl" 
               class="w-full h-full rounded-xl overflow-hidden shadow-sm relative">
            <img :src="couvertureUrl" class="w-full h-full object-cover" alt="Couverture" />
          </div>
          <div v-else class="text-gray-400 flex flex-col items-center">
            <svg class="w-12 h-12 mb-3 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            <span class="text-sm font-medium uppercase tracking-wider">Aucune image principale</span>
          </div>
        </div>
        <div class="w-full md:w-2/3 p-8 lg:p-12 flex flex-col justify-center">
          <div class="flex items-center gap-2 mb-4">
            <span class="px-3 py-1 bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider rounded-full">{{ blog.categorie || 'Sans Catégorie' }}</span>
          </div>
          <h2 class="text-3xl md:text-4xl font-black text-gray-900 mb-4 leading-tight">{{ blog.titre }}</h2>
          <p v-if="blog.resume" class="text-base text-gray-500 italic border-l-4 border-primary/40 pl-4 mb-4 leading-relaxed">{{ blog.resume }}</p>
          <div class="grid grid-cols-2 gap-y-8 gap-x-6 mt-4 border-t border-gray-100 pt-6">
            <div>
              <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Date de création</p>
              <p class="text-sm font-semibold text-gray-800">{{ formatDate(blog.created_at) }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- CONTENU -->
      <div class="p-8 lg:p-12">
        <h3 class="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
          <span class="w-6 h-[2px] bg-primary/50"></span>
          Contenu de l'article
        </h3>
        <div class="custom-content text-gray-700" v-html="blog.contenu"></div>
      </div>

      <!-- VIDÉOS ASSOCIÉES -->
      <div v-if="videos && videos.length > 0" class="p-8 lg:p-12 border-t border-gray-100 bg-gray-50/30">
        <h3 class="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
          <span class="w-6 h-[2px] bg-[#FF8A00]"></span>
          Vidéos associées ({{ videos.length }})
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div 
            v-for="vid in videos" 
            :key="vid.id"
            class="bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-xs flex flex-col"
          >
            <div class="relative w-full aspect-video bg-black">
              <iframe 
                v-if="vid.embed_url"
                :src="vid.embed_url"
                class="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen
              ></iframe>
              <video 
                v-else-if="getFileUrl(vid)"
                :src="getFileUrl(vid)"
                controls
                class="w-full h-full object-contain"
              ></video>
            </div>
            <div class="p-4 bg-white border-t border-gray-100 flex items-center justify-between gap-3">
              <span class="text-sm font-bold text-gray-800 line-clamp-1">{{ vid.titre || 'Vidéo de l\'article' }}</span>
              <a 
                v-if="vid.url_externe || vid.url" 
                :href="vid.url_externe || vid.url" 
                target="_blank" 
                class="text-xs text-primary hover:underline font-semibold shrink-0"
              >
                Ouvrir
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- DOCUMENTS & PIÈCES JOINTS -->
      <div v-if="documents && documents.length > 0" class="p-8 lg:p-12 border-t border-gray-100 bg-gray-50/50">
        <h3 class="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
          <span class="w-6 h-[2px] bg-primary/50"></span>
          Documents & Pièces jointes ({{ documents.length }})
        </h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div 
            v-for="doc in documents" 
            :key="doc.id"
            class="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex items-center justify-between gap-3 hover:border-primary/40 transition-all"
          >
            <div class="flex items-center gap-3 min-w-0">
              <span :class="['px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border shrink-0', getExtBadgeClass(doc.extension)]">
                {{ doc.extension || 'FICHIER' }}
              </span>
              <div class="min-w-0">
                <h4 class="text-xs font-bold text-gray-800 truncate" :title="doc.titre">
                  {{ doc.titre }}
                </h4>
                <p class="text-[10px] text-gray-400 mt-0.5">
                  {{ (doc.extension || '').toUpperCase() }} <span v-if="doc.taille_formatee">• {{ doc.taille_formatee }}</span>
                </p>
              </div>
            </div>
            <a 
              :href="getFileUrl(doc)" 
              target="_blank" 
              download
              class="shrink-0 p-2 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors"
              title="Télécharger / Ouvrir"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      <!-- GALERIE D'IMAGES -->
      <div v-if="autresImages && autresImages.length > 0" class="p-8 lg:p-12 border-t border-gray-100 bg-gray-50/50">
        <h3 class="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
          <span class="w-6 h-[2px] bg-primary/50"></span>
          Galerie d'images ({{ autresImages.length }})
        </h3>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          <div 
            v-for="(img, index) in autresImages" 
            :key="img.id"
            @click="openLightbox(index)"
            class="aspect-square rounded-xl overflow-hidden shadow-sm border border-gray-200 group relative bg-white cursor-pointer"
          >
            <img :src="img.url || getImageUrl(img.path)" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Image de la galerie" />
            <!-- Hover Overlay -->
            <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <div class="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white transform scale-50 group-hover:scale-100 transition-transform duration-300">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- LIGHTBOX -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition-opacity duration-300"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-300"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div 
          v-if="selectedImageIndex !== null" 
          class="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          @click="closeLightbox"
        >
          <!-- Close Button -->
          <button 
            @click.stop="closeLightbox"
            class="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors backdrop-blur-sm z-50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          
          <!-- Prev Button -->
          <button 
            v-if="autresImages.length > 1"
            @click.stop="prevImage"
            class="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors backdrop-blur-sm z-50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <!-- Image -->
          <img 
            :src="autresImages[selectedImageIndex].url || getImageUrl(autresImages[selectedImageIndex].path)" 
            class="max-w-full max-h-full object-contain rounded-lg shadow-2xl transform transition-transform duration-300 scale-100" 
            @click.stop
            alt="Vue agrandie" 
          />

          <!-- Next Button -->
          <button 
            v-if="autresImages.length > 1"
            @click.stop="nextImage"
            class="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors backdrop-blur-sm z-50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import { useBlogStore } from '~~/stores/blog';

definePageMeta({ layout: 'admin' });

const route = useRoute();
const blogStore = useBlogStore();

const blog = ref<any>(null);
const loading = ref(true);
const selectedImageIndex = ref<number | null>(null);

const openLightbox = (index: number) => {
  selectedImageIndex.value = index;
  document.body.style.overflow = 'hidden'; // Prevent scrolling
};

const closeLightbox = () => {
  selectedImageIndex.value = null;
  document.body.style.overflow = '';
};

const nextImage = () => {
  if (selectedImageIndex.value !== null && autresImages.value.length > 0) {
    selectedImageIndex.value = (selectedImageIndex.value + 1) % autresImages.value.length;
  }
};

const prevImage = () => {
  if (selectedImageIndex.value !== null && autresImages.value.length > 0) {
    selectedImageIndex.value = (selectedImageIndex.value - 1 + autresImages.value.length) % autresImages.value.length;
  }
};

// Handle keyboard navigation
onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
  document.body.style.overflow = ''; // Ensure overflow is restored
});

const handleKeydown = (e: KeyboardEvent) => {
  if (selectedImageIndex.value === null) return;
  if (e.key === 'ArrowRight') nextImage();
  if (e.key === 'ArrowLeft') prevImage();
  if (e.key === 'Escape') closeLightbox();
};

const getImageUrl = (path?: string | null) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const base = (import.meta.env.VITE_STORAGE_URL || '').replace(/\/$/, '');
  return base ? `${base}/${path.replace(/^\//, '')}` : '';
};

const formatDate = (dateString: string) => {
  if (!dateString) return '';
  const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(dateString).toLocaleDateString('fr-FR', options);
};

const couverture = computed(() => {
  if (!blog.value || !blog.value.images || blog.value.images.length === 0) return null;
  return blog.value.images.find((img: any) => img.is_couverture) || blog.value.images[0];
});

const couvertureUrl = computed(() => {
  if (blog.value?.couverture_url) return blog.value.couverture_url;
  if (!couverture.value) return '';
  return couverture.value.url || getImageUrl(couverture.value.path);
});

const processedContent = computed(() => {
  if (!blog.value?.contenu) return '';
  return blog.value.contenu
    .replace(/<p><br\s*\/?><\/p>/gi, '')
    .replace(/<p>&nbsp;<\/p>/gi, '')
    .replace(/<p>\s*<\/p>/gi, '');
});

const autresImages = computed(() => {
  if (!blog.value || !blog.value.images || blog.value.images.length <= 1) return [];
  return blog.value.images.filter((img: any) => img.id !== couverture.value?.id);
});

const documents = computed(() => {
  if (!blog.value || !blog.value.fichiers) return [];
  return blog.value.fichiers.filter((f: any) => f.type === 'document');
});

const videos = computed(() => {
  if (!blog.value || !blog.value.fichiers) return [];
  return blog.value.fichiers.filter((f: any) => f.type === 'video');
});

const getExtBadgeClass = (ext?: string) => {
  const e = (ext || '').toLowerCase();
  if (['pdf'].includes(e)) return 'bg-red-50 text-red-600 border-red-200';
  if (['doc', 'docx'].includes(e)) return 'bg-blue-50 text-blue-600 border-blue-200';
  if (['xls', 'xlsx'].includes(e)) return 'bg-emerald-50 text-emerald-600 border-emerald-200';
  if (['ppt', 'pptx'].includes(e)) return 'bg-amber-50 text-amber-600 border-amber-200';
  if (['zip', 'rar'].includes(e)) return 'bg-purple-50 text-purple-600 border-purple-200';
  return 'bg-gray-50 text-gray-600 border-gray-200';
};

const getFileUrl = (f: any) => {
  if (f.url) return f.url;
  if (f.chemin) return getImageUrl(f.chemin);
  if (f.url_externe) return f.url_externe;
  return '#';
};

onMounted(async () => {
  loading.value = true;
  const id = route.params.id as string;
  
  try {
    const res = await blogStore.show(id);
    blog.value = res;
  } catch (err) {
    if (blogStore.blogs.length === 0) {
      await blogStore.fetch();
    }
    blog.value = blogStore.blogs.find(b => b.id == id);
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
/* Reproduction exacte du rendu Quill Snow */
.custom-content {
  font-size: 0.95rem;
  line-height: 1.42;
  font-family: inherit;
}

/* Quill met margin:0 sur tous les blocs — on fait pareil */
.custom-content :deep(p),
.custom-content :deep(h1),
.custom-content :deep(h2),
.custom-content :deep(h3),
.custom-content :deep(h4),
.custom-content :deep(h5),
.custom-content :deep(h6),
.custom-content :deep(ul),
.custom-content :deep(ol),
.custom-content :deep(blockquote) {
  margin: 0;
  padding: 0;
}

.custom-content :deep(h1) { font-size: 2em;    font-weight: 700; }
.custom-content :deep(h2) { font-size: 1.5em;  font-weight: 700; }
.custom-content :deep(h3) { font-size: 1.17em; font-weight: 700; }

.custom-content :deep(ul) { list-style-type: disc;    padding-left: 1.5em; }
.custom-content :deep(ol) { list-style-type: decimal; padding-left: 1.5em; }

.custom-content :deep(strong) { font-weight: 700; }
.custom-content :deep(em)     { font-style: italic; }
.custom-content :deep(u)      { text-decoration: underline; }
.custom-content :deep(s)      { text-decoration: line-through; }

.custom-content :deep(a) {
  color: var(--color-primary);
  text-decoration: underline;
}

.custom-content :deep(img) {
  max-width: 100%;
  display: inline-block;
}

.custom-content :deep(blockquote) {
  border-left: 4px solid #cbd5e1;
  padding-left: 1rem;
  color: #64748b;
  font-style: italic;
}

.custom-content :deep(pre) {
  background: #1e293b;
  color: #e2e8f0;
  padding: 1rem;
  border-radius: 8px;
  font-family: 'Courier New', monospace;
  font-size: 0.85rem;
  overflow-x: auto;
  white-space: pre-wrap;
}

.custom-content :deep(iframe) {
  width: 100%;
  min-height: 340px;
  border-radius: 8px;
  border: none;
  display: block;
  margin: 0.5rem 0;
}

.custom-content :deep(.ql-size-small)  { font-size: 0.75em; }
.custom-content :deep(.ql-size-large)  { font-size: 1.5em; }
.custom-content :deep(.ql-size-huge)   { font-size: 2.5em; }
.custom-content :deep(sub) { font-size: 0.75em; vertical-align: sub; }
.custom-content :deep(sup) { font-size: 0.75em; vertical-align: super; }

.custom-content :deep(table) {
  border-collapse: collapse;
  width: 100%;
  margin: 0.5rem 0;
  table-layout: fixed;
}
.custom-content :deep(td),
.custom-content :deep(th) {
  border: 1px solid #cbd5e1;
  padding: 6px 10px;
  min-width: 60px;
  vertical-align: top;
}
.custom-content :deep(th) {
  background: #f1f5f9;
  font-weight: 600;
}
</style>
