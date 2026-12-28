<template>
  <div class="min-h-screen bg-[#f8fafc] p-6 space-y-6">
    <AdminBreadcrumb :items="[{ label: 'Dashboard', link: '/admin' }, { label: 'Expériences & Parcours' }]" />

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Formulaire ajout / modification -->
      <div class="lg:col-span-5 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div class="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
          <div>
            <h2 class="text-lg font-semibold text-gray-900">
              {{ editingId ? 'Modifier l\'étape' : 'Nouvelle expérience / formation' }}
            </h2>
            <p class="text-xs text-gray-500 mt-0.5">
              Affichée dans la timeline de la page À propos.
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
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                Période <span class="text-red-500">*</span>
              </label>
              <input
                v-model="form.periode"
                type="text"
                required
                placeholder="Ex: 2024 - Aujourd'hui"
                class="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 focus:bg-white focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                Type
              </label>
              <select
                v-model="form.type"
                class="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 focus:bg-white focus:border-primary focus:outline-none"
              >
                <option value="Expérience">Expérience</option>
                <option value="Formation">Formation</option>
                <option value="Freelance">Freelance</option>
                <option value="Stage">Stage</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
              Poste / Intitulé <span class="text-red-500">*</span>
            </label>
            <input
              v-model="form.poste"
              type="text"
              required
              placeholder="Ex: Développeur Full-Stack Web & Mobile"
              class="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 focus:bg-white focus:border-primary focus:outline-none"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                Organisation
              </label>
              <input
                v-model="form.organisation"
                type="text"
                placeholder="Ex: Indépendant, Entreprise..."
                class="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 focus:bg-white focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                Lieu
              </label>
              <input
                v-model="form.lieu"
                type="text"
                placeholder="Ex: Lomé, Togo"
                class="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 focus:bg-white focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
              Description
            </label>
            <textarea
              v-model="form.description"
              rows="3"
              placeholder="Décrivez vos missions, réalisations ou apprentissages clés..."
              class="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 focus:bg-white focus:border-primary focus:outline-none"
            ></textarea>
          </div>

          <div class="grid grid-cols-3 gap-3 items-start">
            <div class="col-span-2">
              <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                Tags / Compétences
              </label>
              <div class="flex gap-2">
                <input
                  v-model="tagInput"
                  type="text"
                  placeholder="Ex: Nuxt, Laravel..."
                  @keydown.enter.prevent="addTag"
                  @keydown.,.prevent="addTag"
                  class="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-xs text-gray-900 focus:bg-white focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  @click="addTag"
                  class="px-3 rounded-xl bg-gray-900 text-white text-xs font-semibold hover:bg-gray-800 shrink-0"
                >
                  +
                </button>
              </div>
              <div v-if="form.tags.length > 0" class="flex flex-wrap gap-1.5 mt-2">
                <span
                  v-for="(tag, idx) in form.tags"
                  :key="tag"
                  class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gray-100 text-xs font-mono text-gray-700"
                >
                  {{ tag }}
                  <button type="button" @click="removeTag(idx)" class="text-gray-400 hover:text-red-500">×</button>
                </span>
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                Ordre
              </label>
              <input
                v-model.number="form.ordre"
                type="number"
                min="0"
                class="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 focus:bg-white focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            :disabled="expStore.loading"
            class="w-full py-2.5 px-4 rounded-xl bg-primary text-white text-sm font-medium hover:brightness-110 transition disabled:opacity-50"
          >
            {{ expStore.loading ? 'Enregistrement...' : (editingId ? 'Mettre à jour' : 'Ajouter au parcours') }}
          </button>
        </form>
      </div>

      <!-- Liste des expériences -->
      <div class="lg:col-span-7 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="p-6 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 class="text-lg font-semibold text-gray-900">Étapes du parcours</h2>
            <p class="text-xs text-gray-500 mt-0.5">Triées par ordre croissant (0 = affiché en premier).</p>
          </div>
          <span class="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
            {{ expStore.experiences.length }} étapes
          </span>
        </div>

        <div class="p-6 space-y-4">
          <div v-if="expStore.loading && expStore.experiences.length === 0" class="py-12 text-center text-sm text-gray-400">
            Chargement...
          </div>

          <div v-else-if="expStore.experiences.length === 0" class="py-12 text-center text-sm text-gray-400">
            Aucune expérience enregistrée pour le moment.
          </div>

          <div
            v-for="exp in expStore.experiences"
            :key="exp.id"
            class="p-4 rounded-xl border border-gray-200 bg-gray-50/40 hover:border-gray-300 transition"
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded bg-gray-200/70 text-[11px] font-mono text-gray-600">#{{ exp.ordre }}</span>
                <span class="text-xs font-mono font-semibold text-primary">{{ exp.periode }}</span>
                <span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-medium border border-emerald-200">
                  {{ exp.type }}
                </span>
              </div>

              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  @click="startEdit(exp)"
                  class="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 text-xs font-medium"
                >
                  Modifier
                </button>
                <button
                  type="button"
                  @click="confirmDelete(exp)"
                  class="px-2.5 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-medium"
                >
                  Supprimer
                </button>
              </div>
            </div>

            <h3 class="mt-2.5 text-base font-semibold text-gray-900">{{ exp.poste }}</h3>
            <p v-if="exp.organisation || exp.lieu" class="text-xs font-mono text-gray-500 mt-0.5">
              {{ [exp.organisation, exp.lieu].filter(Boolean).join(' · ') }}
            </p>
            <p v-if="exp.description" class="mt-2 text-sm text-gray-600 leading-relaxed">
              {{ exp.description }}
            </p>
            <div v-if="exp.tags?.length" class="mt-3 flex flex-wrap gap-1.5">
              <span
                v-for="tag in exp.tags"
                :key="tag"
                class="px-2 py-0.5 rounded bg-white border border-gray-200 text-[11px] font-mono text-gray-600"
              >
                {{ tag }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useExperienceStore, type DashboardExperience } from '~~/stores/experience'
import Swal from 'sweetalert2'

definePageMeta({ layout: 'admin' })

const expStore = useExperienceStore()
const editingId = ref<string | null>(null)
const tagInput = ref('')

const form = ref({
  periode: '',
  type: 'Expérience',
  poste: '',
  organisation: '',
  lieu: 'Lomé, Togo',
  description: '',
  tags: [] as string[],
  ordre: 0
})

const resetForm = () => {
  editingId.value = null
  tagInput.value = ''
  form.value = {
    periode: '',
    type: 'Expérience',
    poste: '',
    organisation: '',
    lieu: 'Lomé, Togo',
    description: '',
    tags: [],
    ordre: expStore.experiences.length
  }
}

const startEdit = (exp: DashboardExperience) => {
  editingId.value = exp.id
  form.value = {
    periode: exp.periode,
    type: exp.type,
    poste: exp.poste,
    organisation: exp.organisation || '',
    lieu: exp.lieu || '',
    description: exp.description || '',
    tags: Array.isArray(exp.tags) ? [...exp.tags] : [],
    ordre: exp.ordre ?? 0
  }
}

const addTag = () => {
  const parts = tagInput.value.split(',').map(t => t.trim()).filter(Boolean)
  for (const part of parts) {
    if (!form.value.tags.includes(part)) {
      form.value.tags.push(part)
    }
  }
  tagInput.value = ''
}

const removeTag = (index: number) => {
  form.value.tags.splice(index, 1)
}

const submitForm = async () => {
  if (!form.value.periode.trim() || !form.value.poste.trim()) return
  if (tagInput.value.trim()) addTag()

  const payload = {
    periode: form.value.periode.trim(),
    type: form.value.type,
    poste: form.value.poste.trim(),
    organisation: form.value.organisation.trim() || null,
    lieu: form.value.lieu.trim() || null,
    description: form.value.description.trim() || null,
    tags: form.value.tags,
    ordre: form.value.ordre
  }

  try {
    if (editingId.value) {
      await expStore.update(editingId.value, payload)
      Swal.fire({ icon: 'success', title: 'Étape mise à jour', timer: 1300, showConfirmButton: false })
    } else {
      await expStore.store(payload)
      Swal.fire({ icon: 'success', title: 'Étape ajoutée', timer: 1300, showConfirmButton: false })
    }
    resetForm()
  } catch (err: any) {
    Swal.fire('Erreur', err?.response?.data?.message || 'Impossible d\'enregistrer.', 'error')
  }
}

const confirmDelete = async (exp: DashboardExperience) => {
  const result = await Swal.fire({
    title: 'Supprimer cette étape ?',
    text: `"${exp.poste}" sera supprimée de votre parcours.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#ef4444',
    cancelButtonText: 'Annuler',
    confirmButtonText: 'Supprimer'
  })

  if (result.isConfirmed) {
    await expStore.destroy(exp.id)
    if (editingId.value === exp.id) resetForm()
    Swal.fire({ icon: 'success', title: 'Supprimée', timer: 1300, showConfirmButton: false })
  }
}

onMounted(async () => {
  await expStore.fetch()
  form.value.ordre = expStore.experiences.length
})
</script>
