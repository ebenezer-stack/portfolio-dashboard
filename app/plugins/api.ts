import { useAuthStore } from "~~/stores/auth";

export default defineNuxtPlugin(() => {
	const auth = useAuthStore();
	const isLocal = import.meta.env.VITE_IS_LOCAL === 'true';
	const baseURL = isLocal
		? import.meta.env.VITE_API_DEV_URL || ''
		: import.meta.env.VITE_APP_PROD_URL || '';

	const api = $fetch.create({
		baseURL,
		headers: {
			Accept: "application/json",
		},

		onRequest({ options }) {
			if (!auth.token && process.client) {
				auth.init();
			}

			if (auth.token) {
				// Utiliser new Headers() pour gérer correctement les instances
				// Headers (cas FormData) et les objets plats
				const headers = new Headers(options.headers as HeadersInit | undefined);
				headers.set('Authorization', `Bearer ${auth.token}`);
				headers.set('Accept', 'application/json');
				options.headers = headers;
			}
		},

		onResponseError({ response }) {
			if (response.status === 401) {
				// juste nettoyer le token
				auth.token = null;
				auth.user = null;

				if (process.client) {
					localStorage.removeItem("mapko-token");
					localStorage.removeItem("user");
				}

				// IMPORTANT : relancer l'erreur
				throw response._data;
			}

			throw response._data;
		},
	});

	return {
		provide: {
			api,
		},
	};
});
