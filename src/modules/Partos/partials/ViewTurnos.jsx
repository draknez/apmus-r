import React, { useEffect, useState } from "react";
import { getAppPrefix } from "../../../utils/utilidades.js";

const prefix = getAppPrefix();

function Campo({ label, value }) {
  return (
    <div>
      <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">
        {label}
      </p>
      <p className="text-sm text-slate-700 dark:text-slate-200 break-words">
        {value || "-"}
      </p>
    </div>
  );
}

const formatLista = (value) => {
  if (Array.isArray(value)) {
    return value.filter((item) => String(item || "").trim() !== "").join(" | ");
  }
  const text = String(value || "").trim();
  if (!text) return "";
  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) {
      return parsed
        .filter((item) => String(item || "").trim() !== "")
        .join(" | ");
    }
  } catch {
    // mantener texto
  }
  return text;
};

function ViewTurnos() {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [turno, setTurno] = useState(null);

  useEffect(() => {
    const handleToggleView = async (event) => {
      const ptId = event?.detail?.ptId;
      if (!ptId) return;

      if (!isOpen) {
        setIsVisible(true);
        setIsOpen(true);
        await loadTurno(ptId);
        return;
      }

      closePanel();
    };

    window.addEventListener("turnos:toggle-view", handleToggleView);
    return () =>
      window.removeEventListener("turnos:toggle-view", handleToggleView);
  }, [isOpen]);

  const loadTurno = async (ptId) => {
    try {
      setIsLoading(true);
      const response = await fetch(`${prefix}/backnd/turnos/show/${ptId}`, {
        headers: {
          Accept: "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok || payload?.success === false) {
        throw new Error(payload?.message || "No se pudo cargar el turno.");
      }

      setTurno(payload?.data || null);
    } catch (error) {
      console.error("Error cargando turno:", error);
      setTurno(null);
    } finally {
      setIsLoading(false);
    }
  };

  const closePanel = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
      setIsClosing(false);
      setIsOpen(false);
      setTurno(null);
    }, 260);
  };

  if (!isVisible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-start justify-center transition-all duration-300 ${isClosing ? "opacity-0" : "opacity-100"}`}
    >
      <div className="absolute inset-0 bg-black/60" onClick={closePanel} />

      <div
        className={`relative z-10 w-full max-w-5xl mx-4 my-6 bg-slate-100 dark:bg-slate-900 rounded-xl shadow-2xl flex flex-col transition-all duration-300 ${isClosing ? "scale-95 opacity-0" : "scale-100 opacity-100"}`}
        style={{ maxHeight: "calc(100vh - 3rem)" }}
      >
        <div className="flex items-center justify-between px-5 py-3 bg-sky-500 dark:bg-sky-600 rounded-t-xl shrink-0">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-lg">
                visibility
              </span>
              Vista de Turno
            </h2>
            <p className="text-sky-100 text-xs mt-0.5">
              Detalle del turno y sus registros asociados
            </p>
          </div>
          <button
            type="button"
            onClick={closePanel}
            className="flex items-center gap-1 px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white rounded text-sm font-medium transition-colors"
          >
            <span className="material-symbols-outlined text-base">close</span>
            Cerrar
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-5 space-y-3">
          {isLoading && (
            <div className="text-center py-16">
              <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-sky-400 mb-3"></div>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                Cargando turno...
              </p>
            </div>
          )}

          {!isLoading && !turno && (
            <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700 text-sm text-slate-500 dark:text-slate-400">
              No se pudo cargar el turno.
            </div>
          )}

          {!isLoading && turno && (
            <>
              <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
                <h3 className="text-xs font-bold text-sky-600 dark:text-sky-400 uppercase tracking-wider mb-3">
                  Datos del turno
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Campo
                    label="Fecha Entrega Turno"
                    value={turno.pt_entrega_date}
                  />
                  <Campo label="Recive Turno" value={turno.pt_recibe_date} />
                  <Campo label="Entrega de turno" value={turno.pt_entrega} />
                  <Campo label="Recibe turno" value={turno.pt_recibe} />
                  <Campo
                    label="Traslados"
                    value={formatLista(turno.pt_traslados)}
                  />
                  <Campo
                    label="Fallecidos"
                    value={formatLista(turno.pt_fallecidos)}
                  />
                  <Campo
                    label="Eventos adversos"
                    value={formatLista(turno.pt_eventosad || turno.pt_evntosad)}
                  />
                  <Campo label="Glucómetro" value={turno.pt_glucometro} />
                  <Campo
                    label="Electrocardiograma"
                    value={turno.pt_elecardio}
                  />
                  <Campo label="Saturómetro" value={turno.pt_saturometro} />
                  <Campo label="Ultrasonido" value={turno.pt_ultrasonido} />
                  <Campo label="Cardiofet" value={turno.pt_cardiofet} />
                  <Campo label="Amnio" value={turno.pt_amnio} />
                  <Campo label="ECG" value={turno.pt_ecg} />
                  <Campo label="VDRL" value={turno.pt_vdrl} />
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
                <h3 className="text-xs font-bold text-sky-600 dark:text-sky-400 uppercase tracking-wider mb-3">
                  Detalles del turno
                </h3>

                {!Array.isArray(turno.detalles) ||
                turno.detalles.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Este turno no tiene detalles registrados.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {turno.detalles.map((detalle, index) => (
                      <div
                        key={detalle.td_id || index}
                        className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 p-3"
                      >
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-300 uppercase tracking-wide mb-2">
                          Detalle {index + 1}
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <Campo label="Sala" value={detalle.td_sala} />
                          <Campo label="Cama" value={detalle.td_cama} />
                          <Campo label="Nombre" value={detalle.td_nombre} />
                          <Campo label="Edad" value={detalle.td_edad} />
                          <Campo
                            label="Frecuencia"
                            value={formatLista(detalle.td_frec)}
                          />
                          <Campo label="Diagnóstico" value={detalle.td_diagn} />
                          <Campo label="Ecografía" value={detalle.td_eco} />
                          <Campo
                            label="Plan Exámenes Pendientes"
                            value={detalle.td_pep}
                          />
                          <Campo
                            label="Indicaciones"
                            value={detalle.td_indicaciones}
                          />
                          <Campo label="Horario" value={detalle.td_horario} />
                          <Campo label="Pautas" value={detalle.td_pautas} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ViewTurnos;
