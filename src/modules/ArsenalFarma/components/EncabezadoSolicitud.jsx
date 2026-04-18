import React from "react";
import PageTitle from "../../../components/ui/PageTitle.jsx";
import ApprovalBadges from "./ApprovalBadges.jsx";

export default function EncabezadoSolicitud({
  titulo,
  subtitulo,
  backUrl,
  tipoLabel,
  tipoColorTw = "slate",
  numero,
  estado,
  aprobaciones,
}) {
  return (
    <>
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          {backUrl && (
            <button
              type="button"
              onClick={() => (window.location.href = backUrl)}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors shadow-sm border border-slate-200 dark:border-slate-700"
              title="Volver atrás"
            >
              <span className="material-symbols-outlined text-2xl!">
                arrow_back
              </span>
            </button>
          )}
          <div>
            <PageTitle>{titulo}</PageTitle>
            {subtitulo && (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {subtitulo}
              </p>
            )}
          </div>
        </div>
      </div>
      
      {/* Barra de metadatos */}
      <div className="flex items-center justify-between gap-2 p-2 bg-slate-200 dark:bg-slate-800 rounded">
        {/* Tipo y número de solicitud */}
        <div className="w-full flex justify-center gap-2 p-2 bg-white dark:bg-slate-700 rounded items-center">
          <span className="dark:text-slate-100 font-semibold text-sm">
            Tipo
          </span>
          <div className="flex">
            <span
              className={`px-2 py-1 rounded-l-md bg-${tipoColorTw}-100 text-${tipoColorTw}-700 dark:bg-${tipoColorTw}-700/50 dark:text-${tipoColorTw}-300 uppercase text-xs font-bold flex items-center`}
            >
              {tipoLabel}
            </span>
            <span className="px-2 py-1 rounded-r-md font-bold bg-slate-200 text-slate-600 dark:bg-slate-600 dark:text-slate-300 text-sm flex items-center">
              N° {String(numero || "001").padStart(3, "0")}
            </span>
          </div>
        </div>
        {/* Estado */}
        <div className="w-full flex justify-center gap-2 p-2 bg-white dark:bg-slate-700 rounded items-center">
          <span className="dark:text-slate-100 font-semibold text-sm">
            Estado
          </span>
          <span
            className={`px-3 py-1 rounded-md text-xs font-bold text-white ${
              estado?.color_tw ? `bg-${estado.color_tw}-500` : "bg-slate-500"
            }`}
          >
            {estado?.nombre || "Borrador"}
          </span>
        </div>
        {/* Aprobaciones */}
        <div className="w-full flex justify-center gap-2 p-1 bg-white dark:bg-slate-700 rounded min-h-[40px] items-center">
          {aprobaciones && (
            <ApprovalBadges aprobaciones={aprobaciones} titulo={true} />
          )}
        </div>
      </div>
    </>
  );
}
