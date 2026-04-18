import { apiCall } from '../../../api/api';

const BASE = '/backnd/funcionarios';

/**
 * Servicio centralizado para el módulo de Usuarios.
 * Todas las llamadas HTTP del módulo pasan por aquí.
 */
export const usersApi = {
  /** Listado paginado con filtros */
  getList: (page = 1, search = '', inactive = false, perPage = 15) => {
    const params = new URLSearchParams({ page, srch: search, inactive, per_page: perPage });
    return apiCall(`${BASE}/api/list?${params}`);
  },

  /** Metadatos para el formulario (unidades, roles, pisos, etc.) */
  getFormData: () => apiCall(`${BASE}/api/form-data`),

  /** Detalle de un usuario para edición */
  show: (id) => apiCall(`${BASE}/api/show/${id}`),

  /** Busca un funcionario existente por RUT (autocompletado en create) */
  buscarPorRut: (rut) => apiCall(`${BASE}/buscar-usuario?rut=${rut}`),

  /** Crea un nuevo funcionario */
  store: (payload) => apiCall(`${BASE}/store`, 'POST', payload),

  /** Actualiza un funcionario existente */
  update: (id, payload) => apiCall(`${BASE}/${id}`, 'PATCH', payload),

  /** Elimina un funcionario */
  destroy: (id) => apiCall(`${BASE}/${id}`, 'DELETE'),

  /** Activa o desactiva el estado del usuario */
  toggleState: (id, state) => apiCall(`${BASE}/toggle_state`, 'POST', { id, state }),

  /** Activa o desactiva la marca de capacitación */
  toggleStateCap: (id, state) => apiCall(`${BASE}/toggle_state_cap`, 'POST', { id, state }),

  /** Desvincula un usuario de su unidad */
  unlinkUnit: (id) => apiCall(`${BASE}/unlink-unit/${id}`, 'PATCH'),

  /** Carga datos para el editor masivo de roles */
  getMassEdit: (page = 1, search = '') =>
    apiCall(`${BASE}/mass-edit?page=${page}&srch=${search}&per_page=10`),

  /** Guarda los cambios masivos de roles */
  massUpdate: (assignments) => apiCall(`${BASE}/mass-update`, 'POST', { assignments }),
};
