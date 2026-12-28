<template>
  <div class="rounded-2xl border border-gray-200 bg-gray-50/70 p-5 sm:p-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
      <div>
        <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider">
          Fonctionnalités implémentées
        </h3>
        <p class="text-xs text-gray-500 mt-1">
          Présentez chaque fonctionnalité clé avec son explication et une capture d'écran (optionnelle).
        </p>
      </div>

      <button
        type="button"
        @click="addFeature"
        class="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold transition shrink-0 cursor-pointer"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        <span>Ajouter une fonctionnalité</span>
      </button>
    </div>

    <div
      v-if="modelValue.length === 0"
      class="rounded-xl border-2 border-dashed border-gray-200 bg-white/70 p-6 text-center text-xs text-gray-400"
    >
      Aucune fonctionnalité ajoutée. Cliquez sur « Ajouter une fonctionnalité » pour illustrer les écrans clés du projet.
    </div>

    <div v-else class="space-y-4">
      <div
        v-for="(item, idx) in modelValue"
        :key="item._key"
        class="rounded-xl border border-gray-200 bg-white p-4 sm:p-5 shadow-xs"
      >
        <div class="flex items-center justify-between gap-3 border-b border-gray-100 pb-3 mb-4">
          <div class="flex items-center gap-2.5">
            <span class="inline-flex h-6 w-6 items-center justify-center rounded-md bg-primary/10 text-primary font-mono text-xs font-bold">
              {{ idx + 1 < 10 ? `0${idx + 1}` : idx + 1 }}
            </span>
            <span class="text-xs font-semibold text-gray-700 uppercase tracking-wider">
              Fonctionnalité
            </span>
          </div>

          <div class="flex items-center gap-1.5">
            <button
              type="button"
              :disabled="idx === 0"
              @click="moveFeature(idx, -1)"
              title="Monter"
              class="h-7 w-7 inline-flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-30 cursor-pointer"
            >
              ↑
            </button>
            <button
              type="button"
              :disabled="idx === modelValue.length - 1"
              @click="moveFeature(idx, 1)"
              title="Descendre"
              class="h-7 w-7 inline-flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-30 cursor-pointer"
            >
              ↓
            </button>
            <button
              type="button"
              @click="removeFeature(idx)"
              title="Supprimer"
              class="h-7 px-2.5 inline-flex items-center justify-center rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-medium cursor-pointer"
            >
              Retirer
            </button>
          </div>
        </div>

        <div class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div class="md:col-span-7">
              <label class="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                Titre de la fonctionnalité
              </label>
              <input
                v-model="item.titre"
                type="text"
                placeholder="Ex: Tableau de bord temps réel et alertes de stock"
                class="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 focus:bg-white focus:border-primary focus:outline-none"
              />
            </div>

            <div class="md:col-span-5">
              <label class="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                Capture d'écran (Optionnel)
              </label>

              <div class="relative h-28 w-full rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 overflow-hidden flex items-center justify-center hover:border-primary transition">
                <template v-if="item.imagePreview">
                  <img :src="item.imagePreview" :alt="item.titre || 'Capture'" class="h-full w-full object-cover" />
                  <button
                    type="button"
                    @click.stop="removeImage(idx)"
                    title="Retirer la capture"
                    class="absolute top-2 right-2 z-10 h-7 w-7 rounded-full bg-black/65 hover:bg-red-500 text-white flex items-center justify-center text-xs cursor-pointer"
                  >
                    ×
                  </button>
                </template>
                <div v-else class="text-center px-3 pointer-events-none">
                  <p class="text-xs font-medium text-gray-600">Ajouter une capture</p>
                  <p class="text-[10px] text-gray-400 mt-0.5">PNG, JPG ou WebP (max 5 Mo)</p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  class="absolute inset-0 opacity-0 cursor-pointer"
                  @change="onImageChange(idx, $event)"
                />
              </div>
            </div>
          </div>

          <div>
            <label class="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
              Explication
            </label>
            <AdminRichEditor
              v-model="item.description"
              min-height="120px"
              placeholder="Décrivez comment fonctionne cette fonctionnalité et sa valeur ajoutée..."
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
export interface EditableFeatureItem {
  _key: string
  id?: string
  titre: string
  description: string
  imageFile: File | null
  imagePreview: string
  removeImage: boolean
}

const props = defineProps<{
  modelValue: EditableFeatureItem[]
}>()

const emit = defineEmits<{
  'update:modelValue': [items: EditableFeatureItem[]]
}>()

const addFeature = () => {
  const next = [
    ...props.modelValue,
    {
      _key: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      titre: '',
      description: '',
      imageFile: null,
      imagePreview: '',
      removeImage: false
    }
  ]
  emit('update:modelValue', next)
}

const removeFeature = (index: number) => {
  const next = props.modelValue.filter((_, i) => i !== index)
  emit('update:modelValue', next)
}

const moveFeature = (index: number, delta: -1 | 1) => {
  const target = index + delta
  if (target < 0 || target >= props.modelValue.length) return
  const next = [...props.modelValue]
  const current = next[index]!
  next[index] = next[target]!
  next[target] = current
  emit('update:modelValue', next)
}

const onImageChange = (index: number, e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const item = props.modelValue[index]
  if (!item) return
  item.imageFile = file
  item.imagePreview = URL.createObjectURL(file)
  item.removeImage = false
}

const removeImage = (index: number) => {
  const item = props.modelValue[index]
  if (!item) return
  item.imageFile = null
  item.imagePreview = ''
  item.removeImage = true
}
</script>
