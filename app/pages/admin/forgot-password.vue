<script setup lang="ts">
import { useAuthStore } from '~~/stores/auth'
import { ref } from 'vue'
import Swal from 'sweetalert2'

definePageMeta({
  layout: false,
  auth: false
})

const auth = useAuthStore()
const email = ref('')
const isLoading = ref(false)
const errorMessage = ref('')
const sent = ref(false)
const year = new Date().getFullYear()

const steps = [
  { num: '01', text: 'Indiquez votre adresse email administrateur' },
  { num: '02', text: 'Ouvrez le lien sécurisé reçu dans votre boîte mail' },
  { num: '03', text: 'Choisissez un nouveau mot de passe' }
]

const handleForgot = async () => {
  errorMessage.value = ''

  if (!email.value.trim()) {
    errorMessage.value = 'Veuillez saisir votre adresse email.'
    return
  }

  isLoading.value = true
  try {
    await auth.forgotPassword(email.value.trim())
    sent.value = true

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Email envoyé',
      text: 'Consultez votre boîte mail pour réinitialiser votre mot de passe.',
      showConfirmButton: false,
      timer: 3200,
      timerProgressBar: true
    })
  } catch (e: unknown) {
    const err = e as { message?: string }
    const msg = err?.message || 'Une erreur est survenue lors de l\'envoi.'
    errorMessage.value = msg

    Swal.fire({
      title: 'Erreur',
      text: msg,
      icon: 'error',
      confirmButtonColor: '#C85228'
    })
  } finally {
    isLoading.value = false
  }
}

useHead({
  title: 'Mot de passe oublié - Portfolio AFANTSAO'
})
</script>

<template>
  <div class="auth-split">
    <!-- Moitié gauche : plein écran vert forêt -->
    <aside class="auth-left">
      <div
        class="auth-stripes"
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
          Récupérez votre accès.
        </h2>
        <p class="mt-5 text-base leading-relaxed text-[#F6F2EA]/75">
          Pas d'inquiétude : nous vous envoyons un lien de réinitialisation sécurisé directement par email.
        </p>

        <ol class="mt-10 divide-y divide-white/15 border-y border-white/15">
          <li
            v-for="item in steps"
            :key="item.num"
            class="flex items-baseline gap-4 py-4"
          >
            <span class="font-mono text-xs font-semibold text-[#E8764B]">{{ item.num }}</span>
            <span class="text-sm text-[#F6F2EA]/85">{{ item.text }}</span>
          </li>
        </ol>
      </div>

      <footer class="relative flex items-center justify-between text-xs text-[#F6F2EA]/55">
        <span>AFANTSAO Komi Ebénezer Aménouvévé</span>
        <span>© {{ year }}</span>
      </footer>
    </aside>

    <!-- Moitié droite : plein écran formulaire avec pattern animé -->
    <main class="auth-right">
      <div
        class="auth-right-pattern"
        aria-hidden="true"
      />

      <div class="auth-form-wrap relative">
        <div class="mb-8 md:hidden">
          <span class="text-lg font-semibold tracking-tight text-[#1B2421]">
            Ebénezer Afantsao<span class="text-[#C85228]">.</span>
          </span>
        </div>

        <div class="auth-reveal">
          <h1 class="text-3xl font-semibold tracking-tight text-[#1B2421] sm:text-4xl">
            Mot de passe oublié
          </h1>
          <p class="mt-2.5 text-sm text-[#575148]">
            Entrez votre email pour recevoir un lien de réinitialisation.
          </p>
        </div>

        <div
          v-if="sent"
          class="auth-success mt-8"
        >
          <p class="text-base font-semibold text-[#15493A]">
            Lien envoyé avec succès.
          </p>
          <p class="mt-2 text-sm leading-relaxed text-[#575148]">
            Un email de réinitialisation a été envoyé à <strong class="text-[#1B2421]">{{ email }}</strong>. Vérifiez aussi vos courriers indésirables si besoin.
          </p>
          <button
            type="button"
            class="auth-resend mt-5"
            @click="sent = false; email = ''"
          >
            Utiliser une autre adresse
          </button>
        </div>

        <form
          v-else
          class="mt-9 space-y-5"
          novalidate
          @submit.prevent="handleForgot"
        >
          <div
            v-if="errorMessage"
            role="alert"
            class="auth-alert"
          >
            {{ errorMessage }}
          </div>

          <div
            class="auth-reveal"
            style="--d: 0.06s"
          >
            <label
              for="forgot-email"
              class="auth-label"
            >Adresse email</label>
            <input
              id="forgot-email"
              v-model="email"
              type="email"
              autocomplete="email"
              placeholder="admin@afantsao.dev"
              class="auth-input mt-2"
              required
            >
          </div>

          <div
            class="auth-reveal pt-2"
            style="--d: 0.14s"
          >
            <button
              type="submit"
              :disabled="isLoading"
              class="auth-submit group"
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
              <span>{{ isLoading ? 'Envoi en cours...' : 'Envoyer le lien' }}</span>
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
            to="/admin/login"
            class="auth-back inline-flex items-center gap-2"
          >
            <svg
              class="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            <span>Retour à la connexion</span>
          </NuxtLink>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.auth-split {
  display: grid;
  min-height: 100svh;
  width: 100%;
  background-color: #f6f2ea;
  color: #1b2421;

  @media (min-width: 768px) {
    grid-template-columns: 1fr 1fr;
  }
}

.auth-left {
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

.auth-stripes {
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

.auth-right {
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

.auth-right-pattern {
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

.auth-form-wrap {
  width: 100%;
  max-width: 26rem;
}

.auth-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #3f3a33;
}

.auth-input {
  width: 100%;
  padding: 0.85rem 1rem;
  border: 1px solid #d5cab8;
  border-radius: 0.65rem;
  background-color: #fffdf9;
  font-size: 0.9375rem;
  font-weight: 400;
  color: #1b2421;
  outline: none;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.auth-input::placeholder {
  color: #9c9487;
}

.auth-input:focus {
  border-color: #c85228;
}

.auth-input:-webkit-autofill,
.auth-input:-webkit-autofill:hover,
.auth-input:-webkit-autofill:focus {
  -webkit-text-fill-color: #1b2421;
  -webkit-box-shadow: 0 0 0 1000px #fffdf9 inset;
  transition: background-color 5000s ease-in-out 0s;
}

.auth-alert {
  padding: 0.75rem 1rem;
  border: 1px solid rgb(200 82 40 / 0.35);
  border-radius: 0.65rem;
  background-color: rgb(200 82 40 / 0.08);
  font-size: 0.8125rem;
  font-weight: 500;
  color: #9f3d1a;
}

.auth-success {
  padding: 1.5rem;
  border: 1px solid rgb(21 73 58 / 0.25);
  border-radius: 0.75rem;
  background-color: #fffdf9;
}

.auth-resend {
  font-size: 0.8125rem;
  font-weight: 500;
  color: #c85228;
  cursor: pointer;
}

.auth-resend:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.auth-submit {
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

.auth-submit:hover:not(:disabled) {
  background-color: #ad431e;

  @media (prefers-reduced-motion: no-preference) {
    transform: translateY(-2px);
  }
}

.auth-submit:disabled {
  opacity: 0.65;
  cursor: wait;
}

.auth-back {
  font-size: 0.8125rem;
  font-weight: 500;
  color: #787166;
  transition: color 0.2s ease;
}

.auth-back:hover {
  color: #c85228;
}

.auth-reveal {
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
