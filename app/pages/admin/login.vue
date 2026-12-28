<script setup lang="ts">
import { useAuthStore } from '~~/stores/auth'
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import Swal from 'sweetalert2'

definePageMeta({
  layout: false,
  auth: false
})

const auth = useAuthStore()
const route = useRoute()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')
const year = new Date().getFullYear()

const modules = [
  { title: 'Projets', desc: 'Études de cas, visuels et liens en ligne' },
  { title: 'Blog', desc: 'Rédaction et publication d\'articles' },
  { title: 'Messages', desc: 'Demandes de contact et suivi client' }
]

onMounted(() => {
  auth.init()
  if (auth.isLogged) {
    navigateTo('/admin')
  }
})

const handleLogin = async () => {
  errorMessage.value = ''

  if (!email.value.trim() || !password.value) {
    errorMessage.value = 'Veuillez renseigner votre adresse email et votre mot de passe.'
    return
  }

  isLoading.value = true
  try {
    await auth.login(email.value.trim(), password.value)

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Connexion réussie',
      text: 'Bienvenue dans votre espace administrateur.',
      showConfirmButton: false,
      timer: 2600,
      timerProgressBar: true
    })

    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/admin'
    navigateTo(redirect)
  } catch (e: unknown) {
    const err = e as { message?: string }
    const msg = err?.message || 'Identifiants incorrects ou accès non autorisé.'
    errorMessage.value = msg

    Swal.fire({
      title: 'Accès refusé',
      text: msg,
      icon: 'error',
      confirmButtonColor: '#C85228'
    })
  } finally {
    isLoading.value = false
  }
}

useHead({
  title: 'Connexion - Portfolio AFANTSAO'
})
</script>

<template>
  <div class="login-split">
    <!-- Moitié gauche : plein écran vert forêt -->
    <aside class="login-left">
      <div
        class="login-stripes"
        aria-hidden="true"
      />

      <header class="relative flex items-center justify-between">
        <span class="text-lg font-semibold tracking-tight text-[#FFFDF9]">
          Ebénezer Afantsao<span class="text-[#E8764B]">.</span>
        </span>
        <span class="text-xs text-[#F6F2EA]/60">
          Lomé, Togo
        </span>
      </header>

      <div class="relative my-auto max-w-lg py-12">
        <h2 class="text-4xl leading-tight font-semibold tracking-tight text-[#FFFDF9] lg:text-5xl">
          Votre espace de gestion.
        </h2>
        <p class="mt-5 text-base leading-relaxed text-[#F6F2EA]/75">
          Un tableau de bord centralisé pour mettre à jour votre portfolio, vos réalisations et vos articles à tout moment.
        </p>

        <ul class="mt-10 divide-y divide-white/15 border-y border-white/15">
          <li
            v-for="item in modules"
            :key="item.title"
            class="flex items-baseline justify-between gap-4 py-4"
          >
            <span class="text-sm font-medium text-[#FFFDF9]">{{ item.title }}</span>
            <span class="text-right text-xs text-[#F6F2EA]/65">{{ item.desc }}</span>
          </li>
        </ul>
      </div>

      <footer class="relative flex items-center justify-between text-xs text-[#F6F2EA]/55">
        <span>AFANTSAO Komi Ebénezer Aménouvévé</span>
        <span>© {{ year }}</span>
      </footer>
    </aside>

    <!-- Moitié droite : plein écran formulaire -->
    <main class="login-right">
      <div
        class="login-right-pattern"
        aria-hidden="true"
      />
      <div class="login-form-wrap relative">
        <div class="mb-8 md:hidden">
          <span class="text-lg font-semibold tracking-tight text-[#1B2421]">
            Ebénezer Afantsao<span class="text-[#C85228]">.</span>
          </span>
        </div>

        <div class="login-reveal">
          <h1 class="text-3xl font-semibold tracking-tight text-[#1B2421] sm:text-4xl">
            Connexion
          </h1>
          <p class="mt-2.5 text-sm text-[#575148]">
            Connectez-vous pour accéder au tableau de bord.
          </p>
        </div>

        <form
          class="mt-9 space-y-5"
          novalidate
          @submit.prevent="handleLogin"
        >
          <div
            v-if="errorMessage"
            role="alert"
            class="login-alert"
          >
            {{ errorMessage }}
          </div>

          <div
            class="login-reveal"
            style="--d: 0.06s"
          >
            <label
              for="admin-email"
              class="login-label"
            >Adresse email</label>
            <input
              id="admin-email"
              v-model="email"
              type="email"
              autocomplete="email"
              placeholder="admin@afantsao.dev"
              class="login-input mt-2"
              required
            >
          </div>

          <div
            class="login-reveal"
            style="--d: 0.12s"
          >
            <div class="flex items-center justify-between">
              <label
                for="admin-password"
                class="login-label"
              >Mot de passe</label>
              <NuxtLink
                to="/admin/forgot-password"
                class="login-forgot"
              >
                Mot de passe oublié ?
              </NuxtLink>
            </div>

            <div class="relative mt-2">
              <input
                id="admin-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                placeholder="••••••••"
                class="login-input pr-12"
                required
              >
              <button
                type="button"
                class="login-eye"
                :aria-label="showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
                @click="showPassword = !showPassword"
              >
                <svg
                  v-if="!showPassword"
                  class="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
                <svg
                  v-else
                  class="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.477 0-8.268-2.943-9.542-7a9.96 9.96 0 012.219-3.423m1.43-1.1A9.963 9.963 0 0112 5c4.478 0 8.268 2.943 9.542 7a10.05 10.05 0 01-1.481 2.563M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M3 3l18 18"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>

          <div
            class="login-reveal pt-2"
            style="--d: 0.18s"
          >
            <button
              type="submit"
              :disabled="isLoading"
              class="login-submit group"
            >
              <svg
                v-if="isLoading"
                class="h-4 w-4 animate-spin"
                viewBox="0 0 24 24"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                  fill="none"
                />
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              <span>{{ isLoading ? 'Connexion en cours...' : 'Se connecter' }}</span>
              <svg
                v-if="!isLoading"
                class="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                />
              </svg>
            </button>
          </div>
        </form>

        <div class="mt-10 border-t border-[#E3DACB] pt-5">
          <NuxtLink
            to="/"
            class="login-back"
          >
            Retour à l'accueil
          </NuxtLink>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.login-split {
  display: grid;
  min-height: 100svh;
  width: 100%;
  background-color: #f6f2ea;
  color: #1b2421;

  @media (min-width: 768px) {
    grid-template-columns: 1fr 1fr;
  }
}

/* Moitié gauche plein écran */
.login-left {
  position: relative;
  display: none;
  flex-direction: column;
  justify-content: space-between;
  padding: 2.5rem 3rem;
  overflow: hidden;
  background-color: #15493a;
  color: #f6f2ea;

  @media (min-width: 768px) {
    display: flex;
  }

  @media (min-width: 1280px) {
    padding: 3.5rem 4.5rem;
  }
}

.login-stripes {
  position: absolute;
  inset: -40px;
  pointer-events: none;
  background-image: repeating-linear-gradient(
    -45deg,
    rgb(255 255 255 / 0.05) 0 1px,
    transparent 1px 20px
  );

  @media (prefers-reduced-motion: no-preference) {
    animation: stripes 22s linear infinite;
  }
}

/* Moitié droite plein écran */
.login-right {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2.5rem 1.5rem;
  overflow: hidden;
  background-color: #f6f2ea;
  isolation: isolate;

  @media (min-width: 640px) {
    padding: 3rem 3.5rem;
  }
}

.login-right-pattern {
  position: absolute;
  inset: -28px;
  z-index: -1;
  pointer-events: none;
  background-image: radial-gradient(rgb(21 73 58 / 0.2) 1.25px, transparent 1.25px);
  background-size: 28px 28px;
  mask-image: radial-gradient(ellipse 85% 80% at 50% 50%, #000 35%, transparent 92%);

  @media (prefers-reduced-motion: no-preference) {
    animation: drift 26s linear infinite;
  }
}

.login-form-wrap {
  width: 100%;
  max-width: 26rem;
}

.login-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #3f3a33;
}

.login-forgot {
  font-size: 0.8125rem;
  font-weight: 500;
  color: #c85228;
  transition: opacity 0.2s ease;
}

.login-forgot:hover {
  opacity: 0.8;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.login-input {
  width: 100%;
  padding: 0.85rem 1rem;
  border: 1px solid #d5cab8;
  border-radius: 0.65rem;
  background-color: #f6f2ea;
  font-size: 0.9375rem;
  font-weight: 400;
  color: #1b2421;
  outline: none;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.login-input::placeholder {
  color: #9c9487;
}

.login-input:focus {
  border-color: #c85228;
  background-color: #fffdf9;
}

.login-input:-webkit-autofill,
.login-input:-webkit-autofill:hover,
.login-input:-webkit-autofill:focus {
  -webkit-text-fill-color: #1b2421;
  -webkit-box-shadow: 0 0 0 1000px #fffdf9 inset;
  transition: background-color 5000s ease-in-out 0s;
}

.login-eye {
  position: absolute;
  top: 50%;
  right: 0.85rem;
  display: grid;
  place-items: center;
  translate: 0 -50%;
  color: #787166;
  cursor: pointer;
  transition: color 0.2s ease;
}

.login-eye:hover {
  color: #c85228;
}

.login-alert {
  padding: 0.75rem 1rem;
  border: 1px solid rgb(200 82 40 / 0.35);
  border-radius: 0.65rem;
  background-color: rgb(200 82 40 / 0.08);
  font-size: 0.8125rem;
  font-weight: 500;
  color: #9f3d1a;
}

.login-submit {
  display: inline-flex;
  width: 100%;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  padding: 0.95rem 1.5rem;
  border-radius: 0.65rem;
  background-color: #c85228;
  font-size: 0.9375rem;
  font-weight: 500;
  color: #ffffff;
  cursor: pointer;
  transition: background-color 0.25s ease, transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s ease;
}

.login-submit:hover:not(:disabled) {
  background-color: #ad431e;

  @media (prefers-reduced-motion: no-preference) {
    transform: translateY(-2px);
  }
}

.login-submit:disabled {
  opacity: 0.65;
  cursor: wait;
}

.login-back {
  font-size: 0.8125rem;
  font-weight: 500;
  color: #787166;
  transition: color 0.2s ease;
}

.login-back:hover {
  color: #c85228;
}

.login-reveal {
  @media (prefers-reduced-motion: no-preference) {
    animation: fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
    animation-delay: var(--d, 0s);
  }
}

@keyframes fade-up {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
}

@keyframes stripes {
  from {
    transform: translate3d(0, 0, 0);
  }

  to {
    transform: translate3d(28.28px, 0, 0);
  }
}

@keyframes drift {
  from {
    transform: translate3d(0, 0, 0);
  }

  to {
    transform: translate3d(28px, 28px, 0);
  }
}
</style>
