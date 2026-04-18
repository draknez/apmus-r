/**
 * ========================================================================
 * OBS PARTOS - Observaciones de paciente
 * ========================================================================
 * Guarda observaciones en pac_obs (JSON) con usuario, texto y fecha.
 * Estructura: [{usuario, texto, fecha}, ...]
 */

import React, { useState, useEffect } from "react";
import { getAppPrefix } from "../../../utils/utilidades.js";

const prefix = getAppPrefix();

function ObsPartos({ pacId }) {
  const [observaciones, setObservaciones] = useState([]);
  const [nuevaObs, setNuevaObs] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (pacId) loadObservaciones();
  }, [pacId]);

  const loadObservaciones = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(
        `${prefix}/backnd/partos/${pacId}/observaciones`,
        {
          headers: {
            Accept: "application/json",
            "X-Requested-With": "XMLHttpRequest",
          },
        },
      );
      if (!res.ok) throw new Error();
      const data = await res.json();
      setObservaciones(Array.isArray(data) ? data : []);
    } catch {
      setObservaciones([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuardar = async () => {
    if (!nuevaObs.trim()) return;
    try {
      setIsSaving(true);
      const token = document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute("content");
      const res = await fetch(
        `${prefix}/backnd/partos/${pacId}/observaciones`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "X-CSRF-TOKEN": token,
            "X-Requested-With": "XMLHttpRequest",
          },
          body: JSON.stringify({ observacion: nuevaObs.trim() }),
        },
      );
      if (!res.ok) throw new Error();
      const data = await res.json();
      setObservaciones((prev) => [data.observacion, ...prev]);
      setNuevaObs("");
    } catch {
      alert("Error al guardar la observación");
    } finally {
      setIsSaving(false);
    }
  };

  const formatFecha = (fecha) => {
    if (!fecha) return "";
    return new Date(fecha).toLocaleString("es-CL", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="p-3 space-y-3">
      {/* Input nueva observación */}
      <div className="flex gap-2 items-stretch">
        <textarea
          value={nuevaObs}
          onChange={(e) => setNuevaObs(e.target.value)}
          placeholder="Escribe una observación..."
          rows={1}
          className="flex-1 p-2 text-sm border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 outline-none focus:ring-2 focus:ring-emerald-500 resize-none leading-5"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleGuardar();
            }
          }}
        />
        <button
          onClick={handleGuardar}
          disabled={isSaving || !nuevaObs.trim()}
          className="px-3 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-400 disabled:cursor-not-allowed text-white rounded-md text-sm font-medium transition-colors shrink-0"
        >
          <span className="material-symbols-outlined text-base leading-none">
            send
          </span>
        </button>
      </div>

      {/* Lista de observaciones */}
      {isLoading ? (
        <p className="text-xs text-slate-400 text-center py-2">Cargando...</p>
      ) : observaciones.length === 0 ? (
        <p className="text-xs text-slate-400 text-center py-2">
          No hay observaciones aún
        </p>
      ) : (
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {observaciones.map((obs, i) => (
            <div
              key={i}
              className="bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-md px-3 py-2"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 text-xs">
                  {obs.usuario}
                </span>
                <span className="text-xs text-slate-400">
                  {formatFecha(obs.fecha)}
                </span>
              </div>
              <p className="text-slate-700 dark:text-slate-200 text-xs leading-relaxed">
                {obs.texto}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ObsPartos;
