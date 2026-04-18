import { useState, useCallback } from 'react';
import { usersApi } from '../services/usersApi';

const PAGINATION_DEFAULTS = {
	current_page: 1,
	last_page: 1,
	per_page: 15,
	total: 0,
	from: 0,
	to: 0,
};

/**
 * Hook para el listado paginado de usuarios.
 * Abstrae el estado de carga, datos y paginación de UsersList.
 *
 * @returns {{ users, setUsers, loading, pagination, fetchUsers }}
 */
export function useUsers () {
	const [users, setUsers] = useState([]);
	const [loading, setLoading] = useState(true);
	const [pagination, setPagination] = useState(PAGINATION_DEFAULTS);

	const fetchUsers = useCallback(async (page = 1, search = '', inactive = false) => {
		setLoading(true);
		try {
			const data = await usersApi.getList(page, search, inactive);
			setUsers(data.data);
			setPagination({
				current_page: data.current_page,
				last_page: data.last_page,
				per_page: data.per_page,
				total: data.total,
				from: data.from,
				to: data.to,
			});
		} catch (error) {
			if (import.meta.env.DEV) console.error('useUsers.fetchUsers:', error);
		} finally {
			setLoading(false);
		}
	}, []);

	return { users, setUsers, loading, pagination, fetchUsers };
}
