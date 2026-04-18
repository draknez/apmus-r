/**
 * ========================================================================
 * VIEW PARTOS - Vista de solo lectura de registros de partos
 * ========================================================================
 * Muestra todos los campos del registro en modo lectura (plantilla).
 * Se activa con el botón "ojito" en el listado.
 *
 * FUNCIONALIDADES:
 * - Vista completa de datos de la madre
 * - Vista de datos del parto con pestañas por parto
 * - Solo lectura, sin formularios
 * - Animación de apertura/cierre
 * - Oculta la tabla al abrirse (igual que EditPartos)
 */

import React, { useState, useEffect } from "react";
import { getAppPrefix } from "../../../utils/utilidades.js";

const prefix = getAppPrefix();

// ---- Componente auxiliar: campo de solo lectura ----
function Campo({ label, value, full = false, empty = "—" }) {
  return (
    <div className={full ? "col-span-full" : ""}>
      <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">
        {label}
      </p>
      <p className="text-sm text-slate-800 dark:text-slate-200 font-medium break-words">
        {value || empty}
      </p>
    </div>
  );
}

// ---- Componente auxiliar: badge Si/No ----
function Badge({ value }) {
  const yes = value === "Si" || value === "SI" || value === "Sí";
  return (
    <span
      className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${
        yes
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
          : "bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400"
      }`}
    >
      {value || "—"}
    </span>
  );
}

// ---- Componente auxiliar: lista de etiquetas ----
function TagList({ values, empty = "—" }) {
  if (!Array.isArray(values) || values.length === 0) {
    return (
      <span className="text-sm text-slate-400 dark:text-slate-500">
        {empty}
      </span>
    );
  }
  return (
    <div className="flex flex-wrap gap-1 mt-0.5">
      {values.map((v, i) => (
        <span
          key={i}
          className="inline-block px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium"
        >
          {v}
        </span>
      ))}
    </div>
  );
}

const parseCommaList = (value) => {
  if (!value) return [];
  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item !== "");
};

const ITS_TABLA_CONFIG = [
  {
    key: "HEPATITIS B",
    casillas: 1,
  },
  {
    key: "VIH",
    casillas: 2,
  },
  {
    key: "CHAGAS",
    casillas: 1,
  },
  {
    key: "SGB",
    casillas: 1,
  },
  {
    key: "VDRL",
    casillas: 4,
  },
];

const ITS_MAX_CASILLAS = 4;

const normalizeItsEntry = (entry) => {
  if (!entry) {
    return { resultado: "", fecha: "" };
  }

  if (typeof entry === "string") {
    return { resultado: entry, fecha: "" };
  }

  if (typeof entry === "object") {
    return {
      resultado: entry.resultado ?? "",
      fecha: entry.fecha ?? "",
    };
  }

  return { resultado: "", fecha: "" };
};

const normalizeItsTabla = (value) => {
  if (!value) {
    return ITS_TABLA_CONFIG.reduce((acc, examen) => {
      acc[examen.key] = Array.from({ length: examen.casillas }, () => ({
        resultado: "",
        fecha: "",
      }));
      return acc;
    }, {});
  }

  let raw = value;
  if (typeof value === "string") {
    try {
      raw = JSON.parse(value);
    } catch (e) {
      console.error("Error parsing pac_exam_resultados:", e);
      raw = {};
    }
  }

  return ITS_TABLA_CONFIG.reduce((acc, examen) => {
    const entries = Array.isArray(raw?.[examen.key]) ? raw[examen.key] : [];
    acc[examen.key] = Array.from({ length: examen.casillas }, (_, i) =>
      normalizeItsEntry(entries[i]),
    );
    return acc;
  }, {});
};

// ---- Componente auxiliar: sección con título ----
function Seccion({ titulo, children, cols = 4 }) {
  return (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-md">
      <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3 border-b border-slate-100 dark:border-slate-700 pb-1">
        {titulo}
      </h3>
      <div className={`grid grid-cols-1 md:grid-cols-${cols} gap-3`}>
        {children}
      </div>
    </div>
  );
}

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================
function ViewPartos() {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [pacData, setPacData] = useState(null);
  const [partos, setPartos] = useState([]);
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  // ---- Listener del evento "ojito" ----
  useEffect(() => {
    const handleToggleView = async (e) => {
      const pacId = e.detail?.pacId;

      if (!isOpen && pacId) {
        setIsVisible(true);
        setIsOpen(true);
        await loadPacienteData(pacId);
      } else {
        cerrar();
      }
    };

    window.addEventListener("partos:toggle-view", handleToggleView);
    return () =>
      window.removeEventListener("partos:toggle-view", handleToggleView);
  }, [isOpen]);

  // ---- Ocultar / mostrar la tabla ---- (no aplica en modo overlay)
  // La vista flotante no oculta la tabla, se superpone encima

  // ---- Cerrar panel ----
  const cerrar = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
      setIsClosing(false);
      setIsOpen(false);
      setPacData(null);
      setPartos([]);
      setActiveTabIndex(0);
    }, 300);
  };

  // ---- Cargar datos del paciente ----
  const loadPacienteData = async (pacId) => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `${prefix}/backnd/partos/ajax/paciente/${pacId}`,
      );
      if (!response.ok) throw new Error("Error al cargar datos del paciente");

      const data = await response.json();

      setPacData({
        pac_rut: data.pac_rut || "",
        pac_name: data.pac_name || "",
        pac_sec_name: data.pac_sec_name || "",
        pac_last_name: data.pac_last_name || "",
        pac_sec_last_name: data.pac_sec_last_name || "",
        pac_fingreso: data.pac_fingreso || "",
        pac_edad: data.pac_edad || "",
        pac_pais_nombre: data.pais?.pais_nombre || data.pac_pais_id || "",
        pac_pueblo_o: data.pac_pueblo_o || "",
        pac_its_vih: parseCommaList(data.pac_its_vih),
        pac_exam_resultados: normalizeItsTabla(data.pac_exam_resultados),
        pac_prev: data.pac_prev || "",
        pac_dir: data.pac_dir || "",
        pac_region_nombre: data.region?.reg_nombre || "",
        pac_com_nombre: data.comuna?.com_nombre || "",
        pac_ces_nombre: data.pac_ces || "",
        pac_emb_ant: data.pac_emb_ant || "",
        pac_partos_ant: data.pac_partos_ant || "",
      });

      if (data.partos && data.partos.length > 0) {
        const loadedPartos = data.partos.map((p) => {
          // resolver texto libre de p_no_farm
          const noFarmArr = parseCommaList(p.p_no_farm);
          const noFarmLibreEntry = noFarmArr.find((v) =>
            v.startsWith("OTRO : "),
          );
          const noFarmLibre = noFarmLibreEntry
            ? noFarmLibreEntry.replace("OTRO : ", "")
            : "";

          // resolver texto libre de p_otr_int
          const otrIntArr = parseCommaList(p.p_otr_int);
          const otrIntLibreEntry = otrIntArr.find((s) =>
            s.startsWith("OTRA : "),
          );
          const otrIntLibre = otrIntLibreEntry
            ? otrIntLibreEntry.replace("OTRA : ", "")
            : "";

          // resolver texto libre de p_analnofarm
          const analnoFarmArr = parseCommaList(p.p_analnofarm);
          const analnoFarmLibreEntry = analnoFarmArr.find((v) =>
            v.startsWith("OTRO : "),
          );
          const analnoFarmLibre = analnoFarmLibreEntry
            ? analnoFarmLibreEntry.replace("OTRO : ", "")
            : "";

          return {
            p_id: p.p_id,
            p_tipodoc: p.p_tipodoc || "",
            p_nro: p.p_nro || "",
            p_cesf: p.p_cesf || "",
            p_ins: p.p_ins || "",
            p_tip_gesta: p.p_tip_gesta || "",
            p_fecha: p.p_fecha || p.p_fecha_hora || "",
            p_present: parseCommaList(p.p_present),
            p_fet_vm: p.p_fet_vm || "",
            p_tip_parto: p.p_tip_parto || "",
            p_ces_ind: p.p_ces_ind || "",
            p_ces_tp: p.p_ces_tp || "",
            p_profx_ces: p.p_profx_ces || "",
            p_profx_tp_SGB: p.p_profx_tp_SGB || "",
            p_ces_nrocontroles: p.p_ces_nrocontroles || "",
            p_ces_sin_control:
              p.p_ces_nrocontroles === null || p.p_ces_nrocontroles === "",
            p_induc: p.p_induc || "",
            p_num_induc: p.p_num_induc || "",
            p_num_tactos: p.p_num_tac || "",
            p_rev_ins: p.p_rev_ins || "",
            p_prfx_rev_ins: p.p_prfx_rev_ins || "",
            p_parto_ins: p.p_parto_ins || "",
            p_anest_intra: p.p_anest || "",
            p_hora_anest: p.p_hor_anest || "",
            p_analnofarm: analnoFarmArr.map((v) =>
              v.startsWith("OTRO : ") ? `OTRO: ${analnoFarmLibre}` : v,
            ),
            p_interr: p.p_interr || "",
            p_causa_interr: p.p_cau_interr || "",
            p_acel: p.p_acel || "",
            p_anmio: p.p_anmio || "",
            p_gesta: p.p_gesta || "",
            p_para: p.p_para || "",
            p_ive: p.p_ive || "",
            p_causal: p.p_causal || "",
            p_compl_inm: p.p_compli
              ? p.p_compli.split(",").filter((s) => s)
              : [],
            p_otr_int: otrIntArr.map((v) =>
              v.startsWith("OTRA : ") ? `OTRA: ${otrIntLibre}` : v,
            ),
            p_otr_int_libre: otrIntLibre,
            p_acm_pre: p.p_acm_pre || "",
            p_acm_par: p.p_acm_par || "",
            p_acm_relacion: p.p_acompa || "",
            p_continuidad: p.p_continuidad || "",
            p_no_farm: noFarmArr.map((v) =>
              v.startsWith("OTRO : ") ? `OTRO: ${noFarmLibre}` : v,
            ),
            p_no_farm_libre: noFarmLibre,
            p_perine: p.p_perine ? p.p_perine.split(",").filter((s) => s) : [],
            p_pat_ter: p.p_pat_ter
              ? p.p_pat_ter.split(",").filter((s) => s)
              : [],
            p_rn_sexo: p.p_rn_sx || "",
            p_rn_peso: p.p_rn_pes || "",
            p_rn_talla: p.p_rn_tll || "",
            p_rn_edad_gest: p.p_rn_edg || "",
            p_rn_edad_ped: p.p_rn_edp || "",
            p_rn_vivo: p.p_rn_vivo || "",
            p_rn_tiempo_apego: p.p_rn_apeg || "",
            p_rn_causa_no_apego: p.p_rn_noapeg || "",
            p_apgar_min1: p.p_apg1 || "",
            p_apgar_min3: p.p_apg3 || "",
            p_apgar_min5: p.p_apg5 || "",
            p_apgar_min10: p.p_apg10 || "",
            p_resp_medico: p.p_resp_med || "",
            p_resp_alumno: p.p_resp_alm || "",
            p_resp_matrona: p.p_resp_mtr || "",
            p_resp_matrona_rn: p.p_resp_mtr_rn || "",
            p_resp_pediatra: p.p_resp_ped || "",
            p_resp_anestesista: p.p_resp_anst || "",
          };
        });
        setPartos(loadedPartos);
        setActiveTabIndex(0);
      } else {
        setPartos([]);
      }
    } catch (error) {
      console.error("Error cargando datos del paciente (view):", error);
    } finally {
      setIsLoading(false);
    }
  };

  // ---- Render ----
  if (!isVisible) return null;

  const p = partos[activeTabIndex] || null;

  return (
    /* ── Overlay ── */
    <div
      className={`fixed inset-0 z-50 flex items-start justify-center transition-all duration-300 ${
        isClosing ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Fondo oscuro */}
      <div className="absolute inset-0 bg-black/60" onClick={cerrar} />

      {/* Ventana flotante */}
      <div
        className={`relative z-10 w-full max-w-5xl mx-4 my-6 bg-slate-100 dark:bg-slate-900 rounded-xl shadow-2xl flex flex-col transition-all duration-300 ${
          isClosing ? "scale-95 opacity-0" : "scale-100 opacity-100"
        }`}
        style={{ maxHeight: "calc(100vh - 3rem)" }}
      >
        {/* ── Cabecera fija ── */}
        <div className="flex items-center justify-between px-5 py-3 bg-rose-600 dark:bg-rose-700 rounded-t-xl shrink-0">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-lg">
                visibility
              </span>
              Vista de Registro — Libro de Partos
            </h2>
            {pacData && (
              <p className="text-rose-100 text-xs mt-0.5">
                {[
                  pacData.pac_name,
                  pacData.pac_sec_name,
                  pacData.pac_last_name,
                  pacData.pac_sec_last_name,
                ]
                  .filter(Boolean)
                  .join(" ")}
                {pacData.pac_rut ? ` · ${pacData.pac_rut}` : ""}
              </p>
            )}
          </div>
          <button
            onClick={cerrar}
            className="flex items-center gap-1 px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white rounded text-sm font-medium transition-colors"
          >
            <span className="material-symbols-outlined text-base">close</span>
            Cerrar
          </button>
        </div>

        {/* ── Cuerpo scrollable ── */}
        <div className="overflow-y-auto flex-1 p-5">
          {/* Loader */}
          {isLoading && (
            <div className="text-center py-16">
              <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-rose-400 mb-3"></div>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                Cargando registro...
              </p>
            </div>
          )}

          {/* Contenido */}
          {!isLoading && pacData && (
            <div className="space-y-3">
              {/* ══ DATOS DE LA MADRE ══ */}
              <div className="bg-white dark:bg-slate-800 p-4 rounded-lg space-y-3 border border-slate-200 dark:border-slate-700">
                <h2 className="text-sm font-bold text-rose-600 dark:text-rose-400 flex items-center gap-2">
                  <span className="material-symbols-outlined text-base">
                    person
                  </span>
                  Datos de la Madre
                </h2>

                <Seccion titulo="Identificación" cols={4}>
                  <Campo label="RUT" value={pacData.pac_rut} />
                  <Campo label="Primer Nombre" value={pacData.pac_name} />
                  <Campo label="Segundo Nombre" value={pacData.pac_sec_name} />
                  <Campo
                    label="Apellido Paterno"
                    value={pacData.pac_last_name}
                  />
                  <Campo
                    label="Apellido Materno"
                    value={pacData.pac_sec_last_name}
                  />
                  <Campo
                    label="Fecha de Ingreso"
                    value={pacData.pac_fingreso}
                  />
                  <Campo label="Edad" value={pacData.pac_edad} />
                  <Campo label="Nacionalidad" value={pacData.pac_pais_nombre} />
                </Seccion>

                <Seccion titulo="Datos Clínicos y Sociales" cols={4}>
                  <Campo
                    label="Pueblo Originario"
                    value={pacData.pac_pueblo_o}
                  />
                  <div>
                    <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">
                      Examen ITS Tomado
                    </p>
                    <TagList
                      values={pacData.pac_its_vih.filter((v) => v !== "No")}
                      empty="Ninguno"
                    />
                  </div>
                  <Campo label="Previsión" value={pacData.pac_prev} />
                  <div className="col-span-full">
                    <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">
                      Examenes Prenatales
                    </p>
                    <div className="overflow-x-auto border border-slate-200 dark:border-slate-600 rounded">
                      <table className="min-w-full text-xs">
                        <thead className="bg-slate-100 dark:bg-slate-700">
                          <tr>
                            <th className="px-2 py-1.5 text-left text-slate-700 dark:text-slate-200 font-semibold">
                              Examen
                            </th>
                            <th className="px-2 py-1.5 text-left text-slate-700 dark:text-slate-200 font-semibold">
                              Examen 1
                            </th>
                            <th className="px-2 py-1.5 text-left text-slate-700 dark:text-slate-200 font-semibold">
                              Examen 2
                            </th>
                            <th className="px-2 py-1.5 text-left text-slate-700 dark:text-slate-200 font-semibold">
                              Examen 3
                            </th>
                            <th className="px-2 py-1.5 text-left text-slate-700 dark:text-slate-200 font-semibold">
                              Examen 4
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {ITS_TABLA_CONFIG.map((examen) => (
                            <tr
                              key={examen.key}
                              className="border-t border-slate-200 dark:border-slate-600"
                            >
                              <td className="px-2 py-1.5 font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap">
                                {examen.key}
                              </td>
                              {Array.from({ length: ITS_MAX_CASILLAS }).map(
                                (_, indexCasilla) => (
                                  <td
                                    key={`${examen.key}-${indexCasilla}`}
                                    className="px-2 py-1.5 min-w-[200px]"
                                  >
                                    {indexCasilla < examen.casillas ? (
                                      (() => {
                                        const entry =
                                          pacData.pac_exam_resultados?.[
                                            examen.key
                                          ]?.[indexCasilla] || {};
                                        const resultado =
                                          entry.resultado || "—";
                                        const fecha = entry.fecha || "";
                                        return (
                                          <div className="flex flex-col gap-0.5">
                                            <span className="text-slate-700 dark:text-slate-200">
                                              {resultado}
                                            </span>
                                            <span className="text-[10px] text-slate-400 dark:text-slate-500">
                                              {fecha || "—"}
                                            </span>
                                          </div>
                                        );
                                      })()
                                    ) : (
                                      <span className="text-slate-400 dark:text-slate-500">
                                        —
                                      </span>
                                    )}
                                  </td>
                                ),
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </Seccion>

                <Seccion titulo="Dirección" cols={4}>
                  <Campo label="Dirección" value={pacData.pac_dir} />
                  <Campo label="Región" value={pacData.pac_region_nombre} />
                  <Campo label="Comuna" value={pacData.pac_com_nombre} />
                  <Campo label="CESFAM/Centro" value={pacData.pac_ces_nombre} />
                </Seccion>

                <Seccion titulo="Historial Obstétrico" cols={2}>
                  <Campo
                    label="Embarazos previos"
                    value={pacData.pac_emb_ant}
                  />
                  <Campo
                    label="Partos previos"
                    value={pacData.pac_partos_ant}
                  />
                </Seccion>
              </div>

              {/* ══ INFORMACIÓN DEL PARTO ══ */}
              <div className="bg-white dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
                <h2 className="text-sm font-bold text-rose-600 dark:text-rose-400 flex items-center gap-2 mb-4">
                  <span className="material-symbols-outlined text-base">
                    child_care
                  </span>
                  Información del Parto
                </h2>

                {partos.length === 0 ? (
                  <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-6">
                    Este paciente no tiene partos registrados.
                  </p>
                ) : (
                  <>
                    {/* Pestañas */}
                    <div className="flex items-center gap-1 mb-4 border-b border-slate-200 dark:border-slate-700 overflow-x-auto">
                      {partos.map((parto, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => setActiveTabIndex(index)}
                          className={`px-4 py-2 rounded-t-md font-medium text-sm transition-colors whitespace-nowrap ${
                            activeTabIndex === index
                              ? "bg-slate-100 dark:bg-slate-900 text-rose-600 dark:text-rose-400 border-b-2 border-rose-500 dark:border-rose-400"
                              : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600"
                          }`}
                        >
                          {parto.p_nro
                            ? `N° ${parto.p_nro}`
                            : `Parto ${index + 1}`}
                        </button>
                      ))}
                    </div>

                    {/* Contenido del parto activo */}
                    {p && (
                      <div className="space-y-3">
                        <Seccion titulo="Datos del Parto" cols={5}>
                          <Campo
                            label="Tipo de Documento"
                            value={p.p_tipodoc}
                          />
                          <Campo label="N° Comprobante" value={p.p_nro} />
                          <Campo
                            label="Parto Prehospitalario"
                            value={p.p_ins}
                          />
                          <Campo label="Tipo Gestación" value={p.p_tip_gesta} />
                          <Campo
                            label="Fecha y Hora del Parto"
                            value={p.p_fecha}
                          />
                          <Campo label="CESFAM/Centro" value={p.p_cesf} />
                          <Campo
                            label="N° Controles CESFAM"
                            value={p.p_ces_nrocontroles}
                          />
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">
                              Sin control
                            </p>
                            <Badge value={p.p_ces_sin_control ? "Si" : "No"} />
                          </div>
                        </Seccion>

                        <Seccion titulo="Presentación y Tipo de Parto" cols={4}>
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">
                              Presentación
                            </p>
                            <TagList values={p.p_present} empty="—" />
                          </div>
                          <Campo
                            label="Feto Al Ingreso Al Box"
                            value={p.p_fet_vm}
                          />
                          <Campo label="Gesta" value={p.p_gesta} />
                          <Campo label="Para" value={p.p_para} />
                        </Seccion>

                        <Seccion titulo="Tipo de Parto y Cesárea" cols={3}>
                          <Campo label="Tipo De Parto" value={p.p_tip_parto} />
                          <Campo
                            label="Cesárea Indicación"
                            value={p.p_ces_ind}
                          />
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">
                              Cesárea Con Trabajo De Parto
                            </p>
                            <Badge value={p.p_ces_tp} />
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">
                              Profiláxis Cesárea
                            </p>
                            <Badge value={p.p_profx_ces} />
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">
                              Profiláxis Trabajo De Parto SGB
                            </p>
                            <Badge value={p.p_profx_tp_SGB} />
                          </div>
                        </Seccion>

                        <Seccion
                          titulo="Inducción y Revisión Instrumental"
                          cols={3}
                        >
                          <Campo label="Inducción" value={p.p_induc} />
                          <Campo
                            label="Motivo Inducción"
                            value={p.p_num_induc}
                          />
                          <Campo label="N° Tactos" value={p.p_num_tactos} />
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">
                              Revisión Instrumental (R.I.)
                            </p>
                            <Badge value={p.p_rev_ins} />
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">
                              Profilaxis en Revisión Instrumental
                            </p>
                            <Badge value={p.p_prfx_rev_ins} />
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">
                              Profilaxis en Parto Instrumental (Fórceps o
                              Vacuum)
                            </p>
                            <Badge value={p.p_parto_ins} />
                          </div>
                        </Seccion>

                        <Seccion titulo="Anestesia e Interrupción" cols={3}>
                          <Campo
                            label="Anestesia Intraparto"
                            value={p.p_anest_intra}
                          />
                          <Campo
                            label="Hora Anestesia"
                            value={p.p_hora_anest}
                          />
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">
                              Analgesia no farmacológica
                            </p>
                            <TagList values={p.p_analnofarm} empty="—" />
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">
                              Interrupción
                            </p>
                            <Badge value={p.p_interr} />
                          </div>
                          <Campo
                            label="Causa Interrupción"
                            value={
                              p.p_interr === "Si"
                                ? p.p_causa_interr
                                : "NO APLICA"
                            }
                          />
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">
                              Aceleración Intraparto
                            </p>
                            <Badge value={p.p_acel} />
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">
                              Anmiotomía
                            </p>
                            <Badge value={p.p_anmio} />
                          </div>
                        </Seccion>

                        <Seccion
                          titulo="IVE, Complicaciones y Otras Intervenciones"
                          cols={3}
                        >
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">
                              IVE
                            </p>
                            <Badge value={p.p_ive} />
                          </div>
                          <Campo label="Causal (IVE)" value={p.p_causal} />
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">
                              Complicaciones Inmediatas
                            </p>
                            <TagList values={p.p_compl_inm} empty="Ninguna" />
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">
                              Otras Intervenciones
                            </p>
                            <TagList values={p.p_otr_int} empty="Ninguna" />
                          </div>
                        </Seccion>

                        <Seccion
                          titulo="Manejo No Farmacológico, Periné y Patologías"
                          cols={3}
                        >
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">
                              Manejo No Farmacológico
                            </p>
                            <TagList values={p.p_no_farm} empty="Ninguno" />
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">
                              Periné
                            </p>
                            <TagList values={p.p_perine} empty="—" />
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">
                              Patologías al Término del Embarazo
                            </p>
                            {p.p_pat_ter.length === 0 ? (
                              <span className="text-sm text-slate-400 dark:text-slate-500">
                                Ninguna
                              </span>
                            ) : (
                              <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-0.5 max-h-40 overflow-y-auto border border-slate-200 dark:border-slate-600 rounded p-2">
                                {p.p_pat_ter.map((pat, i) => (
                                  <li
                                    key={i}
                                    className="flex items-start gap-1"
                                  >
                                    <span className="text-rose-400 mt-0.5">
                                      ▸
                                    </span>
                                    {pat}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </Seccion>

                        <Seccion titulo="Acompañante y Continuidad" cols={4}>
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">
                              Acompañante Pre-parto
                            </p>
                            <Badge value={p.p_acm_pre} />
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">
                              Acompañante Parto
                            </p>
                            <Badge value={p.p_acm_par} />
                          </div>
                          <Campo
                            label="Relación Acompañante"
                            value={p.p_acm_relacion}
                          />
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">
                              Continuidad en Atención
                            </p>
                            <Badge value={p.p_continuidad} />
                          </div>
                        </Seccion>

                        <Seccion
                          titulo="Información del Recién Nacido"
                          cols={5}
                        >
                          <Campo label="Sexo" value={p.p_rn_sexo} />
                          <Campo label="Peso (gr)" value={p.p_rn_peso} />
                          <Campo label="Talla (cm)" value={p.p_rn_talla} />
                          <Campo
                            label="Edad Gestacional"
                            value={
                              p.p_rn_edad_gest ? `${p.p_rn_edad_gest} sem.` : ""
                            }
                          />
                          <Campo
                            label="Edad Pediátrica"
                            value={
                              p.p_rn_edad_ped ? `${p.p_rn_edad_ped} sem.` : ""
                            }
                          />
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">
                              Vivo
                            </p>
                            <Badge value={p.p_rn_vivo} />
                          </div>
                          <Campo
                            label="Tiempo Apego"
                            value={p.p_rn_tiempo_apego}
                          />
                          <Campo
                            label="Causa No Apego RN"
                            value={p.p_rn_causa_no_apego}
                          />
                        </Seccion>

                        <Seccion titulo="APGAR" cols={4}>
                          <Campo label="Min 1" value={p.p_apgar_min1} />
                          <Campo label="Min 3" value={p.p_apgar_min3} />
                          <Campo label="Min 5" value={p.p_apgar_min5} />
                          <Campo label="Min 10" value={p.p_apgar_min10} />
                        </Seccion>

                        <Seccion titulo="Responsables" cols={3}>
                          <Campo label="Médico" value={p.p_resp_medico} />
                          <Campo label="Alumno" value={p.p_resp_alumno} />
                          <Campo label="Matrona" value={p.p_resp_matrona} />
                          <Campo
                            label="Matrona Recién Nacido"
                            value={p.p_resp_matrona_rn}
                          />
                          <Campo label="Pediatra" value={p.p_resp_pediatra} />
                          <Campo
                            label="Anestesista"
                            value={p.p_resp_anestesista}
                          />
                        </Seccion>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ViewPartos;
