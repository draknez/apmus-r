/**
 * RejectionAlert - Alerta visual para mostrar mensaje de rechazo
 * 
 * Se muestra al prescriptor cuando su solicitud ha sido rechazada,
 * mostrando quién rechazó, cuándo y el motivo.
 * 
 * Props:
 * - aprobaciones: objeto con info de jefe, precomite, comite
 * - estadoId: estado actual de la solicitud
 */
export default function RejectionAlert({ aprobaciones = {}, estadoId }) {
  // Solo mostrar si está en estado Rechazada (6)
  if (estadoId !== 6) {
    return null;
  }

  // Encontrar quién rechazó (el último que tenga decision = false)
  const rechazos = [];

  if (aprobaciones.jefe?.decision === false) {
    rechazos.push({
      nivel: 'Jefe de Unidad',
      aprobador: aprobaciones.jefe.aprobador,
      fecha: aprobaciones.jefe.fecha,
      observaciones: aprobaciones.jefe.observaciones,
    });
  }

  if (aprobaciones.precomite?.decision === false) {
    rechazos.push({
      nivel: 'Pre-Comité',
      aprobador: aprobaciones.precomite.aprobador,
      fecha: aprobaciones.precomite.fecha,
      observaciones: aprobaciones.precomite.observaciones,
    });
  }

  if (aprobaciones.comite?.decision === false) {
    rechazos.push({
      nivel: 'Comité',
      aprobador: aprobaciones.comite.aprobador,
      fecha: aprobaciones.comite.fecha,
      observaciones: aprobaciones.comite.observaciones,
    });
  }

  // Si no hay rechazos registrados, no mostrar
  if (rechazos.length === 0) {
    return null;
  }

  // Mostrar el último rechazo (el más relevante)
  const ultimoRechazo = rechazos[rechazos.length - 1];

  return (
    <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-md shadow-md">
      <div className="flex items-start gap-3">
        <span className="material-symbols-outlined text-red-500 text-2xl mt-0.5">
          error
        </span>
        <div className="flex-1">
          <h4 className="font-semibold text-red-700 dark:text-red-400">
            Solicitud Rechazada
          </h4>

          <p className="text-sm text-gray-600 dark:text-gray-400">
            Rechazada por <strong>{ultimoRechazo.nivel}</strong>
            {ultimoRechazo.aprobador && ` (${ultimoRechazo.aprobador})`}
            {ultimoRechazo.fecha && ` el ${ultimoRechazo.fecha}`}
          </p>

          {ultimoRechazo.observaciones && (
            <div className="mt-3 p-3 bg-white dark:bg-gray-800 rounded inset-shadow-sm">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Motivo del rechazo:
              </p>
              <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
                {ultimoRechazo.observaciones}
              </p>
            </div>
          )}

          <p className="mt-3 text-sm text-blue-600 dark:text-blue-400">
            <span className="material-symbols-outlined text-sm align-middle mr-1">info</span>
            Puedes corregir tu solicitud y reenviarla, o eliminarla si ya no es necesaria.
          </p>
        </div>
      </div>
    </div>
  );
}
