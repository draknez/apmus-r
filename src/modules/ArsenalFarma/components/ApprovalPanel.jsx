import { useState } from 'react';
import { apiCall } from '../../../api/api.js';

/**
 * ApprovalPanel - Panel para aprobar o rechazar solicitudes
 * 
 * Se muestra dentro del formulario cuando el usuario tiene permiso de aprobar.
 * Las observaciones son obligatorias al rechazar.
 * 
 * Props:
 * - solicitudId: ID de la solicitud
 * - rol: 'jefe' | 'precomite' | 'comite'
 * - onSuccess: callback cuando se completa la acción
 * - disabled: si el panel está deshabilitado
 */
export default function ApprovalPanel({
  solicitudId,
  rol,
  onSuccess,
  disabled = false,
}) {
  const [observaciones, setObservaciones] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showConfirm, setShowConfirm] = useState(null); // 'aprobar' | 'rechazar' | null

  const rolLabels = {
    jefe: 'Jefe de Unidad',
    precomite: 'Pre-Comité',
    comite: 'Comité',
  };

  const handleAction = async (decision) => {
    // Si es rechazo, validar observaciones
    if (!decision && observaciones.trim().length < 10) {
      setError('Debe proporcionar un motivo de rechazo (mínimo 10 caracteres)');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiCall(`/backnd/af/${solicitudId}/aprobar-rechazar`, 'POST', {
        decision,
        observaciones: observaciones.trim(),
        rol,
      });

      if (response.success) {
        setShowConfirm(null);
        setObservaciones('');
        if (onSuccess) {
          onSuccess(response);
        }
      } else {
        setError(response.message || 'Error al procesar la solicitud');
      }
    } catch (err) {
      console.error('Error en aprobación:', err);
      setError(err.message || 'Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  if (disabled) {
    return null;
  }

  return (
    <div className="mt-6 p-4 border-2 border-dashed border-blue-300 dark:border-blue-700 rounded-lg bg-blue-50 dark:bg-blue-900/20">
      <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-3 flex items-center gap-2">
        <span className="material-symbols-outlined">gavel</span>
        Panel de Revisión - {rolLabels[rol]}
      </h3>

      {/* Textarea para observaciones */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Observaciones {showConfirm === 'rechazar' && <span className="text-red-500">*</span>}
        </label>
        <textarea
          value={observaciones}
          onChange={(e) => setObservaciones(e.target.value)}
          placeholder={showConfirm === 'rechazar'
            ? 'Motivo del rechazo (obligatorio, mínimo 10 caracteres)...'
            : 'Observaciones opcionales...'}
          rows={3}
          className={`w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white transition-colors
            ${showConfirm === 'rechazar' && observaciones.length < 10
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
              : 'border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-blue-500'
            }`}
          disabled={loading}
        />
        {showConfirm === 'rechazar' && observaciones.length < 10 && (
          <p className="text-sm text-red-500 mt-1">
            Faltan {10 - observaciones.length} caracteres mínimos
          </p>
        )}
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 rounded text-red-700 dark:text-red-300 text-sm">
          {error}
        </div>
      )}

      {/* Botones de acción */}
      {!showConfirm ? (
        <div className="flex gap-3">
          <button
            onClick={() => setShowConfirm('aprobar')}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            <span className="material-symbols-outlined">check_circle</span>
            Aprobar
          </button>
          <button
            onClick={() => setShowConfirm('rechazar')}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            <span className="material-symbols-outlined">cancel</span>
            Rechazar
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {showConfirm === 'aprobar'
              ? '¿Confirma que desea APROBAR esta solicitud?'
              : '¿Confirma que desea RECHAZAR esta solicitud?'}
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => handleAction(showConfirm === 'aprobar')}
              disabled={loading || (showConfirm === 'rechazar' && observaciones.length < 10)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 text-white rounded-lg font-medium transition-colors disabled:opacity-50
                ${showConfirm === 'aprobar' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}
            >
              {loading ? (
                <span className="material-symbols-outlined animate-spin">sync</span>
              ) : (
                <span className="material-symbols-outlined">
                  {showConfirm === 'aprobar' ? 'check' : 'close'}
                </span>
              )}
              Confirmar {showConfirm === 'aprobar' ? 'Aprobación' : 'Rechazo'}
            </button>
            <button
              onClick={() => {
                setShowConfirm(null);
                setError(null);
              }}
              disabled={loading}
              className="px-4 py-2 bg-gray-300 hover:bg-gray-400 dark:bg-gray-600 dark:hover:bg-gray-500 text-gray-800 dark:text-white rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
