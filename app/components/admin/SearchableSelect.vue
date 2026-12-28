<template>
  <div class="relative" ref="containerRef">
    <!-- Champ affiché -->
    <div
      @click="toggle"
      class="form-input flex items-center justify-between cursor-pointer select-none"
      :class="{ 'border-primary ring-2 ring-primary/10': isOpen }"
    >
      <span :class="selected ? 'text-gray-900' : 'text-gray-400'">
        {{ selected ? selected.label : placeholder }}
      </span>
      <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-gray-400 transition-transform" :class="isOpen ? 'rotate-180' : ''" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
    </div>

    <!-- Dropdown -->
    <div v-if="isOpen" class="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
      <!-- Recherche -->
      <div class="p-2 border-b border-gray-100">
        <input
          ref="searchRef"
          v-model="query"
          type="text"
          :placeholder="`Rechercher une ${typeLabel}...`"
          class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-primary"
        />
      </div>

      <!-- Chargement -->
      <div v-if="loading" class="px-4 py-6 text-center text-sm text-gray-400">
        Chargement...
      </div>

      <!-- Résultats -->
      <ul v-else class="max-h-56 overflow-y-auto">
        <li v-if="!filtered.length" class="px-4 py-6 text-center text-sm text-gray-400">
          Aucun résultat
        </li>
        <li
          v-for="item in filtered"
          :key="item.value"
          @click="select(item)"
          class="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors"
          :class="modelValue === item.value ? 'bg-primary/5 text-primary' : 'text-gray-700'"
        >
          <span class="w-2 h-2 rounded-full flex-shrink-0" :class="modelValue === item.value ? 'bg-primary' : 'bg-gray-200'"></span>
          <div class="min-w-0">
            <p class="text-sm font-medium truncate">{{ item.label }}</p>
            <p v-if="item.sub" class="text-xs text-gray-400 truncate">{{ item.sub }}</p>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'

const props = defineProps<{
  modelValue: string | null
  sourceType: 'formation' | 'blog' | 'service'
  placeholder?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', val: string | null): void
}>()

const { $api } = useNuxtApp()

const isOpen = ref(false)
const query = ref('')
const loading = ref(false)
const items = ref<{ value: string; label: string; sub?: string }[]>([])
const containerRef = ref<HTMLElement | null>(null)
const searchRef = ref<HTMLInputElement | null>(null)

const typeLabel = computed(() => ({ formation: 'formation', blog: 'article', service: 'service' }[props.sourceType]))

const selected = computed(() => items.value.find(i => i.value === props.modelValue) ?? null)

const filtered = computed(() => {
  if (!query.value) return items.value
  const q = query.value.toLowerCase()
  return items.value.filter(i => i.label.toLowerCase().includes(q) || i.sub?.toLowerCase().includes(q))
})

const loadItems = async () => {
  loading.value = true
  try {
    const endpoints: Record<string, string> = {
      formation: '/admin/formations',
      blog: '/blogs',
      service: '/services',
    }
    const res: any = await $api(endpoints[props.sourceType])
    const data = Array.isArray(res) ? res : (res.data ?? [])

    items.value = data.map((item: any) => ({
      value: item.id,
      label: item.titre ?? item.title ?? item.nom ?? item.id,
      sub: item.description_courte ?? item.categorie ?? item.excerpt ?? undefined,
    }))
  } finally {
    loading.value = false
  }
}

const toggle = async () => {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    if (!items.value.length) await loadItems()
    await nextTick()
    searchRef.value?.focus()
  }
}

const select = (item: { value: string; label: string }) => {
  emit('update:modelValue', item.value)
  isOpen.value = false
  query.value = ''
}

// Recharger si le type change
watch(() => props.sourceType, () => {
  items.value = []
  emit('update:modelValue', null)
  query.value = ''
})

// Fermer en cliquant ailleurs
const onClickOutside = (e: MouseEvent) => {
  if (containerRef.value && !containerRef.value.contains(e.target as Node)) {
    isOpen.value = false
  }
}
onMounted(() => document.addEventListener('mousedown', onClickOutside))
onUnmounted(() => document.removeEventListener('mousedown', onClickOutside))
</script>

<style scoped>
.form-input {
  width: 100%; padding: 0.75rem 1rem; border: 1px solid #e2e8f0;
  border-radius: 10px; font-size: 0.9rem; background: #f8fafc;
  outline: none; transition: border-color 0.2s, box-shadow 0.2s;
}
</style>
