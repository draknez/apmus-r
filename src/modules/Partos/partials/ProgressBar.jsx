/**
 * ========================================================================
 * PROGRESS BAR - Barra de progreso de completitud de formulario
 * ========================================================================
 * Componente reutilizable que muestra el porcentaje de campos completados
 * de un registro de parto.
 *
 * FUNCIONALIDADES:
 * - Carga automática del progreso desde el backend
 * - Colores dinámicos según porcentaje (rojo < 50%, amarillo < 80%, verde >= 80%)
 * - Actualización en tiempo real
 * - Manejo de estados de carga y error
 */

import React, { useState, useEffect } from "react";
import { getAppPrefix } from "../../../utils/utilidades.js";

const prefix = getAppPrefix();
const CACHE_TTL_MS = 5 * 60 * 1000;

const getCacheKey = (pacId) => `partos.progress.${pacId}`;

const readProgressCache = (pacId) => {
  try {
    const raw = window.sessionStorage.getItem(getCacheKey(pacId));
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (typeof parsed?.pct !== "number" || typeof parsed?.ts !== "number") {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
};

const writeProgressCache = (pacId, pct) => {
  try {
    window.sessionStorage.setItem(
      getCacheKey(pacId),
      JSON.stringify({ pct, ts: Date.now() }),
    );
  } catch {
    // sin acción: cache best-effort
  }
};

function ProgressBar({ pacId }) {
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!pacId) {
      setIsLoading(false);
      return;
    }

    const cached = readProgressCache(pacId);
    const isFresh = cached && Date.now() - cached.ts < CACHE_TTL_MS;

    if (isFresh) {
      setProgress(cached.pct || 0);
      setIsLoading(false);
      setError(null);
      loadProgress(true, true);
      return;
    }

    loadProgress();
  }, [pacId]);

  useEffect(() => {
    const handleRecordUpdated = (e) => {
      const updatedPacId =
        e?.detail?.pac_id ?? e?.detail?.data?.pac_id ?? e?.detail?.paciente_id;

      if (!updatedPacId || Number(updatedPacId) !== Number(pacId)) {
        return;
      }

      loadProgress(true);
    };

    window.addEventListener("partos:record-updated", handleRecordUpdated);
    return () =>
      window.removeEventListener("partos:record-updated", handleRecordUpdated);
  }, [pacId]);

  const loadProgress = async (forceReload = false, silent = false) => {
    try {
      const cached = !forceReload ? readProgressCache(pacId) : null;
      if (cached) {
        setProgress(cached.pct || 0);
        if (!silent) {
          setIsLoading(false);
        }
      } else if (!silent) {
        setIsLoading(true);
      }

      setError(null);

      const response = await fetch(
        `${prefix}/backnd/partos/progressBar/${pacId}`,
      );

      if (!response.ok) {
        throw new Error("Error al cargar el progreso");
      }

      const data = await response.json();
      const pct = data.pct || 0;
      setProgress(pct);
      writeProgressCache(pacId, pct);
    } catch (err) {
      console.error("Error cargando progreso:", err);
      setError(err.message);
      const cached = readProgressCache(pacId);
      if (cached) {
        setProgress(cached.pct || 0);
        setError(null);
      } else {
        setProgress(0);
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  };

  // Determinar color según porcentaje (5 niveles)
  const getColorClass = () => {
    if (progress <= 20) return "bg-gradient-to-r from-red-600 to-red-500";
    if (progress <= 40) return "bg-gradient-to-r from-orange-600 to-orange-500";
    if (progress <= 60) return "bg-gradient-to-r from-yellow-500 to-yellow-400";
    if (progress <= 80) return "bg-gradient-to-r from-lime-500 to-lime-400";
    return "bg-gradient-to-r from-emerald-500 to-emerald-400";
  };

  // Obtener emoji según el progreso
  const getEmoji = () => {
    if (progress <= 20) return "😰";
    if (progress <= 40) return "😟";
    if (progress <= 60) return "😐";
    if (progress <= 80) return "🙂";
    return "🎉";
  };

  if (isLoading) {
    return (
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-lg h-6 overflow-hidden shadow-inner">
        <div className="h-6 bg-gradient-to-r from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-500 animate-pulse flex items-center justify-center">
          <span className="text-xs text-gray-600 dark:text-gray-300 font-bold">
            Cargando...
          </span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-lg h-6 overflow-hidden shadow-inner">
        <div className="h-6 bg-gradient-to-r from-red-200 to-red-300 dark:from-red-800 dark:to-red-700 flex items-center justify-center">
          <span className="text-xs text-red-700 dark:text-red-200 font-bold">
            ⚠️ Error
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-lg h-6 overflow-hidden shadow-inner border border-gray-300 dark:border-gray-600">
      <div
        className={`h-6 rounded-lg transition-all duration-500 ease-out flex items-center justify-center shadow-md ${getColorClass()}`}
        style={{ width: `${progress}%` }}
      >
        <span
          className="text-xs font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] flex items-center gap-1"
          style={{
            textShadow: "0 0 3px rgba(0,0,0,0.8), 0 1px 2px rgba(0,0,0,0.5)",
            minWidth: "40px",
            justifyContent: "center",
          }}
        >
          <span>{getEmoji()}</span>
          <span>{progress}%</span>
        </span>
      </div>
    </div>
  );
}

export default ProgressBar;
