import { defineStore } from "pinia";

export interface Lien {
  id: string;
  instagram?: string;
  facebook?: string;
  x?: string;
  tiktok?: string;
  whatsapp?: string;
  linkedin?: string;
  show_instagram?: boolean;
  show_facebook?: boolean;
  show_x?: boolean;
  show_tiktok?: boolean;
  show_whatsapp?: boolean;
  show_linkedin?: boolean;
  stat_projets?: string;
  stat_clients?: string;
  stat_experts?: string;
  stat_satisfaction?: string;
  created_at: string;
  updated_at: string;
}

export const useLienStore = defineStore("lien", {
  state: () => ({
    lien: null as Lien | null,
    loading: false,
  }),

  actions: {
    async fetch() {
      const { $api } = useNuxtApp();
      this.loading = true;

      try {
        const res: any = await $api("/liens");
        if (res) {
          res.show_instagram = res.show_instagram !== undefined ? Boolean(Number(res.show_instagram)) : true;
          res.show_facebook = res.show_facebook !== undefined ? Boolean(Number(res.show_facebook)) : true;
          res.show_x = res.show_x !== undefined ? Boolean(Number(res.show_x)) : true;
          res.show_tiktok = res.show_tiktok !== undefined ? Boolean(Number(res.show_tiktok)) : true;
          res.show_whatsapp = res.show_whatsapp !== undefined ? Boolean(Number(res.show_whatsapp)) : true;
          res.show_linkedin = res.show_linkedin !== undefined ? Boolean(Number(res.show_linkedin)) : true;
        }
        this.lien = res;
        return res;
      } catch (error: any) {
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async update(data: any) {
      const { $api } = useNuxtApp();
      this.loading = true;

      try {
        const res: any = await $api(`/liens`, {
          method: "PUT",
          body: data,
        });

        this.lien = res;
        return res;
      } catch (error: any) {
        throw error;
      } finally {
        this.loading = false;
      }
    },
  },
});
