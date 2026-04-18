import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Componente de guardia para rutas de invitados (ej: Login).
 * Si el usuario ya está autenticado, redirige al Workspace.
 */
export default function GuestRoute ({ children }) {
	const { isAuthenticated, loading } = useAuth();

	if (loading) return null;

	if (isAuthenticated) {
		return <Navigate to="/workspace" replace />;
	}

	return children;
}
