import { apiCall } from '../../../api/api';

const BASE = '/backnd/grp';

/**
 * Servicio centralizado para el módulo de Grupos.
 * Todas las llamadas HTTP del módulo pasan por aquí.
 */
export const gruposApi = {
	/** Listado de grupos, opcionalmente filtrado por módulo contexto */
	getList: (moduloContexto = null) => {
		const params = moduloContexto ? `?modulo=${moduloContexto}` : '';
		return apiCall(`${BASE}/list${params}`);
	},

	/** Crea un nuevo grupo */
	store: (data) => apiCall(`${BASE}/store`, 'POST', data),

	/** Actualiza un grupo existente */
	update: (id, data) => apiCall(`${BASE}/${id}/update`, 'PUT', data),

	/** Elimina un grupo */
	destroy: (id) => apiCall(`${BASE}/${id}`, 'DELETE'),

	/** Obtiene los usuarios asignados a un grupo */
	getUsuarios: (grupoId) => apiCall(`${BASE}/${grupoId}/usuarios`),

	/** Busca usuarios disponibles para agregar al grupo */
	buscarUsuarios: (grupoId, query) =>
		apiCall(`${BASE}/${grupoId}/buscar-usuarios?q=${encodeURIComponent(query)}`),

	/** Agrega un usuario al grupo */
	agregarUsuario: (grupoId, userId) =>
		apiCall(`${BASE}/${grupoId}/usuarios`, 'POST', { user_id: userId }),

	/** Remueve un usuario del grupo */
	removerUsuario: (grupoId, userId) =>
		apiCall(`${BASE}/${grupoId}/usuarios/${userId}`, 'DELETE'),
};
