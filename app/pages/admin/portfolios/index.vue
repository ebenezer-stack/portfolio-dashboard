<template>
  <div class="services-page min-h-screen bg-[#f8fafc] p-6 space-y-6">
    <AdminBreadcrumb :items="[{ label: 'Dashboard', link: '/admin' }, { label: 'Projets' }]" />

    <AdminLoader v-if="portfolioStore.loading && portfolios.length === 0" :visible="true" inline />

    <div v-if="!portfolioStore.loading || portfolios.length > 0" class="content-wrapper">
      <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="p-6 border-b border-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-xl text-black">Gestion des Projets</h2>
            <p class="text-xs text-gray-400 mt-1 uppercase tracking-wider">
              Consultez, ajoutez ou modifiez vos réalisations du portfolio
            </p>
          </div>
          <div class="flex items-center gap-3">
            <div class="stats-pill bg-primary/10 text-primary px-4 py-2 rounded-xl border border-primary/20 flex items-center gap-2">
              <span class="h-2 w-2 rounded-full bg-primary"></span>
              <span class="text-xs">{{ portfolios.length }} Projets enregistrés</span>
            </div>
            <NuxtLink to="/admin/portfolios/ajouter" class="btn-add">
              Ajouter
            </NuxtLink>
          </div>
        </div>

        <div class="relative z-10 p-6">
          <vue3-datatable
            :rows="portfolios"
            :columns="columns"
            :sortable="true"
            skin="bh-table-hover bh-table-compact"
            :pageSize="10"
          >
            <template #image_principale="data">
              <div
                class="h-12 w-16 min-w-[64px] rounded-lg bg-gray-100 bg-cover bg-center flex items-center justify-center overflow-hidden border border-gray-200"
                :style="data.value.image_principale_url ? { backgroundImage: `url(${data.value.image_principale_url})` } : {}"
              >
                <span v-if="!data.value.image_principale_url" class="text-[10px] text-gray-400">Aucune</span>
              </div>
            </template>

            <template #titre="data">
              <div class="flex flex-col gap-1">
                <div class="flex items-center gap-2">
                  <span class="font-medium text-gray-900">{{ data.value.titre }}</span>
                  <span
                    v-if="data.value.mis_en_avant"
                    class="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200"
                  >
                    Accueil
                  </span>
                </div>
                <div v-if="data.value.technologies?.length" class="flex flex-wrap gap-1">
                  <span
                    v-for="tech in data.value.technologies.slice(0, 3)"
                    :key="tech"
                    class="px-1.5 py-0.5 text-[10px] font-mono rounded bg-gray-100 text-gray-600"
                  >
                    {{ tech }}
                  </span>
                </div>
              </div>
            </template>

            <template #actions="data">
              <div class="flex items-center justify-center gap-2">
                <NuxtLink :to="'/admin/portfolios/voir/' + data.value.id" class="action-btn view" title="Voir">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </NuxtLink>
                <NuxtLink :to="'/admin/portfolios/' + data.value.id" class="action-btn edit" title="Modifier">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </NuxtLink>
                <button @click="confirmDelete(data.value)" class="action-btn delete" title="Supprimer">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </template>
          </vue3-datatable>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { usePortfolioStore, type DashboardPortfolio } from '~~/stores/portfolio'
import Vue3Datatable from '@bhplugin/vue3-datatable'
import '@bhplugin/vue3-datatable/dist/style.css'
import Swal from 'sweetalert2'

definePageMeta({ layout: 'admin' })

const portfolioStore = usePortfolioStore()

const columns = ref([
  { field: 'image_principale', title: 'Image', sort: false, width: '100px' },
  { field: 'titre', title: 'Projet & Stack', sort: true },
  { field: 'categorie', title: 'Catégorie', sort: true },
  { field: 'statut', title: 'Statut', sort: true },
  { field: 'actions', title: 'Actions', sort: false, width: '150px' }
])

const portfolios = computed(() => portfolioStore.portfolios || [])

const confirmDelete = async (project: DashboardPortfolio) => {
  const result = await Swal.fire({
    title: 'Supprimer ce projet ?',
    text: `Le projet "${project.titre}" sera définitivement supprimé.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#ef4444',
    cancelButtonText: 'Annuler',
    confirmButtonText: 'Supprimer'
  })

  if (result.isConfirmed) {
    await portfolioStore.destroy(project.id)
    Swal.fire({ icon: 'success', title: 'Projet supprimé', timer: 1400, showConfirmButton: false })
  }
}

onMounted(() => {
  portfolioStore.fetch()
})
</script>

<style scoped>
.btn-add {
  background: var(--color-primary);
  color: white;
  padding: 8px 16px;
  border-radius: 8px;
  text-decoration: none;
}
.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  text-decoration: none;
}
.action-btn.view { background: #e0f2fe; color: #0284c7; }
.action-btn.edit { background: #fef08a; color: #ca8a04; }
.action-btn.delete { background: #fee2e2; color: #ef4444; }
</style>
