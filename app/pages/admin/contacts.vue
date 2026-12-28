<template>
  <div class="contacts-page min-h-screen bg-[#f8fafc] p-6 space-y-6">
    <AdminBreadcrumb :items="[{ label: 'Dashboard', link: '/admin' }, { label: 'Coordonnées' }]" />

    <!-- En-tête -->
    <div class="bg-white rounded-2xl border border-gray-100 shadow-xs px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold text-gray-900">Coordonnées & Contact</h1>
        <p class="text-sm text-gray-500 mt-1">
          Modifiez les informations affichées sur l'accueil, le pied de page et la page Contact du portfolio.
        </p>
      </div>
      <div class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-semibold shrink-0 self-start sm:self-auto">
        <span class="h-2 w-2 rounded-full bg-emerald-500"></span>
        <span>Synchronisé avec le site public</span>
      </div>
    </div>

    <!-- Squelette chargement initial -->
    <div v-if="initialLoading" class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div class="lg:col-span-7 bg-white rounded-2xl border border-gray-100 h-96 animate-pulse"></div>
      <div class="lg:col-span-5 bg-white rounded-2xl border border-gray-100 h-80 animate-pulse"></div>
    </div>

    <!-- Grille principale -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Formulaire -->
      <form
        @submit.prevent="updateContacts"
        class="lg:col-span-7 bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden"
      >
        <div class="p-6 sm:p-7 space-y-7">
          <!-- Bloc 1 : Coordonnées publiques -->
          <div>
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-xs font-bold uppercase tracking-widest text-gray-400">
                Coordonnées principales
              </h2>
              <span class="text-[11px] font-medium text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
                Visible sur le portfolio
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="field-group">
                <label for="contact-email">Email principal</label>
                <div class="input-with-icon">
                  <svg class="field-icon text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  <input
                    id="contact-email"
                    v-model="form.email"
                    type="email"
                    placeholder="contact@exemple.com"
                  />
                </div>
                <p class="field-hint">Affiché dans le hero, le footer et la page Contact.</p>
              </div>

              <div class="field-group">
                <label for="contact-phone1">Téléphone principal</label>
                <div class="input-with-icon">
                  <svg class="field-icon text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  <input
                    id="contact-phone1"
                    v-model="form.telephone1"
                    type="text"
                    placeholder="+228 90 00 00 00"
                  />
                </div>
                <p class="field-hint">Numéro joignable pour vos clients.</p>
              </div>
            </div>

            <div class="field-group mt-4">
              <label for="contact-address">Localisation / Adresse</label>
              <div class="input-with-icon input-with-icon--textarea">
                <svg class="field-icon text-rose-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <textarea
                  id="contact-address"
                  v-model="form.adresse"
                  rows="2"
                  placeholder="Ex: Lomé, Togo"
                ></textarea>
              </div>
              <p class="field-hint">Affichée sous la rubrique Localisation sur le site public.</p>
            </div>
          </div>

          <!-- Bloc 2 : Coordonnées secondaires -->
          <div class="pt-6 border-t border-gray-100">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-xs font-bold uppercase tracking-widest text-gray-400">
                Coordonnées secondaires
              </h2>
              <span class="text-[11px] font-medium text-gray-400">Optionnel</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="field-group">
                <label for="contact-email2">Email secondaire</label>
                <div class="input-with-icon">
                  <svg class="field-icon text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  <input
                    id="contact-email2"
                    v-model="form.email2"
                    type="email"
                    placeholder="autre@exemple.com"
                  />
                </div>
              </div>

              <div class="field-group">
                <label for="contact-phone2">Téléphone secondaire</label>
                <div class="input-with-icon">
                  <svg class="field-icon text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  <input
                    id="contact-phone2"
                    v-model="form.telephone2"
                    type="text"
                    placeholder="+228 91 00 00 00"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Barre d'action -->
        <div class="px-6 sm:px-7 py-4 bg-gray-50/70 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            class="btn-reset"
            :disabled="!hasChanges || contactStore.loading"
            @click="resetForm"
          >
            Réinitialiser
          </button>

          <button
            type="submit"
            class="btn-save"
            :disabled="contactStore.loading"
          >
            <svg v-if="!contactStore.loading" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" />
              <polyline points="7 3 7 8 15 8" />
            </svg>
            <span v-else class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            <span>{{ contactStore.loading ? 'Enregistrement...' : 'Enregistrer les modifications' }}</span>
          </button>
        </div>
      </form>

      <!-- Aperçu en direct -->
      <aside class="lg:col-span-5 space-y-5">
        <div class="preview-card">
          <div class="flex items-center justify-between pb-4 border-b border-white/10">
            <span class="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60">
              Aperçu en direct
            </span>
            <span class="text-[11px] font-mono text-emerald-300 bg-emerald-400/10 border border-emerald-400/20 px-2.5 py-0.5 rounded-full">
              Portfolio
            </span>
          </div>

          <div class="mt-5 space-y-4">
            <div class="preview-item">
              <span class="preview-label">Email direct</span>
              <a
                v-if="form.email?.trim()"
                :href="`mailto:${form.email.trim()}`"
                class="preview-value preview-value--link"
              >
                {{ form.email.trim() }}
              </a>
              <span v-else class="preview-empty">Non renseigné</span>
            </div>

            <div class="preview-item">
              <span class="preview-label">Téléphone</span>
              <a
                v-if="form.telephone1?.trim()"
                :href="`tel:${form.telephone1.trim()}`"
                class="preview-value preview-value--link"
              >
                {{ form.telephone1.trim() }}
              </a>
              <span v-else class="preview-empty">Non renseigné</span>
            </div>

            <div class="preview-item">
              <span class="preview-label">Localisation</span>
              <p v-if="form.adresse?.trim()" class="preview-value whitespace-pre-line">
                {{ form.adresse.trim() }}
              </p>
              <span v-else class="preview-empty">Non renseignée</span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-gray-100 p-5 shadow-xs flex items-start gap-3.5">
          <div class="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          </div>
          <div class="text-xs text-gray-500 leading-relaxed">
            <p class="font-semibold text-gray-800 mb-0.5">Mise à jour instantanée</p>
            Dès que vous enregistrez, ces coordonnées remplacent automatiquement celles affichées sur votre portfolio public.
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useContactStore } from '~~/stores/contact'
import Swal from 'sweetalert2'

definePageMeta({ layout: 'admin' })

const contactStore = useContactStore()
const initialLoading = ref(true)

const form = ref({
  telephone1: '',
  telephone2: '',
  email: '',
  email2: '',
  adresse: ''
})

const snapshot = ref({ ...form.value })

const hasChanges = computed(() =>
  form.value.telephone1 !== snapshot.value.telephone1
  || form.value.telephone2 !== snapshot.value.telephone2
  || form.value.email !== snapshot.value.email
  || form.value.email2 !== snapshot.value.email2
  || form.value.adresse !== snapshot.value.adresse
)

const resetForm = () => {
  form.value = { ...snapshot.value }
}

onMounted(async () => {
  try {
    const data = await contactStore.fetch()
    if (data) {
      form.value = {
        telephone1: data.telephone1 || '',
        telephone2: data.telephone2 || '',
        email: data.email || '',
        email2: data.email2 || '',
        adresse: data.adresse || ''
      }
      snapshot.value = { ...form.value }
    }
  } catch (error) {
    console.error('Erreur lors du chargement des contacts:', error)
  } finally {
    initialLoading.value = false
  }
})

const updateContacts = async () => {
  try {
    await contactStore.update({
      telephone1: form.value.telephone1.trim() || null,
      telephone2: form.value.telephone2.trim() || null,
      email: form.value.email.trim() || null,
      email2: form.value.email2.trim() || null,
      adresse: form.value.adresse.trim() || null
    })
    snapshot.value = { ...form.value }

    Swal.fire({
      title: 'Coordonnées enregistrées',
      text: 'Vos informations de contact ont été mises à jour sur le portfolio.',
      icon: 'success',
      confirmButtonColor: 'var(--color-primary)',
      timer: 1800,
      showConfirmButton: false,
      customClass: {
        popup: 'swal2-custom-popup',
        title: 'swal2-custom-title'
      }
    })
  } catch (error: any) {
    Swal.fire({
      title: 'Erreur',
      text: error?.response?.data?.message || error?.message || 'Impossible de mettre à jour les coordonnées.',
      icon: 'error',
      confirmButtonColor: 'var(--color-primary)'
    })
  }
}
</script>

<style scoped>
.field-group {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.field-group label {
  font-size: 0.72rem;
  font-weight: 600;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.input-with-icon {
  position: relative;
  display: flex;
  align-items: center;
}

.input-with-icon--textarea {
  align-items: flex-start;
}

.input-with-icon--textarea .field-icon {
  top: 0.9rem;
  transform: none;
}

.field-icon {
  position: absolute;
  left: 0.95rem;
  top: 50%;
  transform: translateY(-50%);
  width: 17px;
  height: 17px;
  pointer-events: none;
}

.field-group input,
.field-group textarea {
  width: 100%;
  padding: 0.78rem 1rem 0.78rem 2.65rem;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  font-size: 0.9rem;
  color: #0f172a;
  background: #f8fafc;
  outline: none;
  transition: border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
  font-family: inherit;
}

.field-group textarea {
  resize: vertical;
  line-height: 1.5;
}

.field-group input:focus,
.field-group textarea:focus {
  background: #ffffff;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 4px rgba(var(--color-primary-rgb), 0.1);
}

.field-hint {
  font-size: 0.72rem;
  color: #94a3b8;
}

.btn-reset {
  padding: 0.65rem 1.15rem;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #64748b;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-reset:hover:not(:disabled) {
  border-color: #cbd5e1;
  color: #0f172a;
}

.btn-reset:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.btn-save {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: var(--color-primary);
  color: #ffffff;
  border: none;
  padding: 0.72rem 1.45rem;
  border-radius: 10px;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-save:hover:not(:disabled) {
  filter: brightness(1.08);
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(var(--color-primary-rgb), 0.22);
}

.btn-save:disabled {
  opacity: 0.6;
  cursor: wait;
}

.preview-card {
  background: linear-gradient(155deg, #102620 0%, #15493a 100%);
  color: #f6f2ea;
  border-radius: 20px;
  padding: 1.5rem;
  box-shadow: 0 12px 30px rgba(16, 38, 32, 0.14);
}

.preview-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.85rem 1rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.preview-label {
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: rgba(246, 242, 234, 0.58);
}

.preview-value {
  font-size: 0.92rem;
  font-weight: 600;
  color: #fffdf9;
  overflow-wrap: anywhere;
}

.preview-value--link:hover {
  color: #f39a76;
  text-decoration: underline;
}

.preview-empty {
  font-size: 0.85rem;
  font-style: italic;
  color: rgba(246, 242, 234, 0.42);
}
</style>
