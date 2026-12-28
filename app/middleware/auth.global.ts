// middleware/auth.global.ts
import { navigateTo } from "#imports";
import { useAuthStore } from "~~/stores/auth";

export default defineNuxtRouteMiddleware((to) => {
  // Vérifie que le code s'exécute côté client
  if (!import.meta.client) {
    return;
  }

  const auth = useAuthStore();

  // Initialise l'état d'authentification depuis le localStorage
  // Cela évite la perte de session lors d'un rafraîchissement (F5)
  if (!auth.isLogged) {
    auth.init();
  }

  // Permet de désactiver le middleware sur une page via definePageMeta({ auth: false })
  if (to.meta.auth === false) {
    return;
  }

  // Si on est sur une page d'administration, mais pas le login admin
  if (to.path.startsWith('/admin') && to.path !== '/admin/login') {
    // Si l'utilisateur n'est pas connecté
    if (!auth.isLogged) {
      return navigateTo({
        path: '/admin/login',
        query: { redirect: to.fullPath }
      });
    }
  }
});
