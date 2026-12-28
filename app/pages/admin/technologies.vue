<template>
  <div class="min-h-screen bg-[#f8fafc] p-6 space-y-6">
    <AdminBreadcrumb :items="[{ label: 'Dashboard', link: '/admin' }, { label: 'Technologies' }]" />

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Formulaire ajout / édition -->
      <div class="lg:col-span-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div class="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
          <div>
            <h2 class="text-lg font-semibold text-gray-900">
              {{ editingId ? 'Modifier la technologie' : 'Nouvelle technologie' }}
            </h2>
            <p class="text-xs text-gray-500 mt-0.5">
              Ajoutez un logo (SVG/PNG) pour l'afficher sur vos projets.
            </p>
          </div>
          <button
            v-if="editingId"
            type="button"
            @click="resetForm"
            class="text-xs text-gray-500 hover:text-gray-800 underline"
          >
            Annuler
          </button>
        </div>

        <form @submit.prevent="submitForm" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
              Nom <span class="text-red-500">*</span>
            </label>
            <input
              v-model="form.nom"
              type="text"
              required
              placeholder="Ex: Nuxt, Laravel, Flutter..."
              class="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 focus:bg-white focus:border-primary focus:outline-none"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                Catégorie
              </label>
              <select
                v-model="form.categorie"
                class="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 focus:bg-white focus:border-primary focus:outline-none"
              >
                <option value="Front-end">Front-end</option>
                <option value="Mobile">Mobile</option>
                <option value="Backend">Backend</option>
                <option value="Base de données">Base de données</option>
                <option value="Outils">Outils</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                Couleur
              </label>
              <div class="flex items-center gap-2">
                <input
                  v-model="form.couleur"
                  type="color"
                  class="h-10 w-12 rounded-lg border border-gray-200 cursor-pointer p-1 bg-white"
                />
                <input
                  v-model="form.couleur"
                  type="text"
                  placeholder="#00DC82"
                  class="w-full px-2.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono text-gray-700 focus:bg-white focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
              Logo (SVG, PNG ou WebP)
            </label>
            <div class="flex items-center gap-4">
              <div class="h-14 w-14 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden shrink-0">
                <img
                  v-if="form.logoPreview"
                  :src="form.logoPreview"
                  :alt="form.nom || 'Logo'"
                  class="h-9 w-9 object-contain"
                />
                <span
                  v-else
                  class="h-8 w-8 rounded-lg flex items-center justify-center text-xs font-bold text-white"
                  :style="{ backgroundColor: form.couleur || '#15493A' }"
                >
                  {{ (form.nom || 'T').slice(0, 2).toUpperCase() }}
                </span>
              </div>

              <div class="flex-1 space-y-1.5">
                <label class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-medium text-gray-700 cursor-pointer">
                  <span>Choisir un logo</span>
                  <input
                    type="file"
                    accept=".svg,.png,.jpg,.jpeg,.webp,image/*"
                    class="hidden"
                    @change="onLogoChange"
                  />
                </label>
                <button
                  v-if="form.logoPreview"
                  type="button"
                  @click="removeLogo"
                  class="block text-[11px] text-red-500 hover:underline"
                >
                  Retirer le logo
                </button>
              </div>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
              Icône Simple Icons <span class="text-gray-400 normal-case font-normal">(Optionnel si pas de logo)</span>
            </label>
            <input
              v-model="form.icone"
              type="text"
              placeholder="Ex: i-simple-icons-nuxtdotjs"
              class="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono text-gray-800 focus:bg-white focus:border-primary focus:outline-none"
            />
          </div>

          <button
            type="submit"
            :disabled="techStore.loading"
            class="w-full py-2.5 px-4 rounded-xl bg-primary text-white text-sm font-medium hover:brightness-110 transition disabled:opacity-50"
          >
            {{ techStore.loading ? 'Enregistrement...' : (editingId ? 'Mettre à jour' : 'Ajouter la technologie') }}
          </button>
        </form>
      </div>

      <!-- Liste des technologies -->
      <div class="lg:col-span-8 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="p-6 border-b border-gray-100 flex items-center justify-between gap-4">
          <div>
            <h2 class="text-lg font-semibold text-gray-900">Technologies enregistrées</h2>
            <p class="text-xs text-gray-500 mt-0.5">
              Sélectionnables dans vos projets et affichées avec leur logo sur le portfolio.
            </p>
          </div>
          <span class="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
            {{ techStore.technologies.length }} technos
          </span>
        </div>

        <div class="p-6">
          <div v-if="techStore.loading && techStore.technologies.length === 0" class="py-12 text-center text-sm text-gray-400">
            Chargement...
          </div>

          <div v-else-if="techStore.technologies.length === 0" class="py-12 text-center text-sm text-gray-400">
            Aucune technologie enregistrée pour le moment.
          </div>

          <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div
              v-for="tech in techStore.technologies"
              :key="tech.id"
              class="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-gray-200 hover:border-gray-300 bg-gray-50/40 transition"
            >
              <div class="flex items-center gap-3 min-w-0">
                <div class="h-10 w-10 rounded-lg border border-gray-200 bg-white flex items-center justify-center overflow-hidden shrink-0">
                  <img
                    v-if="tech.logo_url"
                    :src="tech.logo_url"
                    :alt="tech.nom"
                    class="h-6 w-6 object-contain"
                  />
                  <span
                    v-else
                    class="h-6 w-6 rounded-md flex items-center justify-center text-[10px] font-bold text-white"
                    :style="{ backgroundColor: tech.couleur || '#15493A' }"
                  >
                    {{ tech.nom.slice(0, 2).toUpperCase() }}
                  </span>
                </div>

                <div class="min-w-0">
                  <p class="text-sm font-semibold text-gray-900 truncate">{{ tech.nom }}</p>
                  <p class="text-[11px] text-gray-500 truncate">
                    {{ tech.categorie || 'Général' }}
                    <span v-if="tech.logo_url" class="text-emerald-600 ml-1">· Logo uploadé</span>
                    <span v-else-if="tech.icone" class="text-gray-400 ml-1">· Icône intégrée</span>
                  </p>
                </div>
              </div>

              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  @click="startEdit(tech)"
                  class="px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 text-xs font-medium"
                >
                  Modifier
                </button>
                <button
                  type="button"
                  @click="confirmDelete(tech)"
                  class="px-2.5 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-medium"
                >
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useTechnologyStore, type DashboardTechnology } from '~~/stores/technology'
import Swal from 'sweetalert2'

definePageMeta({ layout: 'admin' })

const techStore = useTechnologyStore()
const editingId = ref<string | null>(null)

const form = ref({
  nom: '',
  categorie: 'Front-end',
  couleur: '#15493A',
  icone: '',
  logoFile: null as File | null,
  logoPreview: '',
  removeLogoFlag: false
})

const resetForm = () => {
  editingId.value = null
  form.value = {
    nom: '',
    categorie: 'Front-end',
    couleur: '#15493A',
    icone: '',
    logoFile: null,
    logoPreview: '',
    removeLogoFlag: false
  }
}

const startEdit = (tech: DashboardTechnology) => {
  editingId.value = tech.id
  form.value = {
    nom: tech.nom,
    categorie: tech.categorie || 'Front-end',
    couleur: tech.couleur || '#15493A',
    icone: tech.icone || '',
    logoFile: null,
    logoPreview: tech.logo_url || '',
    removeLogoFlag: false
  }
}

const onLogoChange = (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  form.value.logoFile = file
  form.value.logoPreview = URL.createObjectURL(file)
  form.value.removeLogoFlag = false
}

const removeLogo = () => {
  form.value.logoFile = null
  form.value.logoPreview = ''
  form.value.removeLogoFlag = true
}

const submitForm = async () => {
  if (!form.value.nom.trim()) return

  const formData = new FormData()
  formData.append('nom', form.value.nom.trim())
  formData.append('categorie', form.value.categorie)
  formData.append('couleur', form.value.couleur)
  formData.append('icone', form.value.icone.trim())

  if (form.value.logoFile) {
    formData.append('logo', form.value.logoFile)
  } else if (form.value.removeLogoFlag) {
    formData.append('remove_logo', '1')
  }

  try {
    if (editingId.value) {
      await techStore.update(editingId.value, formData)
      Swal.fire({ icon: 'success', title: 'Technologie mise à jour', timer: 1300, showConfirmButton: false })
    } else {
      await techStore.store(formData)
      Swal.fire({ icon: 'success', title: 'Technologie ajoutée', timer: 1300, showConfirmButton: false })
    }
    resetForm()
  } catch (err: any) {
    Swal.fire('Erreur', err?.response?.data?.message || 'Impossible d\'enregistrer la technologie.', 'error')
  }
}

const confirmDelete = async (tech: DashboardTechnology) => {
  const result = await Swal.fire({
    title: 'Supprimer cette technologie ?',
    text: `"${tech.nom}" sera retirée de la liste.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#ef4444',
    cancelButtonText: 'Annuler',
    confirmButtonText: 'Supprimer'
  })

  if (result.isConfirmed) {
    await techStore.destroy(tech.id)
    if (editingId.value === tech.id) resetForm()
    Swal.fire({ icon: 'success', title: 'Technologie supprimée', timer: 1300, showConfirmButton: false })
  }
}

onMounted(() => {
  techStore.fetch()
})
</script>
