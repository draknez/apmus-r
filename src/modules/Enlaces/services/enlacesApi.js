import { apiCall } from '../../../api/api';

const BASE = '/enl';

/**
 * Servicio centralizado para el módulo de Enlaces.
 * Todas las llamadas HTTP del módulo pasan por aquí.
 */
export const enlacesApi = {
	/** Listado paginado con filtros */
	getList: (page = 1, search = '', perPage = 15, inac = false) => {
		const params = { page, srch: search, per_page: perPage };
		if (inac) params.inac = 'on';
		const query = new URLSearchParams(params).toString();
		return apiCall(`${BASE}/api/list?${query}`);
	},

	/** Obtiene las categorías disponibles para el formulario */
	getCategories: () => apiCall(`${BASE}/api/categories`),

	/** Detalle de un enlace para edición */
	show: (id) => apiCall(`${BASE}/api/show/${id}`),

	/** Crea un nuevo enlace (JSON o FormData si hay ícono) */
	store: (data) => apiCall(`${BASE}/store`, 'POST', data),

	/** Actualiza un enlace (JSON o FormData con _method PATCH si hay ícono) */
	update: (id, data, usePatch = true) =>
		apiCall(`${BASE}/${id}`, usePatch ? 'PATCH' : 'POST', data),

	/** Elimina un enlace */
	destroy: (id) => apiCall(`${BASE}/${id}`, 'DELETE'),

	/** Activa o desactiva el estado de un enlace */
	toggleState: (id, state) => apiCall(`${BASE}/toggle_state`, 'POST', { id, state }),

	/** Obtiene las categorías con sus enlaces para la página de ordenamiento */
	getOrden: () => apiCall(`${BASE}/api/gestionar-orden`),

	/** Guarda el nuevo orden de categorías y enlaces */
	actualizarOrden: (payload) => apiCall(`${BASE}/actualizar-orden-masivo`, 'POST', payload),
};
