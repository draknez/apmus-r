/**
 * ========================================================================
 * HISTORIAL PARTOS - Observaciones e historial de cambios
 * ========================================================================
 * Componente desplegable que muestra:
 * - Izquierda: Observaciones con textarea para agregar nuevas
 * - Derecha: Historial de cambios del registro
 *
 * FUNCIONALIDADES:
 * - Sección desplegable/colapsable
 * - Carga de observaciones y historial desde backend
 * - Agregar nuevas observaciones
 * - Visualización de cambios históricos
 * - Diseño responsive en dos columnas
 */

import React, { useState, useEffect } from "react";
import { getAppPrefix } from "../../../utils/utilidades.js";

const prefix = getAppPrefix();

const CAMPO_LABELS = {
  pac_rut: "RUT",
  pac_name: "Primer nombre",
  pac_sec_name: "Segundo nombre",
  pac_last_name: "Apellido paterno",
  pac_sec_last_name: "Apellido materno",
  pac_fingreso: "Fecha de ingreso",
  pac_edad: "Edad",
  pac_pais_id: "Nacionalidad",
  pac_pueblo_o: "Pueblo originario",
  pac_its_vih: "Examen ITS/VIH",
  pac_region: "Región",
  pac_com_id: "Comuna",
  pac_dir: "Dirección",
  pac_prev: "Previsión",
  pac_ces: "CESFAM",
  pac_gestas_ant: "Embarazos previos",
  pac_cesareas_ant: "Partos previos",
  pac_emb_ant: "Embarazos previos",
  pac_partos_ant: "Partos previos",
  p_nro: "N° parto",
  p_ins: "Tipo de parto institucional",
  p_tip_gesta: "Tipo de gestación",
  p_fecha: "Fecha y hora parto",
  p_present: "Presentación",
  p_fet_vm: "Feto VM",
  p_tip_parto: "Tipo de parto",
  p_ces_ind: "Indicación cesárea",
  p_ces_tp: "Trabajo de parto cesárea",
  p_profx_ces: "Profilaxis cesárea",
  p_profx_tp_SGB: "Profilaxis TP SGB",
  p_induc: "Inducción",
  p_num_induc: "N° inducciones",
  p_num_tac: "N° tactos",
  p_rev_ins: "Revisión instrumental",
  p_prfx_rev_ins: "Profilaxis revisión instrumental",
  p_parto_ins: "Profilaxis parto instrumental",
  p_anest: "Anestesia intraparto",
  p_hor_anest: "Hora anestesia",
  p_analnofarm: "Analgesia no farmacológica",
  p_interr: "Interrupción",
  p_cau_interr: "Causa interrupción",
  p_acel: "Aceleración",
  p_anmio: "Amniotomía",
  p_gesta: "Gesta",
  p_para: "Para",
  p_ive: "IVE",
  p_causal: "Causal",
  p_compli: "Complicaciones inmediatas",
  p_otr_int: "Otras intervenciones",
  p_no_farm: "Manejo no farmacológico",
  p_perine: "Periné",
  p_pat_ter: "Patologías término embarazo",
  p_acm_pre: "Acompañamiento preparto",
  p_acm_par: "Acompañamiento parto",
  p_acompa: "Relación acompañante",
  p_continuidad: "Continuidad atención",
  p_rn_sx: "RN sexo",
  p_rn_pes: "RN peso",
  p_rn_tll: "RN talla",
  p_rn_edg: "RN edad gestacional",
  p_rn_edp: "RN edad pediátrica",
  p_rn_vivo: "RN vivo",
  p_rn_apeg: "RN tiempo apego",
  p_rn_noapeg: "RN causa no apego",
  p_apg1: "Apgar min 1",
  p_apg3: "Apgar min 3",
  p_apg5: "Apgar min 5",
  p_apg10: "Apgar min 10",
  p_resp_med: "Responsable médico",
  p_resp_alm: "Responsable alumno",
  p_resp_mtr: "Responsable matrona",
  p_resp_mtr_rn: "Matrona recién nacido",
  p_resp_ped: "Responsable pediatra",
  p_resp_anst: "Responsable anestesista",
};

function HistorialPartos({
  pacId,
  partoId = null,
  isOpen: initialOpen = false,
  showObs = true,
}) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [observaciones, setObservaciones] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [activePartoTabByGroup, setActivePartoTabByGroup] = useState({});
  const [newObservacion, setNewObservacion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen && pacId) {
      loadData();
    }
  }, [isOpen, pacId, partoId]);

  const loadData = async () => {
    try {
      setIsLoading(true);

      // Cargar observaciones
      const obsResponse = await fetch(
        `${prefix}/backnd/partos/${pacId}/observaciones`,
      );
      if (obsResponse.ok) {
        const obsData = await obsResponse.json();
        setObservaciones(obsData || []);
      }

      // Cargar historial
      const historialUrl = new URL(
        `${window.location.origin}${prefix}/backnd/partos/${pacId}/historial`,
      );
      if (partoId) {
        historialUrl.searchParams.set("parto_id", partoId);
      }

      const histResponse = await fetch(historialUrl.toString(), {
        headers: {
          Accept: "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
      });
      if (histResponse.ok) {
        const histData = await histResponse.json();
        setHistorial(histData || []);
      }
    } catch (err) {
      console.error("Error cargando datos:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveObservacion = async () => {
    if (!newObservacion.trim()) {
      alert("Por favor escribe una observación");
      return;
    }

    try {
      setIsSaving(true);
      const token = document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute("content");

      const response = await fetch(
        `${prefix}/backnd/partos/${pacId}/observaciones`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "X-CSRF-TOKEN": token,
            "X-Requested-With": "XMLHttpRequest",
          },
          body: JSON.stringify({ observacion: newObservacion }),
        },
      );

      if (!response.ok) {
        throw new Error("Error al guardar la observación");
      }

      // Recargar datos y limpiar textarea
      setNewObservacion("");
      await loadData();
    } catch (err) {
      console.error("Error guardando observación:", err);
      alert("Error al guardar la observación: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const toggleOpen = () => {
    setIsOpen(!isOpen);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleString("es-CL", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const historialAgrupado = historial.reduce((acc, item, index) => {
    const anterior = String(item.anterior ?? "").trim();
    const nuevo = String(item.nuevo ?? "").trim();
    if (anterior === nuevo) {
      return acc;
    }

    const key =
      item.lote_id || `${item.usuario || "Usuario"}|${item.fecha || ""}`;

    if (!acc[key]) {
      acc[key] = {
        key,
        usuario: item.usuario || "Usuario",
        fecha: item.fecha || null,
        cambios: [],
      };
    }

    acc[key].cambios.push({
      idx: index,
      tipo: item.tipo || null,
      parto_id: item.parto_id ?? null,
      parto_nro: item.parto_nro ?? null,
      campo: item.campo || "-",
      anterior,
      nuevo,
    });

    return acc;
  }, {});

  const gruposHistorial = Object.values(historialAgrupado).sort((a, b) => {
    return new Date(b.fecha || 0) - new Date(a.fecha || 0);
  });

  // Renderizar solo el contenido (sin botón toggle)
  if (!isOpen) return null;

  return (
    <div className="w-full bg-slate-50 dark:bg-slate-800 p-4 rounded-xl">
      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mx-auto mb-2"></div>
          <p className="text-slate-600 dark:text-slate-400 text-sm">
            Cargando...
          </p>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-4 ${showObs ? "md:grid-cols-2" : ""}`}
        >
          {/* Columna izquierda: OBSERVACIONES */}
          {showObs && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold">
                <span className="material-symbols-outlined text-emerald-500">
                  edit_note
                </span>
                <h3>OBSERVACIONES</h3>
              </div>

              {/* Textarea para nueva observación */}
              <div className="space-y-2">
                <textarea
                  value={newObservacion}
                  onChange={(e) => setNewObservacion(e.target.value)}
                  placeholder="Escribe una observación..."
                  className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                  rows="3"
                />
                <button
                  onClick={handleSaveObservacion}
                  disabled={isSaving || !newObservacion.trim()}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-400 disabled:cursor-not-allowed text-white rounded-md text-sm font-medium transition-colors"
                >
                  {isSaving ? "Guardando..." : "Agregar Observación"}
                </button>
              </div>

              {/* Lista de observaciones */}
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {observaciones.length === 0 ? (
                  <div className="text-center py-6 text-slate-500 dark:text-slate-400 text-sm bg-white dark:bg-slate-700 rounded-md border border-slate-200 dark:border-slate-600">
                    No hay observaciones aún
                  </div>
                ) : (
                  observaciones.map((obs, index) => (
                    <div
                      key={index}
                      className="p-3 bg-white dark:bg-slate-700 rounded-md border border-slate-200 dark:border-slate-600 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          {obs.usuario || "Usuario"}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {formatDate(obs.fecha)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {obs.texto || obs.observacion || ""}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Columna derecha: HISTORIAL */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold">
              <span className="material-symbols-outlined text-sky-500">
                history
              </span>
              <h3>HISTORIAL</h3>
            </div>

            {/* Lista de historial */}
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {historial.length === 0 ? (
                <div className="text-center py-8 text-slate-500 dark:text-slate-400 text-sm bg-white dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600">
                  <span className="material-symbols-outlined text-4xl mb-2 block text-slate-400">
                    schedule
                  </span>
                  Sin historial registrado
                </div>
              ) : (
                gruposHistorial.map((grupo) => (
                  <div
                    key={grupo.key}
                    className="p-3 bg-white dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                        {grupo.usuario}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {formatDate(grupo.fecha)}
                      </span>
                    </div>

                    {(() => {
                      const cambiosPaciente = grupo.cambios.filter(
                        (c) => c.tipo === "paciente" || c.parto_id === null,
                      );
                      const cambiosParto = grupo.cambios.filter(
                        (c) => c.tipo === "parto" || c.parto_id !== null,
                      );

                      const partosMap = cambiosParto.reduce((acc, cambio) => {
                        const key =
                          cambio.parto_id ??
                          `sin-id-${cambio.parto_nro || "x"}`;
                        if (!acc[key]) {
                          const etiqueta = cambio.parto_nro
                            ? `N° ${cambio.parto_nro}`
                            : cambio.parto_id
                              ? `Parto ${cambio.parto_id}`
                              : "Parto";

                          acc[key] = {
                            key,
                            label: etiqueta,
                            cambios: [],
                          };
                        }

                        acc[key].cambios.push(cambio);
                        return acc;
                      }, {});

                      const partosEntries = Object.values(partosMap);
                      const selectedPartoKey =
                        activePartoTabByGroup[grupo.key] ||
                        partosEntries[0]?.key;
                      const selectedParto =
                        partosEntries.find((p) => p.key === selectedPartoKey) ||
                        partosEntries[0] ||
                        null;

                      return (
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                          <div className="md:col-span-4 p-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/40">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
                              Paciente
                            </p>

                            {cambiosPaciente.length === 0 ? (
                              <p className="text-xs text-slate-400">
                                Sin cambios de paciente
                              </p>
                            ) : (
                              <div className="space-y-1.5">
                                {cambiosPaciente.map((cambio) => (
                                  <div
                                    key={`${grupo.key}-pac-${cambio.idx}`}
                                    className="text-xs text-slate-600 dark:text-slate-300"
                                  >
                                    <span className="font-medium text-slate-700 dark:text-slate-200">
                                      {CAMPO_LABELS[cambio.campo] ||
                                        cambio.campo}
                                      :
                                    </span>{" "}
                                    <span className="line-through text-red-600 dark:text-red-400">
                                      {cambio.anterior || "∅"}
                                    </span>
                                    <span className="mx-1 text-slate-400">
                                      →
                                    </span>
                                    <span className="text-emerald-600 dark:text-emerald-400">
                                      {cambio.nuevo || "∅"}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="md:col-span-8 p-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/40">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
                              Parto
                            </p>

                            {partosEntries.length > 0 && (
                              <div className="flex flex-wrap gap-1 mb-2">
                                {partosEntries.map((partoEntry) => (
                                  <button
                                    key={`${grupo.key}-tab-${partoEntry.key}`}
                                    type="button"
                                    onClick={() =>
                                      setActivePartoTabByGroup((prev) => ({
                                        ...prev,
                                        [grupo.key]: partoEntry.key,
                                      }))
                                    }
                                    className={`px-2 py-1 rounded text-xs border transition-colors ${
                                      selectedParto?.key === partoEntry.key
                                        ? "bg-emerald-500 border-emerald-500 text-white"
                                        : "bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600"
                                    }`}
                                  >
                                    {partoEntry.label}
                                  </button>
                                ))}
                              </div>
                            )}

                            {!selectedParto ? (
                              <p className="text-xs text-slate-400">
                                Sin cambios de parto
                              </p>
                            ) : (
                              <div className="space-y-1.5">
                                {selectedParto.cambios.map((cambio) => (
                                  <div
                                    key={`${grupo.key}-parto-${selectedParto.key}-${cambio.idx}`}
                                    className="text-xs text-slate-600 dark:text-slate-300"
                                  >
                                    <span className="font-medium text-slate-700 dark:text-slate-200">
                                      {CAMPO_LABELS[cambio.campo] ||
                                        cambio.campo}
                                      :
                                    </span>{" "}
                                    <span className="line-through text-red-600 dark:text-red-400">
                                      {cambio.anterior || "∅"}
                                    </span>
                                    <span className="mx-1 text-slate-400">
                                      →
                                    </span>
                                    <span className="text-emerald-600 dark:text-emerald-400">
                                      {cambio.nuevo || "∅"}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HistorialPartos;
