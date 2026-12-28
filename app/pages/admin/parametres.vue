<template>
  <div class="settings-page">
    <!-- Breadcrumb -->
    <AdminBreadcrumb :items="[{ label: 'Paramètres' }]" class="animate-reveal" />

    <!-- HEADER CARD -->
    <div
      class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6 animate-reveal reveal-delay-1">
      <div class="p-6 border-b border-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-xl  text-black">Paramètres du Compte</h2>
          <p class="text-xs text-gray-400 mt-1 uppercase tracking-wider ">
            Gérez vos informations personnelles et vos préférences de sécurité.
          </p>
        </div>
      </div>
    </div>

    <div class="settings-content">
      <!-- Photo du badge (Portfolio public) -->
      <div class="settings-card animate-reveal reveal-delay-1">
        <div class="card-header">
          <div class="card-title-group">
            <component :is="IconUser" class="card-icon" />
            <div>
              <h2>Photo du badge (Accueil)</h2>
              <p class="text-xs text-gray-400 mt-0.5">
                Cette photo s'affiche automatiquement sur le badge interactif et la page À propos du portfolio.
              </p>
            </div>
          </div>
        </div>

        <div class="flex flex-col sm:flex-row items-start sm:items-center gap-6 mt-2">
          <div class="w-28 h-32 rounded-xl overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center shrink-0">
            <img
              v-if="avatarPreview || profileStore.avatarUrl"
              :src="avatarPreview || profileStore.avatarUrl || ''"
              alt="Aperçu photo du badge"
              class="w-full h-full object-cover"
            >
            <span v-else class="text-2xl font-bold text-[#016D59]">EA</span>
          </div>

          <div class="flex flex-col gap-3">
            <input
              ref="avatarInputRef"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              class="hidden"
              @change="onAvatarSelected"
            >

            <div class="flex flex-wrap items-center gap-3">
              <button
                type="button"
                class="btn-edit"
                @click="avatarInputRef?.click()"
              >
                Choisir une photo
              </button>

              <button
                v-if="selectedAvatarFile"
                type="button"
                class="btn-save"
                :disabled="profileStore.uploading"
                @click="saveAvatar"
              >
                {{ profileStore.uploading ? 'Envoi en cours...' : 'Enregistrer la photo' }}
              </button>

              <button
                v-if="profileStore.avatarUrl && !selectedAvatarFile"
                type="button"
                class="btn-cancel"
                :disabled="profileStore.uploading"
                @click="removeAvatar"
              >
                Supprimer
              </button>
            </div>

            <p class="text-xs text-gray-400">
              Formats acceptés : JPG, PNG, WebP (max 4 Mo). Format portrait conseillé.
            </p>
          </div>
        </div>
      </div>

      <!-- CV (PDF ou Word) -->
      <div class="settings-card animate-reveal reveal-delay-1">
        <div class="card-header">
          <div class="card-title-group">
            <span class="w-11 h-11 rounded-xl bg-[#0A4F41]/10 text-[#0A4F41] flex items-center justify-center shrink-0">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            </span>
            <div>
              <h2>Mon CV (PDF / Word)</h2>
              <p class="text-xs text-gray-400 mt-0.5">
                Déposez votre CV au format PDF ou Word (.doc, .docx) : le bouton de téléchargement du portfolio s'affichera automatiquement.
              </p>
            </div>
          </div>

          <span
            class="px-3 py-1 rounded-full text-xs font-semibold shrink-0"
            :class="profileStore.cvUrl ? 'bg-emerald-50 text-[#0A4F41] border border-emerald-200' : 'bg-gray-100 text-gray-500'"
          >
            {{ profileStore.cvUrl ? 'En ligne' : 'Aucun fichier' }}
          </span>
        </div>

        <input
          ref="cvInputRef"
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          class="hidden"
          @change="onCvSelected"
        >

        <div class="grid gap-4 lg:grid-cols-12 mt-2">
          <!-- Fichier actuellement en ligne -->
          <div
            v-if="profileStore.cvUrl"
            class="lg:col-span-6 flex flex-col justify-between p-5 rounded-xl border border-gray-200 bg-gray-50/70"
          >
            <div class="flex items-center gap-4 min-w-0">
              <!-- Vrai logo icône PDF (rouge) ou Word (bleu) -->
              <svg
                v-if="currentCvFormat === 'word'"
                class="w-12 h-14 shrink-0"
                viewBox="0 0 48 56"
                fill="none"
                aria-label="Document Word"
              >
                <path d="M8 2h22l14 14v34a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4z" fill="#EFF6FF" stroke="#2563EB" stroke-width="2" />
                <path d="M30 2v10a4 4 0 0 0 4 4h10" fill="#DBEAFE" stroke="#2563EB" stroke-width="2" stroke-linejoin="round" />
                <rect x="8" y="30" width="32" height="15" rx="3" fill="#2563EB" />
                <text x="24" y="41" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="700" font-family="sans-serif">DOC</text>
              </svg>
              <svg
                v-else
                class="w-12 h-14 shrink-0"
                viewBox="0 0 48 56"
                fill="none"
                aria-label="Document PDF"
              >
                <path d="M8 2h22l14 14v34a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4z" fill="#FEF2F2" stroke="#DC2626" stroke-width="2" />
                <path d="M30 2v10a4 4 0 0 0 4 4h10" fill="#FEE2E2" stroke="#DC2626" stroke-width="2" stroke-linejoin="round" />
                <rect x="8" y="30" width="32" height="15" rx="3" fill="#DC2626" />
                <text x="24" y="41" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="700" font-family="sans-serif">PDF</text>
              </svg>

              <div class="min-w-0">
                <p class="text-sm font-semibold text-gray-900">
                  {{ currentCvFormat === 'word' ? 'Curriculum Vitae (Word)' : 'Curriculum Vitae (PDF)' }}
                </p>
                <p class="text-xs text-gray-500 mt-1">
                  Visible sur l'accueil, À propos et le pied de page
                </p>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2.5 mt-5 pt-4 border-t border-gray-200/80">
              <a
                :href="profileStore.cvUrl"
                target="_blank"
                rel="noopener"
                class="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#0A4F41] text-white text-xs font-medium hover:bg-[#083d32] transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
                <span>Ouvrir le fichier</span>
              </a>

              <button
                type="button"
                class="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs font-medium hover:bg-red-100 transition-colors cursor-pointer disabled:opacity-50"
                :disabled="profileStore.uploadingCv"
                @click="removeCv"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  <path d="M10 11v6" />
                  <path d="M14 11v6" />
                </svg>
                <span>Supprimer</span>
              </button>
            </div>
          </div>

          <!-- Zone de dépôt / remplacement -->
          <div
            class="flex flex-col justify-center p-5 rounded-xl border-2 border-dashed transition-colors cursor-pointer"
            :class="[
              profileStore.cvUrl ? 'lg:col-span-6' : 'lg:col-span-12',
              isDraggingCv ? 'border-[#0A4F41] bg-[#0A4F41]/5' : 'border-gray-300 bg-white hover:border-[#0A4F41]'
            ]"
            @click="!selectedCvFile && cvInputRef?.click()"
            @dragover.prevent="isDraggingCv = true"
            @dragleave.prevent="isDraggingCv = false"
            @drop.prevent="onCvDrop"
          >
            <template v-if="selectedCvFile">
              <div class="flex items-center gap-3.5 min-w-0">
                <svg
                  v-if="selectedCvFormat === 'word'"
                  class="w-11 h-12 shrink-0"
                  viewBox="0 0 48 56"
                  fill="none"
                >
                  <path d="M8 2h22l14 14v34a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4z" fill="#EFF6FF" stroke="#2563EB" stroke-width="2" />
                  <rect x="8" y="30" width="32" height="15" rx="3" fill="#2563EB" />
                  <text x="24" y="41" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="700" font-family="sans-serif">DOC</text>
                </svg>
                <svg
                  v-else
                  class="w-11 h-12 shrink-0"
                  viewBox="0 0 48 56"
                  fill="none"
                >
                  <path d="M8 2h22l14 14v34a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4z" fill="#FEF2F2" stroke="#DC2626" stroke-width="2" />
                  <rect x="8" y="30" width="32" height="15" rx="3" fill="#DC2626" />
                  <text x="24" y="41" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="700" font-family="sans-serif">PDF</text>
                </svg>

                <div class="min-w-0">
                  <p class="text-sm font-semibold text-gray-900 truncate">
                    {{ selectedCvFile.name }}
                  </p>
                  <p class="text-xs text-gray-500 mt-0.5">
                    {{ formatFileSize(selectedCvFile.size) }} · Prêt à envoyer
                  </p>
                </div>
              </div>

              <div class="flex flex-wrap items-center gap-2.5 mt-4">
                <button
                  type="button"
                  class="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#0A4F41] text-white text-xs font-medium hover:bg-[#083d32] transition-colors cursor-pointer disabled:opacity-50"
                  :disabled="profileStore.uploadingCv"
                  @click.stop="saveCv"
                >
                  {{ profileStore.uploadingCv ? 'Envoi en cours...' : 'Enregistrer le CV' }}
                </button>
                <button
                  type="button"
                  class="inline-flex items-center h-9 px-4 rounded-lg border border-gray-300 bg-white text-gray-600 text-xs font-medium hover:bg-gray-50 transition-colors cursor-pointer"
                  :disabled="profileStore.uploadingCv"
                  @click.stop="cancelCvSelection"
                >
                  Annuler
                </button>
              </div>
            </template>

            <template v-else>
              <div class="flex items-center gap-4">
                <span class="w-11 h-11 rounded-xl bg-gray-100 text-gray-700 flex items-center justify-center shrink-0">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                </span>
                <div>
                  <p class="text-sm font-semibold text-gray-800">
                    {{ profileStore.cvUrl ? 'Remplacer le CV actuel' : 'Glissez votre CV ici ou cliquez pour choisir' }}
                  </p>
                  <p class="text-xs text-gray-400 mt-0.5">
                    Formats acceptés : PDF ou Word (.doc, .docx) · max 10 Mo
                  </p>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>

      <!-- Info Perso -->
      <div class="settings-card animate-reveal reveal-delay-2">
        <div class="card-header">
          <div class="card-title-group">
            <component :is="IconUser" class="card-icon" />
            <h2>Informations Personnelles</h2>
          </div>
          <button class="btn-edit" @click="openPersonalInfoModal()">
            <component :is="IconEdit" class="icon-sm" />
            Modifier
          </button>
        </div>

        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">Nom</span>
            <span class="info-value">{{ userInfo.lastName }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Prénom</span>
            <span class="info-value">{{ userInfo.firstName }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Email</span>
            <span class="info-value">{{ userInfo.email }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Téléphone</span>
            <span class="info-value">{{ userInfo.phone }}</span>
          </div>
        </div>
      </div>

      <!-- Securite -->
      <div class="settings-card animate-reveal reveal-delay-3">
        <div class="card-header">
          <div class="card-title-group">
            <component :is="IconLock" class="card-icon blue-icon" />
            <h2>Sécurité</h2>
          </div>
          <button class="btn-edit btn-edit-blue" @click="openPasswordModal()">
            <component :is="IconEdit" class="icon-sm" />
            Modifier mon mot de passe
          </button>
        </div>

        <div class="info-grid">
          <div class="info-item security-item">
            <div class="security-desc">
              <span class="info-label">Mot de passe</span>
              <span class="info-value">••••••••••••</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Reseaux Sociaux -->
      <div class="settings-card animate-reveal reveal-delay-4">
        <div class="card-header">
          <div class="card-title-group">
            <component :is="IconLink" class="card-icon green-icon" style="background: rgba(1, 109, 89, 0.1); color: #016D59;" />
            <h2>Réseaux Sociaux</h2>
          </div>
        </div>

        <form @submit.prevent="saveSocial" class="flex flex-col gap-5 mt-4">
          <div class="form-group">
            <div class="flex items-center justify-between mb-1">
              <label class="flex items-center gap-2 m-0"><component :is="IconInstagram" /> Instagram</label>
              <label class="flex items-center cursor-pointer gap-2 text-xs text-gray-500">
                Afficher
                <input type="checkbox" v-model="formSocial.show_instagram" class="w-4 h-4 text-[#016D59] border-gray-300 rounded focus:ring-[#016D59]">
              </label>
            </div>
            <input type="url" v-model="formSocial.instagram" placeholder="https://instagram.com/..." class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#016D59] focus:border-transparent transition-all outline-none" />
          </div>
          <div class="form-group">
            <div class="flex items-center justify-between mb-1">
              <label class="flex items-center gap-2 m-0"><component :is="IconFacebook" /> Facebook</label>
              <label class="flex items-center cursor-pointer gap-2 text-xs text-gray-500">
                Afficher
                <input type="checkbox" v-model="formSocial.show_facebook" class="w-4 h-4 text-[#016D59] border-gray-300 rounded focus:ring-[#016D59]">
              </label>
            </div>
            <input type="url" v-model="formSocial.facebook" placeholder="https://facebook.com/..." class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#016D59] focus:border-transparent transition-all outline-none" />
          </div>
          <div class="form-group">
            <div class="flex items-center justify-between mb-1">
              <label class="flex items-center gap-2 m-0"><component :is="IconX" /> X (Twitter)</label>
              <label class="flex items-center cursor-pointer gap-2 text-xs text-gray-500">
                Afficher
                <input type="checkbox" v-model="formSocial.show_x" class="w-4 h-4 text-[#016D59] border-gray-300 rounded focus:ring-[#016D59]">
              </label>
            </div>
            <input type="url" v-model="formSocial.x" placeholder="https://x.com/..." class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#016D59] focus:border-transparent transition-all outline-none" />
          </div>
          <div class="form-group">
            <div class="flex items-center justify-between mb-1">
              <label class="flex items-center gap-2 m-0"><component :is="IconTiktok" /> TikTok</label>
              <label class="flex items-center cursor-pointer gap-2 text-xs text-gray-500">
                Afficher
                <input type="checkbox" v-model="formSocial.show_tiktok" class="w-4 h-4 text-[#016D59] border-gray-300 rounded focus:ring-[#016D59]">
              </label>
            </div>
            <input type="url" v-model="formSocial.tiktok" placeholder="https://tiktok.com/..." class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#016D59] focus:border-transparent transition-all outline-none" />
          </div>
          <div class="form-group">
            <div class="flex items-center justify-between mb-1">
              <label class="flex items-center gap-2 m-0"><component :is="IconWhatsapp" /> WhatsApp</label>
              <label class="flex items-center cursor-pointer gap-2 text-xs text-gray-500">
                Afficher
                <input type="checkbox" v-model="formSocial.show_whatsapp" class="w-4 h-4 text-[#016D59] border-gray-300 rounded focus:ring-[#016D59]">
              </label>
            </div>
            <input type="url" v-model="formSocial.whatsapp" placeholder="https://wa.me/..." class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#016D59] focus:border-transparent transition-all outline-none" />
          </div>
          <div class="form-group">
            <div class="flex items-center justify-between mb-1">
              <label class="flex items-center gap-2 m-0"><component :is="IconLinkedin" /> LinkedIn</label>
              <label class="flex items-center cursor-pointer gap-2 text-xs text-gray-500">
                Afficher
                <input type="checkbox" v-model="formSocial.show_linkedin" class="w-4 h-4 text-[#016D59] border-gray-300 rounded focus:ring-[#016D59]">
              </label>
            </div>
            <input type="url" v-model="formSocial.linkedin" placeholder="https://linkedin.com/in/..." class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#016D59] focus:border-transparent transition-all outline-none" />
          </div>
          <div class="flex justify-end mt-2">
            <button type="submit" class="btn-save" style="background: #016D59;" :disabled="lienStore.loading">
              {{ lienStore.loading ? 'Enregistrement...' : 'Enregistrer les modifications' }}
            </button>
          </div>
        </form>
      </div>

      <!-- Coordonnées & Contacts de l'Entreprise -->
      <div class="settings-card animate-reveal reveal-delay-4">
        <div class="card-header">
          <div class="card-title-group">
            <component :is="IconPhone" class="card-icon" style="background: rgba(1, 109, 89, 0.1); color: #016D59;" />
            <h2>Coordonnées & Contacts de l'Entreprise</h2>
          </div>
          <NuxtLink to="/admin/contacts" class="btn-edit" style="background: rgba(1, 109, 89, 0.1); color: #016D59; text-decoration: none;">
            <component :is="IconEdit" class="icon-sm" />
            Page dédiée contacts
          </NuxtLink>
        </div>

        <p class="text-xs text-gray-500 mt-1 mb-4">
          Ces coordonnées (numéros, emails, adresse) sont modifiables ici à tout moment et s'affichent automatiquement sur l'en-tête, le pied de page et la page de contact du site.
        </p>

        <form @submit.prevent="saveContact" class="flex flex-col gap-5">
          <div class="form-row">
            <div class="form-group">
              <label class="text-xs font-semibold text-gray-700">Téléphone Principal</label>
              <input type="text" v-model="formContact.telephone1" placeholder="Ex: (+228) 92293863" class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#016D59] outline-none" />
            </div>
            <div class="form-group">
              <label class="text-xs font-semibold text-gray-700">Téléphone Secondaire (Optionnel)</label>
              <input type="text" v-model="formContact.telephone2" placeholder="Ex: 99053279" class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#016D59] outline-none" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="text-xs font-semibold text-gray-700">Email Principal</label>
              <input type="email" v-model="formContact.email" placeholder="Ex: contact@eidafrik.com" class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#016D59] outline-none" />
            </div>
            <div class="form-group">
              <label class="text-xs font-semibold text-gray-700">Email Secondaire (Optionnel)</label>
              <input type="email" v-model="formContact.email2" placeholder="Ex: dg@eidafrik.com" class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#016D59] outline-none" />
            </div>
          </div>

          <div class="form-group">
            <label class="text-xs font-semibold text-gray-700">Adresse Physique</label>
            <textarea v-model="formContact.adresse" placeholder="Ex: 276 Rue Livingstone, face Pharmacie Vigueur, Agbalépédogan, Lomé – Togo" rows="2" class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#016D59] outline-none"></textarea>
          </div>

          <div class="flex justify-end mt-2">
            <button type="submit" class="btn-save" style="background: #016D59;" :disabled="contactStore.loading">
              {{ contactStore.loading ? 'Enregistrement...' : 'Enregistrer les coordonnées' }}
            </button>
          </div>
        </form>
      </div>

      <!-- Statistiques -->
      <div class="settings-card animate-reveal reveal-delay-5">
        <div class="card-header">
          <div class="card-title-group">
            <component :is="IconBarChart" class="card-icon" style="background: rgba(var(--color-primary-rgb), 0.1); color: var(--color-primary);" />
            <h2>Statistiques (Page d'Accueil)</h2>
          </div>
        </div>

        <form @submit.prevent="saveStats" class="flex flex-col gap-5 mt-4">
          <div class="grid gap-4 md:grid-cols-3">
            <div class="form-group">
              <label>Années de pratique</label>
              <input type="text" v-model="formStats.stat_experts" placeholder="Ex: 03+" class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#016D59] outline-none" />
            </div>
            <div class="form-group">
              <label>Projets web &amp; mobiles</label>
              <input type="text" v-model="formStats.stat_projets" placeholder="Ex: 20+" class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#016D59] outline-none" />
            </div>
            <div class="form-group">
              <label>Orienté qualité &amp; suivi</label>
              <input type="text" v-model="formStats.stat_satisfaction" placeholder="Ex: 100%" class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#016D59] outline-none" />
            </div>
          </div>
          <div class="flex justify-end mt-2">
            <button type="submit" class="btn-save" :disabled="lienStore.loading">
              {{ lienStore.loading ? 'Enregistrement...' : 'Enregistrer les statistiques' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modals -->
    <!-- Modal Personal Info -->
    <div v-if="isPersonalInfoModalOpen" class="modal-overlay" @click.self="closeModals">
      <div class="modal-content animate-reveal is-active">
        <div class="modal-header">
          <h3>Modifier les informations</h3>
          <button class="btn-close" @click="closeModals">
            <component :is="IconClose" />
          </button>
        </div>
        <form @submit.prevent="savePersonalInfo" class="modal-form">
          <div class="form-row">
            <div class="form-group">
              <label>Nom</label>
              <input type="text" v-model="formUserInfo.lastName" required />
            </div>
            <div class="form-group">
              <label>Prénom</label>
              <input type="text" v-model="formUserInfo.firstName" required />
            </div>
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" v-model="formUserInfo.email" required />
          </div>
          <div class="form-group">
            <label>Téléphone</label>
            <input type="tel" v-model="formUserInfo.phone" required />
          </div>
          <div class="modal-actions">
            <button type="button" class="btn-cancel" @click="closeModals">Annuler</button>
            <button type="submit" class="btn-save" :disabled="userStore.loading">
              {{ userStore.loading ? 'Mise à jour en cours...' : 'Mettre à jour' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Password -->
    <div v-if="isPasswordModalOpen" class="modal-overlay" @click.self="closeModals">
      <div class="modal-content animate-reveal is-active">
        <div class="modal-header">
          <h3>Modifier le mot de passe</h3>
          <button class="btn-close" @click="closeModals">
            <component :is="IconClose" />
          </button>
        </div>
        <form @submit.prevent="savePassword" class="modal-form">
          <div class="form-group">
            <label>Ancien mot de passe</label>
            <div class="input-password-wrapper">
              <input :type="showPasswords.old ? 'text' : 'password'" v-model="passwordForm.old_password" required />
              <button type="button" class="btn-toggle-eye" @click="showPasswords.old = !showPasswords.old">
                <component :is="showPasswords.old ? IconEyeOff : IconEye" />
              </button>
            </div>
          </div>
          <div class="form-group">
            <label>Nouveau mot de passe</label>
            <div class="input-password-wrapper">
              <input :type="showPasswords.new ? 'text' : 'password'" v-model="passwordForm.new_password" required />
              <button type="button" class="btn-toggle-eye" @click="showPasswords.new = !showPasswords.new">
                <component :is="showPasswords.new ? IconEyeOff : IconEye" />
              </button>
            </div>
          </div>
          <div class="form-group">
            <label>Confirmer le nouveau mot de passe</label>
            <div class="input-password-wrapper">
              <input :type="showPasswords.confirm ? 'text' : 'password'"
                v-model="passwordForm.new_password_confirmation" required />
              <button type="button" class="btn-toggle-eye" @click="showPasswords.confirm = !showPasswords.confirm">
                <component :is="showPasswords.confirm ? IconEyeOff : IconEye" />
              </button>
            </div>
          </div>
          <p v-if="passwordError" class="error-msg">{{ passwordError }}</p>
          <div class="modal-actions">
            <button type="button" class="btn-cancel" @click="closeModals">Annuler</button>
            <button type="submit" class="btn-save btn-save-blue" :disabled="userStore.loading">
              {{ userStore.loading ? 'Mise à jour en cours...' : 'Mettre à jour' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, h, onMounted } from 'vue'
import { useUserStore } from '~~/stores/user'
import { useAuthStore } from '~~/stores/auth'
import { useLienStore } from '~~/stores/lien'
import { useContactStore } from '~~/stores/contact'
import { useProfileStore } from '~~/stores/profile'
import Swal from 'sweetalert2'

definePageMeta({
  layout: 'admin'
})

const userStore = useUserStore()
const authStore = useAuthStore()
const lienStore = useLienStore()
const contactStore = useContactStore()
const profileStore = useProfileStore()

const avatarInputRef = ref<HTMLInputElement | null>(null)
const selectedAvatarFile = ref<File | null>(null)
const avatarPreview = ref<string | null>(null)

const onAvatarSelected = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  if (avatarPreview.value) URL.revokeObjectURL(avatarPreview.value)
  selectedAvatarFile.value = file
  avatarPreview.value = URL.createObjectURL(file)
}

const saveAvatar = async () => {
  if (!selectedAvatarFile.value) return
  try {
    await profileStore.uploadAvatar(selectedAvatarFile.value)
    if (avatarPreview.value) URL.revokeObjectURL(avatarPreview.value)
    avatarPreview.value = null
    selectedAvatarFile.value = null
    if (avatarInputRef.value) avatarInputRef.value.value = ''

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Photo du badge mise à jour',
      showConfirmButton: false,
      timer: 2500
    })
  } catch (error: any) {
    const details = error?.response?.data?.errors?.avatar?.[0]
      || error?.response?.data?.message
      || error?.message
      || 'Impossible d\'envoyer la photo.'
    Swal.fire({
      icon: 'error',
      title: 'Erreur',
      text: details
    })
  }
}

const removeAvatar = async () => {
  try {
    await profileStore.deleteAvatar()
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Photo supprimée',
      showConfirmButton: false,
      timer: 2500
    })
  } catch {
    Swal.fire({
      icon: 'error',
      title: 'Erreur',
      text: 'Impossible de supprimer la photo.'
    })
  }
}

const cvInputRef = ref<HTMLInputElement | null>(null)
const selectedCvFile = ref<File | null>(null)
const isDraggingCv = ref(false)

const currentCvFormat = computed<'pdf' | 'word'>(() => {
  const path = (profileStore.cv || profileStore.cvUrl || '').toLowerCase()
  return path.endsWith('.doc') || path.endsWith('.docx') ? 'word' : 'pdf'
})

const selectedCvFormat = computed<'pdf' | 'word'>(() => {
  const name = (selectedCvFile.value?.name || '').toLowerCase()
  return name.endsWith('.doc') || name.endsWith('.docx') ? 'word' : 'pdf'
})

const formatFileSize = (bytes: number) => {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`
  return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`
}

const isAllowedCvFile = (file: File) => {
  const name = file.name.toLowerCase()
  return name.endsWith('.pdf') || name.endsWith('.doc') || name.endsWith('.docx')
}

const onCvSelected = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  if (!isAllowedCvFile(file)) {
    Swal.fire({
      icon: 'warning',
      title: 'Format invalide',
      text: 'Veuillez sélectionner un fichier PDF ou Word (.doc, .docx).'
    })
    input.value = ''
    return
  }
  selectedCvFile.value = file
}

const onCvDrop = (event: DragEvent) => {
  isDraggingCv.value = false
  const file = event.dataTransfer?.files?.[0]
  if (!file) return
  if (!isAllowedCvFile(file)) {
    Swal.fire({
      icon: 'warning',
      title: 'Format invalide',
      text: 'Veuillez sélectionner un fichier PDF ou Word (.doc, .docx).'
    })
    return
  }
  selectedCvFile.value = file
}

const cancelCvSelection = () => {
  selectedCvFile.value = null
  if (cvInputRef.value) cvInputRef.value.value = ''
}

const saveCv = async () => {
  if (!selectedCvFile.value) return
  try {
    await profileStore.uploadCv(selectedCvFile.value)
    selectedCvFile.value = null
    if (cvInputRef.value) cvInputRef.value.value = ''

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'CV mis à jour',
      showConfirmButton: false,
      timer: 2500
    })
  } catch (error: any) {
    const details = error?.response?.data?.errors?.cv?.[0]
      || error?.response?.data?.message
      || error?.message
      || 'Impossible d\'envoyer le CV.'
    Swal.fire({
      icon: 'error',
      title: 'Erreur',
      text: details
    })
  }
}

const removeCv = async () => {
  try {
    await profileStore.deleteCv()
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'CV supprimé',
      showConfirmButton: false,
      timer: 2500
    })
  } catch {
    Swal.fire({
      icon: 'error',
      title: 'Erreur',
      text: 'Impossible de supprimer le CV.'
    })
  }
}

// Custom SVG Icons
const IconPhone = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', width: '20', height: '20', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [h('path', { d: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z' })])
const IconUser = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', width: '20', height: '20', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [h('path', { d: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2' }), h('circle', { cx: '12', cy: '7', r: '4' })])
const IconLock = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', width: '20', height: '20', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [h('rect', { x: '3', y: '11', width: '18', height: '11', rx: '2', ry: '2' }), h('path', { d: 'M7 11V7a5 5 0 0 1 10 0v4' })])
const IconEdit = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', width: '16', height: '16', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [h('path', { d: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' }), h('path', { d: 'M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z' })])
const IconClose = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', width: '20', height: '20', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [h('line', { x1: '18', y1: '6', x2: '6', y2: '18' }), h('line', { x1: '6', y1: '6', x2: '18', y2: '18' })])
const IconEye = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', width: '18', height: '18', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [h('path', { d: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z' }), h('circle', { cx: '12', cy: '12', r: '3' })])
const IconEyeOff = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', width: '18', height: '18', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [h('path', { d: 'M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24' }), h('line', { x1: '1', y1: '1', x2: '23', y2: '23' })])
const IconLink = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', width: '20', height: '20', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [h('path', { d: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' }), h('path', { d: 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' })])
const IconInstagram = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', width: '16', height: '16', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [h('rect', { x: '2', y: '2', width: '20', height: '20', rx: '5', ry: '5' }), h('path', { d: 'M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z' }), h('line', { x1: '17.5', y1: '6.5', x2: '17.51', y2: '6.5' })])
const IconFacebook = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', width: '16', height: '16', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [h('path', { d: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z' })])
const IconX = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', width: '16', height: '16', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [h('path', { d: 'M4 4l11.733 16h4.267l-11.733-16z' }), h('path', { d: 'M4 20l6.768-6.768m2.46-2.46L20 4' })])
const IconTiktok = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', width: '16', height: '16', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [h('path', { d: 'M9 12a4 4 0 1 0 4 4V2a5 5 0 0 0 5 5' })])
const IconWhatsapp = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', width: '16', height: '16', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [h('path', { d: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z' })])
const IconLinkedin = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', width: '16', height: '16', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [h('path', { d: 'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z' }), h('rect', { x: '2', y: '9', width: '4', height: '12' }), h('circle', { cx: '4', cy: '4', r: '2' })])
const IconBarChart = () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', width: '20', height: '20', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [h('line', { x1: '12', y1: '20', x2: '12', y2: '10' }), h('line', { x1: '18', y1: '20', x2: '18', y2: '4' }), h('line', { x1: '6', y1: '20', x2: '6', y2: '16' })])

const userInfo = ref({
  lastName: '',
  firstName: '',
  email: '',
  phone: ''
})

const initializeUserInfo = () => {
  if (authStore.user) {
    userInfo.value = {
      lastName: authStore.user.nom || '',
      firstName: authStore.user.prenom || '',
      email: authStore.user.email || '',
      phone: authStore.user.telephone || ''
    }
  }
}

const initializeSocialForm = () => {
  if (lienStore.lien) {
    formSocial.value = {
      instagram: lienStore.lien.instagram || '',
      facebook: lienStore.lien.facebook || '',
      x: lienStore.lien.x || '',
      tiktok: lienStore.lien.tiktok || '',
      whatsapp: lienStore.lien.whatsapp || '',
      linkedin: lienStore.lien.linkedin || '',
      show_instagram: lienStore.lien.show_instagram ?? true,
      show_facebook: lienStore.lien.show_facebook ?? true,
      show_x: lienStore.lien.show_x ?? true,
      show_tiktok: lienStore.lien.show_tiktok ?? true,
      show_whatsapp: lienStore.lien.show_whatsapp ?? true,
      show_linkedin: lienStore.lien.show_linkedin ?? true
    }
  }
}

const formContact = ref({
  telephone1: '',
  telephone2: '',
  email: '',
  email2: '',
  adresse: ''
})

const initializeContactForm = () => {
  if (contactStore.contact) {
    formContact.value = {
      telephone1: contactStore.contact.telephone1 || '',
      telephone2: contactStore.contact.telephone2 || '',
      email: contactStore.contact.email || '',
      email2: contactStore.contact.email2 || '',
      adresse: contactStore.contact.adresse || ''
    }
  }
}

const initializeStatsForm = () => {
  if (lienStore.lien) {
    formStats.value = {
      stat_experts: lienStore.lien.stat_experts || '',
      stat_projets: lienStore.lien.stat_projets || '',
      stat_satisfaction: lienStore.lien.stat_satisfaction || ''
    }
  }
}

onMounted(async () => {
  // Charger les données fraîches du profil depuis l'API
  try {
    const { $api } = useNuxtApp()
    const res: any = await $api('/user')
    if (res?.user) {
      authStore.user = res.user
      if (import.meta.client) {
        localStorage.setItem('user', JSON.stringify(res.user))
      }
    } else if (res && !res.user) {
      authStore.user = res
    }
  } catch (e) {
    // Fallback sur les données localStorage
  }
  initializeUserInfo()
  try {
    await profileStore.fetchProfile()
  } catch (error) {
    console.error('Erreur lors du chargement de la photo de profil:', error)
  }
  try {
    await lienStore.fetch()
    initializeSocialForm()
    initializeStatsForm()
  } catch (error) {
    console.error('Erreur lors du chargement des liens:', error)
  }
  try {
    await contactStore.fetch()
    initializeContactForm()
  } catch (error) {
    console.error('Erreur lors du chargement des contacts:', error)
  }
})

const formUserInfo = ref({ ...userInfo.value })

const passwordForm = ref({
  old_password: '',
  new_password: '',
  new_password_confirmation: ''
})

const isPersonalInfoModalOpen = ref(false)
const isPasswordModalOpen = ref(false)
const passwordError = ref('')

const showPasswords = ref({
  old: false,
  new: false,
  confirm: false
})

const formSocial = ref({
  instagram: '',
  facebook: '',
  x: '',
  tiktok: '',
  whatsapp: '',
  linkedin: '',
  show_instagram: true,
  show_facebook: true,
  show_x: true,
  show_tiktok: true,
  show_whatsapp: true,
  show_linkedin: true
})

const formStats = ref({
  stat_experts: '',
  stat_projets: '',
  stat_satisfaction: ''
})

const openPersonalInfoModal = () => {
  formUserInfo.value = { ...userInfo.value }
  isPersonalInfoModalOpen.value = true
}

const openPasswordModal = () => {
  passwordForm.value = { old_password: '', new_password: '', new_password_confirmation: '' }
  passwordError.value = ''
  isPasswordModalOpen.value = true
}

const closeModals = () => {
  isPersonalInfoModalOpen.value = false
  isPasswordModalOpen.value = false
  passwordError.value = ''
}

const savePersonalInfo = async () => {
  try {
    await userStore.updateProfile({
      nom: formUserInfo.value.lastName,
      prenom: formUserInfo.value.firstName,
      email: formUserInfo.value.email,
      telephone: formUserInfo.value.phone
    })

    initializeUserInfo()
    closeModals()

    Swal.fire({
      title: 'Profil mis à jour',
      icon: 'success',
      confirmButtonColor: 'var(--color-primary)',
      timer: 2000,
      customClass: {
        popup: 'swal2-custom-popup',
        confirmButton: 'swal2-custom-confirm'
      }
    })
  } catch (error: any) {
    Swal.fire({
      title: 'Erreur',
      text: error.message || 'Impossible de mettre à jour le profil.',
      icon: 'error',
      confirmButtonColor: 'var(--color-primary)'
    })
  }
}

const savePassword = async () => {
  if (passwordForm.value.new_password !== passwordForm.value.new_password_confirmation) {
    passwordError.value = 'Les mots de passe ne correspondent pas.'
    return
  }

  try {
    await userStore.updatePassword(passwordForm.value)

    closeModals()
    Swal.fire({
      title: 'Mot de passe modifié',
      text: 'Votre sécurité a été mise à jour.',
      icon: 'success',
      confirmButtonColor: 'var(--color-secondary)',
      timer: 2000,
      customClass: {
        popup: 'swal2-custom-popup',
        confirmButton: 'swal2-custom-confirm'
      }
    })
  } catch (error: any) {
    passwordError.value = error.message || 'Erreur lors du changement de mot de passe.'
  }
}

const saveSocial = async () => {
  try {
    await lienStore.update(formSocial.value)
    
    Swal.fire({
      title: 'Liens mis à jour',
      text: 'Vos réseaux sociaux ont été mis à jour avec succès.',
      icon: 'success',
      confirmButtonColor: '#016D59',
      timer: 2000,
      customClass: {
        popup: 'swal2-custom-popup',
        confirmButton: 'swal2-custom-confirm'
      }
    })
  } catch (error: any) {
    Swal.fire({
      title: 'Erreur',
      text: error.message || 'Erreur lors de la mise à jour des réseaux sociaux.',
      icon: 'error',
      confirmButtonColor: '#016D59'
    })
  }
}

const saveStats = async () => {
  try {
    await lienStore.update(formStats.value)
    
    Swal.fire({
      title: 'Statistiques mises à jour',
      text: 'Vos statistiques ont été mises à jour avec succès.',
      icon: 'success',
      confirmButtonColor: 'var(--color-primary)',
      timer: 2000,
      customClass: {
        popup: 'swal2-custom-popup',
        confirmButton: 'swal2-custom-confirm'
      }
    })
  } catch (error: any) {
    Swal.fire({
      title: 'Erreur',
      text: error.message || 'Erreur lors de la mise à jour des statistiques.',
      icon: 'error',
      confirmButtonColor: 'var(--color-primary)'
    })
  }
}

const saveContact = async () => {
  try {
    await contactStore.update(formContact.value)
    
    Swal.fire({
      title: 'Coordonnées mises à jour !',
      text: 'Les coordonnées de l\'entreprise ont été enregistrées avec succès.',
      icon: 'success',
      confirmButtonColor: '#016D59',
      timer: 2000,
      customClass: {
        popup: 'swal2-custom-popup',
        confirmButton: 'swal2-custom-confirm'
      }
    })
  } catch (error: any) {
    Swal.fire({
      title: 'Erreur',
      text: error.message || 'Erreur lors de la mise à jour des coordonnées.',
      icon: 'error',
      confirmButtonColor: '#016D59'
    })
  }
}
</script>

<style scoped>
.settings-page {
  display: flex;
  flex-direction: column;
}

.settings-header {
  margin-bottom: 2.5rem;
  margin-top: 1rem;
}

.header-text h1 {
  font-size: 1.75rem;

  color: #000000;
  margin: 0;
}

.header-text p {
  color: #64748b;
  font-size: 0.95rem;
  margin-top: 0.25rem;
}

.settings-content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.settings-card {
  background: #ffffff;
  border-radius: 20px;
  border: 1px solid #eef2f6;
  padding: 2rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.02);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.settings-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.04);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #f1f5f9;
}

.card-title-group {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.card-icon {
  width: 44px;
  height: 44px;
  padding: 10px;
  background: rgba(var(--color-primary-rgb), 0.1);
  color: var(--color-primary);
  border-radius: 12px;
}

.card-icon.blue-icon {
  background: rgba(var(--color-secondary-rgb), 0.1);
  color: var(--color-secondary);
}

.card-title-group h2 {
  font-size: 1.25rem;

  color: #000000;
  margin: 0;
}

.btn-edit {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: transparent;
  color: var(--color-primary);
  border: 1px solid rgba(var(--color-primary-rgb), 0.2);
  padding: 0.6rem 1.2rem;
  border-radius: 8px;

  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-edit:hover {
  background: rgba(var(--color-primary-rgb), 0.05);
  border-color: var(--color-primary);
}

.btn-edit-blue {
  color: var(--color-secondary);
  border-color: rgba(var(--color-secondary-rgb), 0.2);
}

.btn-edit-blue:hover {
  background: rgba(var(--color-secondary-rgb), 0.05);
  border-color: var(--color-secondary);
}

.icon-sm {
  width: 16px;
  height: 16px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 2rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.security-item {
  grid-column: 1 / -1;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
}

.security-desc {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.info-label {
  font-size: 0.8rem;

  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-value {
  font-size: 1rem;

  color: #0f172a;
}

.security-hint {
  font-size: 0.85rem;
  color: #64748b;

}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: #ffffff;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  border-radius: 20px;
  padding: 2.5rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  position: relative;
  /* Basic animation reset for modals */
  opacity: 1;
  transform: none;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.modal-header h3 {
  font-size: 1.35rem;

  color: #000000;
  margin: 0;
}

.btn-close {
  background: #f1f5f9;
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-close:hover {
  background: #e2e8f0;
  color: #0f172a;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-size: 0.85rem;

  color: #475569;
}

.form-group input {
  width: 100%;
  padding: 0.9rem 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 0.95rem;
  color: #0f172a;
  outline: none;
  transition: all 0.2s ease;
  background: #f8fafc;
  /* Fond "plein" comme sur le login */
}

.form-group input:focus {
  background: #ffffff;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 4px rgba(var(--color-primary-rgb), 0.1);
}

.input-password-wrapper {
  position: relative;
  width: 100%;
}

.input-password-wrapper input {
  width: 100%;
  padding-right: 3.25rem;
}

.btn-toggle-eye {
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  transition: color 0.2s ease;
  z-index: 5;
}

.btn-toggle-eye:hover {
  color: var(--color-primary);
}

.error-msg {
  color: #ef4444;
  font-size: 0.85rem;

  margin: 0;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1rem;
}

.btn-cancel {
  background: transparent;
  border: 1px solid #cbd5e1;
  color: #475569;
  padding: 0.8rem 1.5rem;
  border-radius: 10px;

  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-cancel:hover {
  background: #f8fafc;
  border-color: #94a3b8;
}

.btn-save {
  background: var(--color-primary);
  color: #ffffff;
  border: none;
  padding: 0.8rem 1.5rem;
  border-radius: 10px;

  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-save:hover {
  filter: brightness(1.1);
  box-shadow: 0 4px 12px rgba(var(--color-primary-rgb), 0.2);
}

.btn-save-blue {
  background: var(--color-secondary);
}

.btn-save-blue:hover {
  box-shadow: 0 4px 12px rgba(var(--color-secondary-rgb), 0.2);
}

@media (max-width: 600px) {
  .info-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .security-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
}

/* Carte CV PDF */
.cv-card-icon {
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 0.75rem;
  background: rgba(10, 79, 65, 0.1);
  color: var(--color-primary);
  flex-shrink: 0;
}

.cv-status-tag {
  padding: 0.3rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
}

.cv-status-tag--active {
  background: rgba(10, 79, 65, 0.1);
  color: var(--color-primary);
}

.cv-status-tag--empty {
  background: #f1f5f9;
  color: #64748b;
}

.cv-current-box {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 1.25rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.875rem;
  background: #fafaf8;
}

.cv-pdf-badge {
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 3rem;
  border-radius: 0.625rem;
  background: #c85228;
  color: #ffffff;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  flex-shrink: 0;
}

.cv-pdf-badge--new {
  background: var(--color-primary);
}

.cv-dropzone {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 1.25rem 1.5rem;
  border: 1.5px dashed #cbd5e1;
  border-radius: 0.875rem;
  background: #ffffff;
  cursor: pointer;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.cv-dropzone:hover,
.cv-dropzone.is-dragover {
  border-color: var(--color-primary);
  background: rgba(10, 79, 65, 0.03);
}

.cv-upload-icon {
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.625rem;
  background: #f1f5f9;
  color: #334155;
  flex-shrink: 0;
}

.cv-action-view,
.cv-action-save,
.cv-action-delete,
.cv-action-ghost {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  height: 2.35rem;
  padding: 0 1rem;
  border-radius: 0.6rem;
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cv-action-view,
.cv-action-save {
  border: none;
  background: var(--color-primary);
  color: #ffffff;
  text-decoration: none;
}

.cv-action-view:hover,
.cv-action-save:hover:not(:disabled) {
  filter: brightness(1.1);
}

.cv-action-delete {
  border: 1px solid #fecaca;
  background: #fef2f2;
  color: #b91c1c;
}

.cv-action-delete:hover:not(:disabled) {
  background: #fee2e2;
  border-color: #f87171;
}

.cv-action-ghost {
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #475569;
}

.cv-action-ghost:hover:not(:disabled) {
  background: #f8fafc;
}
</style>
