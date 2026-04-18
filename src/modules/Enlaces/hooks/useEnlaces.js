import { useState, useCallback } from 'react';
import { enlacesApi } from '../services/enlacesApi';

const PAGINATION_DEFAULTS = {
	current_page: 1,
	last_page: 1,
	per_page: 15,
	total: 0,
	from: 0,
	to: 0,
};

/**
 * Hook para el listado paginado de enlaces.
 * Abstrae el estado de carga, datos y paginación de EnlacesList.
 *
 * @returns {{ enlaces, setEnlaces, loading, pagination, fetchEnlaces }}
 */
export function useEnlaces () {
	const [enlaces, setEnlaces] = useState([]);
	const [loading, setLoading] = useState(true);
	const [pagination, setPagination] = useState(PAGINATION_DEFAULTS);

	const fetchEnlaces = useCallback(async (page = 1, search = '', inac = false) => {
		setLoading(true);
		try {
			const data = await enlacesApi.getList(page, search, 15, inac);
			setEnlaces(data.data);
			setPagination({
				current_page: data.current_page,
				last_page: data.last_page,
				per_page: data.per_page,
				total: data.total,
				from: data.from,
				to: data.to,
			});
		} catch (err) {
			// Relanzar para que el componente maneje el toast/swal
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	return { enlaces, setEnlaces, loading, pagination, fetchEnlaces };
}
