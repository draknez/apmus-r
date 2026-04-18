import { useState, useCallback } from 'react';
import { gruposApi } from '../services/gruposApi';

/**
 * Hook para el listado de grupos.
 * Abstrae el estado de carga y datos de ListGrupos.
 *
 * @returns {{ grupos, setGrupos, loading, fetchGrupos }}
 */
export function useGruposList () {
	const [grupos, setGrupos] = useState([]);
	const [loading, setLoading] = useState(false);

	const fetchGrupos = useCallback(async (moduloContexto = null) => {
		setLoading(true);
		try {
			const data = await gruposApi.getList(moduloContexto);
			setGrupos(data);
		} catch (error) {
			if (import.meta.env.DEV) console.error('useGruposList.fetchGrupos:', error);
			throw error;
		} finally {
			setLoading(false);
		}
	}, []);

	return { grupos, setGrupos, loading, fetchGrupos };
}
