/**
 * VistaEliminacion - Vista formal de consulta de solicitud de eliminación
 *
 * Muestra toda la información de una solicitud en modo lectura para todos
 * los involucrados (prescriptor, jefe, pre-comité, comité).
 *
 * El panel de aprobación/rechazo solo aparece cuando corresponde al turno
 * del usuario actual según el flujo secuencial de aprobación.
 */
import { useState } from "react";
import { getAppPrefix } from "../../../utils/utilidades.js";
import ApprovalPanel from "../components/ApprovalPanel.jsx";
import RejectionAlert from "../components/RejectionAlert.jsx";
import EncabezadoSolicitud from "../components/EncabezadoSolicitud.jsx";

const VistaEliminacion = ({
  solicitud = null,
  motivosEliminacion = {},
  permisos = {},
}) => {
  const [solicitudData, setSolicitudData] = useState(solicitud);

  const rolAprobacion = permisos.rol_aprobacion ?? null;
  const estadoId = solicitudData?.estado_id ?? 1;

  // Mapear valores de motivos a sus etiquetas legibles
  const getMotivosLabels = () => {
    if (!solicitudData?.motivos?.length) return [];
    return solicitudData.motivos.map((val) => motivosEliminacion[val] ?? val);
  };

  const getGarantiaLabel = () => {
    const val = solicitudData?.garantia_ges;
    if (val === "1" || val === 1 || val === true) return "Sí";
    if (val === "0" || val === 0 || val === false) return "No";
    return null;
  };

  const handleApprovalSuccess = () => {
    window.location.href = getAppPrefix() + "/backnd/af";
  };

  // Línea de tiempo de aprobaciones con 3 niveles
  const renderAprobacionesTimeline = () => {
    const { jefe, precomite, comite } = solicitudData?.aprobaciones ?? {};

    const niveles = [
      {
        key: "jefe",
        label: "Jefe de Unidad",
        icon: "manage_accounts",
        data: jefe,
      },
      {
        key: "precomite",
        label: "Pre-Comité",
        icon: "groups",
        data: precomite,
      },
      { key: "comite", label: "Comité", icon: "verified", data: comite },
    ];

    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {niveles.map((nivel, index) => {
          const { data } = nivel;
          const decision = data?.decision;
          const isAprobado = decision === true;
          const isRechazado = decision === false;
          const isPendiente = !isAprobado && !isRechazado;

          const borderColor = isAprobado
            ? "border-emerald-300 dark:border-emerald-700"
            : isRechazado
              ? "border-red-300 dark:border-red-700"
              : "border-slate-200 dark:border-slate-700";

          const bgColor = isAprobado
            ? "bg-emerald-50 dark:bg-emerald-900/30"
            : isRechazado
              ? "bg-red-50 dark:bg-red-900/30"
              : "bg-slate-50 dark:bg-slate-800/50";

          const iconBg = isAprobado
            ? "bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400"
            : isRechazado
              ? "bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400"
              : "bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500";

          const statusIcon = isAprobado
            ? "check_circle"
            : isRechazado
              ? "cancel"
              : "pending_actions";

          const statusText = isAprobado
            ? "Aprobado"
            : isRechazado
              ? "Rechazado"
              : "Pendiente";

          return (
            <div
              key={nivel.key}
              className={`rounded-xl border ${borderColor} ${bgColor} p-4 flex flex-col gap-3`}
            >
              {/* Cabecera del nivel */}
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${iconBg}`}
                >
                  <span className="material-symbols-outlined text-xl">
                    {statusIcon}
                  </span>
                </div>
                <div>
                  <p className="font-size-10 font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    Nivel {index + 1}
                  </p>
                  <p className="font-semibold text-sm text-slate-700 dark:text-slate-200 leading-tight">
                    {nivel.label}
                  </p>
                </div>
                <span
                  className={`ml-auto font-size-10 font-bold px-2 py-0.5 rounded-full ${
                    isAprobado
                      ? "bg-emerald-200 dark:bg-emerald-800 text-emerald-700 dark:text-emerald-300"
                      : isRechazado
                        ? "bg-red-200 dark:bg-red-800 text-red-700 dark:text-red-300"
                        : "bg-slate-200 dark:bg-slate-700 text-slate-500"
                  }`}
                >
                  {statusText}
                </span>
              </div>

              {/* Datos del revisor */}
              {(data?.aprobador || data?.fecha) && (
                <div className="border-t border-slate-200 dark:border-slate-700 pt-3 space-y-1">
                  {data.aprobador && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-sm text-slate-400">
                        person
                      </span>
                      {data.aprobador}
                    </p>
                  )}
                  {data.fecha && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-sm text-slate-400">
                        schedule
                      </span>
                      {data.fecha}
                    </p>
                  )}
                </div>
              )}

              {/* Observaciones */}
              {data?.observaciones && (
                <div className="rounded-lg bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3">
                  <p className="font-size-10 font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Observaciones
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {data.observaciones}
                  </p>
                </div>
              )}

              {/* Placeholder si aún no hay acción */}
              {isPendiente && !data?.aprobador && (
                <p className="text-xs text-slate-400 dark:text-slate-500 italic">
                  Esperando revisión…
                </p>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  if (!solicitudData) {
    return (
      <div className="p-8 text-center text-slate-500 dark:text-slate-400">
        No se encontró la solicitud.
      </div>
    );
  }

  const archivos = solicitudData?.archivo_info
    ? Array.isArray(solicitudData.archivo_info)
      ? solicitudData.archivo_info
      : [solicitudData.archivo_info]
    : [];

  const motivosLabels = getMotivosLabels();
  const garantiaLabel = getGarantiaLabel();
  const prefix = getAppPrefix();

  const iconMap = {
    pdf: "picture_as_pdf",
    doc: "description",
    docx: "description",
    xls: "table_chart",
    xlsx: "table_chart",
    zip: "folder_zip",
    jpg: "image",
    jpeg: "image",
    png: "image",
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* ------------------------------------------------------------------ */}
      {/* CABECERA                                                             */}
      {/* ------------------------------------------------------------------ */}
      <EncabezadoSolicitud 
        titulo="Solicitud de Eliminación"
        subtitulo="Revisión del formulario presentado al Arsenal Farmacológico."
        backUrl={`${prefix}/backnd/af`}
        tipoLabel="Eliminación"
        tipoColorTw="red"
        numero={solicitudData.id}
        estado={solicitudData.estado}
        aprobaciones={solicitudData.aprobaciones}
      />

      {/* ------------------------------------------------------------------ */}
      {/* ALERTA DE RECHAZO                                                    */}
      {/* ------------------------------------------------------------------ */}
      <RejectionAlert
        aprobaciones={solicitudData?.aprobaciones ?? {}}
        estadoId={estadoId}
      />

      {/* ------------------------------------------------------------------ */}
      {/* CUERPO: INFORMACIÓN + DETALLES                                       */}
      {/* ------------------------------------------------------------------ */}
      <div className="grid grid-cols-3 gap-4">
        {/* Columna izquierda: Información (Solicitante + Medicamento) */}
        <div className="bg-white dark:bg-slate-800 rounded-lg overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700 col-span-1">
          <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex items-center gap-2">
            <span className="material-symbols-outlined text-slate-500 dark:text-slate-400 text-lg">
              info
            </span>
            <h3 className="font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">
              Información
            </h3>
          </div>
          
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-1 gap-3">
              <div>
                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 mb-0.5 uppercase tracking-wider">
                  Solicitante
                </p>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  {solicitudData.user?.name ?? "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 mb-0.5 uppercase tracking-wider">
                  Unidad
                </p>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  {solicitudData.unidad?.uni_nombre ?? "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">
                  Fecha de solicitud
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {solicitudData.created_at
                    ? new Date(solicitudData.created_at).toLocaleDateString(
                        "es-CL",
                        { day: "2-digit", month: "long", year: "numeric" }
                      )
                    : "—"}
                </p>
              </div>
            </div>

            <div>
              {solicitudData.medicamento ? (
                <div className="relative bg-slate-50 dark:bg-slate-900/50 rounded-md shadow overflow-hidden border border-red-100 dark:border-red-900/30">
                  <div className="px-2 py-2 border-b border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-900/20 flex items-center gap-2">
                    <span className="material-symbols-outlined text-red-500 dark:text-red-400 text-lg">
                      medication
                    </span>
                    <span className="text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-widest">
                      Medicamento a eliminar
                    </span>
                  </div>
                  <div className="p-3 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                    <div className="flex items-center gap-2 px-2 py-1 bg-white dark:bg-slate-800 rounded-md shadow-sm border border-slate-100 dark:border-slate-700">
                      <span className="material-symbols-outlined text-red-500 dark:text-red-400 text-xl shrink-0">
                        pill
                      </span>
                      <div>
                        <p className="font-bold text-slate-700 dark:text-white leading-tight">
                          {solicitudData.medicamento.nombre_generico}
                        </p>
                        {solicitudData.medicamento.dosis_presentacion && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {solicitudData.medicamento.dosis_presentacion}
                          </p>
                        )}
                      </div>
                    </div>
                      {solicitudData.medicamento.categoria && (
                        <span className="flex items-center gap-1 px-2 py-1 rounded-md bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 font-semibold text-xs">
                          <span className="material-symbols-outlined text-sm">
                            category
                          </span>
                          {solicitudData.medicamento.categoria}
                        </span>
                      )}
                      {solicitudData.medicamento.subcategoria && (
                        <span className="flex items-center gap-1 px-2 py-1 rounded-md bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-200 font-semibold text-xs border border-red-200 dark:border-red-800">
                          <span className="material-symbols-outlined text-sm">
                            label
                          </span>
                          {solicitudData.medicamento.subcategoria}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Sin información del medicamento.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Columna Derecha: Motivos + GES */}
        <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 col-span-2 space-y-4">
          
          <div className="space-y-3">
            <h4 className="font-semibold text-sm text-slate-700 dark:text-slate-200 flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-2">
              <span className="material-symbols-outlined text-slate-400">
                list_alt
              </span>
              Motivos de Eliminación
            </h4>
            <div className="pt-2">
              {motivosLabels.length > 0 ? (
                <ul className="space-y-2">
                  {motivosLabels.map((label, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-0.5 w-5 h-5 rounded-full bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-xs">
                          close
                        </span>
                      </span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {label}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-400 dark:text-slate-500 italic">
                  Sin motivos registrados.
                </p>
              )}
              {solicitudData.motivo_otros && (
                <div className="mt-4 p-3 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
                  <p className="font-size-10 font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Otros — especificado por el solicitante
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    {solicitudData.motivo_otros}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <h4 className="font-semibold text-sm text-slate-700 dark:text-slate-200 flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-2">
              <span className="material-symbols-outlined text-slate-400">
                health_and_safety
              </span>
              Garantía GES
            </h4>
            <div className="pt-2">
              {garantiaLabel !== null ? (
                <div className="flex items-center gap-3">
                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                      garantiaLabel === "Sí"
                        ? "bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400"
                        : "bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    <span className="material-symbols-outlined text-lg">
                      {garantiaLabel === "Sí" ? "check_circle" : "cancel"}
                    </span>
                  </span>
                  <div>
                    <p className="font-size-10 font-bold text-slate-400 uppercase tracking-wider">
                      ¿Corresponde a una garantía GES?
                    </p>
                    <p
                      className={`text-sm font-bold mt-0.5 ${
                        garantiaLabel === "Sí"
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {garantiaLabel}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-400 dark:text-slate-500 italic">
                  No especificado.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* ARCHIVOS (ancho completo)                                         */}
        {/* ---------------------------------------------------------------- */}
        <div className="col-span-3">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex items-center gap-2">
              <span className="material-symbols-outlined text-slate-400 text-lg">
                attach_file
              </span>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Archivos de Justificación
              </span>
              {archivos.length > 0 && (
                <span className="ml-auto px-2.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300">
                  {archivos.length} archivo{archivos.length !== 1 ? "s" : ""}
                </span>
              )}
            </div>
            <div className="p-4">
              {archivos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {archivos.map((file, idx) => {
                    const fileIcon =
                      iconMap[file.extension?.toLowerCase()] ?? "attach_file";
                    return (
                      <a
                        key={idx}
                        href={`${prefix}/docs/af_arch/${file.nombre_guardado}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 hover:border-sky-400 dark:hover:border-sky-600 hover:bg-sky-50 dark:hover:bg-sky-900/20 transition-all group"
                        title={`Descargar ${file.nombre_original}`}
                      >
                        <span className="material-symbols-outlined text-2xl text-slate-400 group-hover:text-sky-500 transition-colors shrink-0">
                          {fileIcon}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors">
                            {file.nombre_original}
                          </p>
                          <p className="font-size-10 text-slate-400 uppercase font-mono mt-0.5">
                            {file.extension}
                          </p>
                        </div>
                        <span className="material-symbols-outlined text-slate-400 group-hover:text-sky-500 text-sm shrink-0 transition-colors">
                          download
                        </span>
                      </a>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-slate-400 dark:text-slate-500 italic">
                  No se han adjuntado archivos de justificación.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* ESTADO DE APROBACIONES (ancho completo)                           */}
        {/* ---------------------------------------------------------------- */}
        <div className="col-span-3">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex items-center gap-2">
              <span className="material-symbols-outlined text-slate-400 text-lg">
                fact_check
              </span>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Estado de Aprobaciones
              </span>
            </div>
            <div className="p-4">{renderAprobacionesTimeline()}</div>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* PANEL DE APROBACIÓN / RECHAZO (condicional por turno)               */}
      {/* ------------------------------------------------------------------ */}
      {rolAprobacion && (
        <ApprovalPanel
          solicitudId={solicitudData.id}
          rol={rolAprobacion}
          onSuccess={handleApprovalSuccess}
        />
      )}
    </div>
  );
};

export default VistaEliminacion;
