import { createContext, useContext } from 'react';

/**
 * Context API para el módulo de Grupos.
 * Provee estado y acciones compartidas entre todos los subcomponentes.
 */
export const GruposContext = createContext();

/**
 * Hook para acceder al context de Grupos.
 * Debe usarse dentro de GruposApp.
 */
export const useGrupos = () => {
	const context = useContext(GruposContext);
	if (!context) {
		throw new Error('useGrupos debe usarse dentro de GruposApp');
	}
	return context;
};
