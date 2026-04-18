import { useState, useEffect, useCallback } from 'react';
import { apiCall } from '../../../api/api.js';

/**
 * Hook para obtener y cachear el contexto del usuario en Arsenal Farma
 * 
 * Proporciona información sobre:
 * - puede_crear: si puede crear solicitudes (prescriptor)
 * - puede_aprobar_jefe: si puede aprobar como jefe
 * - en_precomite: si pertenece al Pre-Comité
 * - en_comite: si pertenece al Comité
 * - es_presidente_precomite: si es presidente del Pre-Comité
 * - es_presidente_comite: si es presidente del Comité
 * - ver_todas_unidades: si puede ver todas las unidades
 */
export const useUserContext = () => {
  const [context, setContext] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchContext = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiCall('/backnd/af/user-context');
      setContext(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching user context:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContext();
  }, [fetchContext]);

  // Helpers para facilitar el uso
  const helpers = context ? {
    // Permisos básicos
    puedeCrear: context.puede_crear,
    puedeAprobarJefe: context.puede_aprobar_jefe,
    enPrecomite: context.en_precomite,
    enComite: context.en_comite,

    // Presidente
    esPresidentePrecomite: context.es_presidente_precomite,
    esPresidenteComite: context.es_presidente_comite,

    // Visibilidad
    verTodasUnidades: context.ver_todas_unidades,

    // Info usuario
    userId: context.user_id,
    unidadId: context.unidad_id,
    gruposAf: context.grupos_af || [],

    // Helpers derivados
    tieneRolAprobador: context.puede_aprobar_jefe || context.en_precomite || context.en_comite,
    esPresidente: context.es_presidente_precomite || context.es_presidente_comite,
  } : {};

  return {
    context,
    loading,
    error,
    refetch: fetchContext,
    ...helpers,
  };
};

export default useUserContext;
