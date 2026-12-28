<template>
  <div class="min-h-screen flex items-center justify-center bg-[#f8fafc]">
    <div class="animate-pulse flex flex-col items-center gap-4">
      <div class="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
      <p class="text-xs font-bold text-gray-500 uppercase tracking-widest">Redirection en cours...</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { navigateTo } from '#imports';

// Redirection automatique vers l'espace administrateur
definePageMeta({
  layout: false,
  auth: false,
  middleware: [
    function () {
      return navigateTo('/admin');
    }
  ]
});
</script>
