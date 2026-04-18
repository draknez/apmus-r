/**
 * ========================================================================
 * EDIT PARTOS - Panel de edición de registros de partos
 * ========================================================================
 * Formulario para editar registros existentes en el libro de partos
 *
 * FUNCIONALIDADES:
 * - Formulario individual para datos de la madre
 * - Carga de datos existentes del paciente
 * - Validación de RUT chileno
 * - Animación de apertura/cierre
 * - Sistema de notificaciones
 * - Integración con backend Laravel
 */

import React, { useState, useEffect, useRef } from "react";
import { getAppPrefix } from "../../../utils/utilidades.js";
import HistorialPartos from "./HistorialPartos.jsx";

const prefix = getAppPrefix();

const P_INS_OPCIONES = [
  {
    value: "PARTO INSTITUCIONAL",
    tip: "En establecimiento de salud público o privado con personal capacitado: médico, matrona o enfermera obstétrica.",
  },
  {
    value: "PARTO PREHOSPITALARIO",
    tip: "Ocurre antes de llegar al hospital: en ambulancia, vía pública o domicilio atendido por equipo prehospitalario (SAMU, bomberos).",
  },
  {
    value: "PARTOS FUERA DE LA RED DE SALUD",
    tip: "Sin participación de profesionales del sistema sanitario oficial. Incluye partos domiciliarios, no planificados o atendidos por personas sin formación en salud.",
  },
];

const SI_NO_OPCIONES = ["Si", "No"];
const TIPO_GESTA_OPCIONES = ["Único", "Múltiple"];
const FETO_VM_OPCIONES = ["Vivo", "Muerto"];
const TIPO_PARTO_OPCIONES = [
  "Vaginal",
  "Instrumental Vacuum",
  "Instrumental Fórceps",
  "Cesarea Electiva",
  "Cesarea Urgencia",
];
const PARTO_INSTRUMENTAL_OPCIONES = ["Vacuum", "Fórceps"];
const INDUCCION_OPCIONES = [
  "SIN INDUCCION",
  "Oxitocina",
  "Balon de Cook",
  "Dinoprostona",
  "Misoprostol",
];
const PRESENTACION_OPCIONES = ["Simple", "Doble", "Triple", "Otro"];
const ANESTESIA_INTRA_OPCIONES = [
  "NO / SIN ANESTESIA",
  "INHALATORIA",
  "INHALATORIA + PERIDURAL",
  "INHALATORIA + LOCAL",
  "INHALATORIA + RAQUIDEA",
  "INHALATORIA + PERIDURAL + RAQUIDEA",
  "INHALATORIA + GENERAL",
  "INHALATORIA + PERIDURAL + LOCAL",
  "INHALATORIA + PERIDURAL + GENERAL",
  "PERIDURAL",
  "PERIDURAL + RAQUIDEA",
  "PERIDURAL + LOCAL",
  "PERIDURAL + GENERAL",
  "RAQUIDEA",
  "RAQUIDEA + LOCAL",
  "RAQUIDEA + GENERAL",
  "GENERAL",
  "GENERAL + LOCAL",
  "LOCAL",
];
const ANALGESIA_NO_FARM_OPCIONES = [
  "CALOR LOCAL",
  "HIDROTERAPIA PISCINA",
  "HIDROTERAPIA DUCHA",
  "SUSPENSION",
  "EJERCICIOS DE RESPIRACION",
  "LIBRE MOVIMIENTO",
  "BALON",
  "MUSICOTERAPIA",
  "AROMATERAPIA",
  "MASAJE",
  "OTRO",
];
const ACOMPANANTE_RELACION_OPCIONES = ["Pareja", "Otro"];
const RN_SEXO_OPCIONES = ["INDETERMINADO", "MASCULINO", "FEMENINO"];
const RN_CAUSA_NO_APEGO_OPCIONES = [
  "NO APLICA",
  "REANIMACION",
  "PREMATUREZ",
  "OTRO",
  "APOYO VENTILATORIO",
  "PATOLOGIA FETAL",
  "SEDACION",
  "ADOPCION",
  "HIPOTONIA",
  "ANESTESIA GENERAL",
  "MALESTAR MATERNO",
  "SIN CAUSA",
];
const ITS_OPCIONES = ["SGB", "HEPATITIS B", "VIH", "VDRL", "CHAGAS"];
const CERT_DEF_OPCIONES = [
  "- SELECCIONE EL TIPO DE DOCUMENTO -",
  "COMPROBANTE DE PARTO RECIEN NACIDO VIVO ",
  "CERTIFICADO DE DEFUNCION",
];

const CESFAM_POR_COMUNA = {
  Talcahuano: [
    "CESFAM San Vicente",
    "CESFAM Leocán Portus",
    "CESFAM Paulina Avendaño Pereda",
    "CESFAM Libertad–Gaete",
    "CESFAM Los Cerros",
    "CESFAM Los Lobos",
    "CESFAM Centinela",
    "CECOSF Libertad–Gaete",
    "CECOSF 8 de Mayo",
    "CECOSF Esmeralda",
    "Posta Rural Caleta Tumbe",
  ],
  Hualpen: [
    "CESFAM Hualpencillo",
    "CESFAM Talcahuano Sur",
    "CESFAM La Floresta",
    "CECOSF España",
    "CECOSF René Schneider",
    "CECOSF Parque Central",
    "CECOSF Leocán Portus",
    "CECOSF Llafkelen",
  ],
  Penco: ["CESFAM Penco", "CESFAM Lirquén"],
  Tome: [
    "CESFAM Dr. Alberto Reyes",
    "CESFAM Bellavista",
    "CESFAM Dichato",
    "CECOSF Rafael",
    "CECOSF Punta de Parra",
    "CECOSF Cerro Estanque",
    "CECOSF El Santo",
  ],
};

const ITS_TABLA_CONFIG = [
  {
    key: "HEPATITIS B",
    casillas: 1,
    opciones: ["REACTIVO", "NO REACTIVO", "SIN RESULTADO"],
  },
  {
    key: "VIH",
    casillas: 2,
    opciones: ["POSITIVO", "NEGATIVO", "NO TOMADO", "SIN RESULTADO"],
  },
  {
    key: "CHAGAS",
    casillas: 1,
    opciones: ["REACTIVO", "NO REACTIVO", "NO TOMADO"],
  },
  {
    key: "SGB",
    casillas: 1,
    opciones: ["NEGATIVO", "POSITIVO", "NO TOMADO", "SIN RESULTADO"],
  },
  {
    key: "VDRL",
    casillas: 4,
    opciones: ["NO REACTIVO", "REACTIVO", "NO TOMADO"],
  },
];

const ITS_MAX_CASILLAS = 4;

const createEmptyItsTabla = () =>
  ITS_TABLA_CONFIG.reduce((acc, examen) => {
    acc[examen.key] = Array.from({ length: examen.casillas }, () => ({
      resultado: "",
      fecha: "",
    }));
    return acc;
  }, {});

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
    return createEmptyItsTabla();
  }

  let raw = value;
  if (typeof value === "string") {
    try {
      raw = JSON.parse(value);
    } catch (e) {
      console.error("Error parsing pac_exam_resultados:", e);
      return createEmptyItsTabla();
    }
  }

  const normalized = createEmptyItsTabla();
  ITS_TABLA_CONFIG.forEach((examen) => {
    const entries = Array.isArray(raw?.[examen.key]) ? raw[examen.key] : [];
    for (let i = 0; i < examen.casillas; i += 1) {
      normalized[examen.key][i] = normalizeItsEntry(entries[i]);
    }
  });

  return normalized;
};

function buildFechaHoraLocal(fecha) {
  if (!fecha) {
    return "";
  }

  const valor = String(fecha).trim();
  if (!valor) {
    return "";
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return `${valor}T00:00`;
  }

  const normalizado = valor.replace(" ", "T");
  return normalizado.slice(0, 16);
}

function validateRutChileno(value) {
  if (!value) return false;

  const raw = String(value).trim();
  if (raw.includes(".")) return false;

  const cleaned = raw.replace(/\s+/g, "").toUpperCase();
  const match = cleaned.match(/^(\d{7,8})-(\d|K)$/);
  if (!match) return false;

  const body = match[1];
  const dv = match[2];

  let sum = 0;
  let multiplier = 2;
  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body[i], 10) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }

  const mod = 11 - (sum % 11);
  const expected = mod === 11 ? "0" : mod === 10 ? "K" : String(mod);
  return expected === dv;
}

function EditPartos({
  paises = "[]",
  regiones = "[]",
  noFarm = [],
  perine = [],
  complInm = [],
  otrInt = [],
  patTer = [],
  cesareaInd = [],
  partosOpciones = {},
}) {
  const formRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [notification, setNotification] = useState(null);
  const [searchPais, setSearchPais] = useState("");
  const [comunas, setComunas] = useState([]);
  const [pacienteId, setPacienteId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingDemograficos, setIsLoadingDemograficos] = useState(false);

  // Parsear países desde JSON string o array
  let paisesList = [];
  try {
    paisesList =
      typeof paises === "string"
        ? JSON.parse(paises)
        : Array.isArray(paises)
          ? paises
          : [];
  } catch (e) {
    console.error("Error parsing paises:", e);
    paisesList = [];
  }

  // Parsear regiones desde JSON string o array
  let regionesList = [];
  try {
    regionesList =
      typeof regiones === "string"
        ? JSON.parse(regiones)
        : Array.isArray(regiones)
          ? regiones
          : [];
  } catch (e) {
    console.error("Error parsing regiones:", e);
    regionesList = [];
  }

  // Filtrar países según búsqueda
  const filteredPaises = paisesList.filter(
    (p) =>
      p.pais_nombre &&
      p.pais_nombre.toLowerCase().includes(searchPais.toLowerCase()),
  );

  const defaultPaisId = (() => {
    const chile = paisesList.find(
      (p) => String(p?.pais_iso || "").toUpperCase() === "CL",
    );
    if (chile?.pais_id !== undefined && chile?.pais_id !== null) {
      return String(chile.pais_id);
    }

    const fallback = paisesList[0]?.pais_id;
    return fallback !== undefined && fallback !== null ? String(fallback) : "";
  })();

  let partosOpcionesData = {};
  try {
    partosOpcionesData =
      typeof partosOpciones === "string"
        ? JSON.parse(partosOpciones)
        : partosOpciones && typeof partosOpciones === "object"
          ? partosOpciones
          : {};
  } catch (e) {
    console.error("Error parsing partosOpciones:", e);
    partosOpcionesData = {};
  }

  const cesfamPorComuna =
    partosOpcionesData.cesfam_opciones &&
    Object.keys(partosOpcionesData.cesfam_opciones).length > 0
      ? partosOpcionesData.cesfam_opciones
      : CESFAM_POR_COMUNA;
  const cesfamLista = Object.values(cesfamPorComuna).reduce(
    (acc, arr) => acc.concat(arr),
    [],
  );

  const pInsOpciones =
    Array.isArray(partosOpcionesData.p_ins_opciones) &&
    partosOpcionesData.p_ins_opciones.length > 0
      ? partosOpcionesData.p_ins_opciones
      : P_INS_OPCIONES;

  const tipoPartoOpciones =
    Array.isArray(partosOpcionesData.tipo_parto_opciones) &&
    partosOpcionesData.tipo_parto_opciones.length > 0
      ? partosOpcionesData.tipo_parto_opciones
      : TIPO_PARTO_OPCIONES;

  const tipoGestaOpciones =
    Array.isArray(partosOpcionesData.tipo_gesta_opciones) &&
    partosOpcionesData.tipo_gesta_opciones.length > 0
      ? partosOpcionesData.tipo_gesta_opciones
      : TIPO_GESTA_OPCIONES;

  const siNoOpciones =
    Array.isArray(partosOpcionesData.si_no_opciones) &&
    partosOpcionesData.si_no_opciones.length > 0
      ? partosOpcionesData.si_no_opciones
      : SI_NO_OPCIONES;

  const fetoVmOpciones =
    Array.isArray(partosOpcionesData.feto_vm_opciones) &&
    partosOpcionesData.feto_vm_opciones.length > 0
      ? partosOpcionesData.feto_vm_opciones
      : FETO_VM_OPCIONES;

  const cesareaIndOpciones =
    Array.isArray(partosOpcionesData.cesarea_indicacion_opciones) &&
    partosOpcionesData.cesarea_indicacion_opciones.length > 0
      ? partosOpcionesData.cesarea_indicacion_opciones
      : cesareaInd;

  const induccionOpciones =
    Array.isArray(partosOpcionesData.induccion_opciones) &&
    partosOpcionesData.induccion_opciones.length > 0
      ? partosOpcionesData.induccion_opciones
      : INDUCCION_OPCIONES;

  const anestesiaIntraOpciones =
    Array.isArray(partosOpcionesData.anestesia_intra_opciones) &&
    partosOpcionesData.anestesia_intra_opciones.length > 0
      ? partosOpcionesData.anestesia_intra_opciones
      : ANESTESIA_INTRA_OPCIONES;

  const acompananteRelacionOpciones =
    Array.isArray(partosOpcionesData.acompanante_relacion_opciones) &&
    partosOpcionesData.acompanante_relacion_opciones.length > 0
      ? partosOpcionesData.acompanante_relacion_opciones
      : ACOMPANANTE_RELACION_OPCIONES;

  const rnSexoOpciones =
    Array.isArray(partosOpcionesData.rn_sexo_opciones) &&
    partosOpcionesData.rn_sexo_opciones.length > 0
      ? partosOpcionesData.rn_sexo_opciones
      : RN_SEXO_OPCIONES;

  const rnCausaNoApegoOpciones =
    Array.isArray(partosOpcionesData.rn_causa_no_apego_opciones) &&
    partosOpcionesData.rn_causa_no_apego_opciones.length > 0
      ? partosOpcionesData.rn_causa_no_apego_opciones
      : RN_CAUSA_NO_APEGO_OPCIONES;

  const PREVISION_OPCIONES_DEFAULT = [
    "Sin previsión",
    "FONASA A",
    "FONASA B",
    "FONASA C",
    "FONASA D",
    "ISAPRE",
    "CAPREDENA",
    "PRAIS",
    "OTRA",
  ];
  const previsionOpciones =
    Array.isArray(partosOpcionesData.prevision_opciones) &&
    partosOpcionesData.prevision_opciones.length > 0
      ? partosOpcionesData.prevision_opciones
      : PREVISION_OPCIONES_DEFAULT;

  const itsOpciones =
    Array.isArray(partosOpcionesData.its_opciones) &&
    partosOpcionesData.its_opciones.length > 0
      ? partosOpcionesData.its_opciones
      : ITS_OPCIONES;

  const isSoloCesarea = (value) => {
    const normalized = (value ?? "").toString().trim().toLowerCase();
    return normalized === "solo cesarea" || normalized === "solo cesárea";
  };

  const isCesareaPlaceholder = (value) => {
    const normalized = (value ?? "").toString().trim().toLowerCase();
    return (
      normalized === "seleccione una opcion" ||
      normalized === "seleccione una opción"
    );
  };

  const isTipoPartoCesarea = (value) => {
    const normalized = (value ?? "").toString().trim().toLowerCase();
    return normalized.includes("cesarea") || normalized.includes("cesárea");
  };

  const normalizeCesareaIndicacion = (value) => {
    const raw = (value ?? "").toString().trim();
    return isCesareaPlaceholder(raw) ? "" : raw;
  };

  const soloCesareaValue = Array.isArray(cesareaIndOpciones)
    ? cesareaIndOpciones.find((opcion) => isSoloCesarea(opcion)) ||
      "Solo Cesarea"
    : "Solo Cesarea";

  const defaultNo =
    siNoOpciones.find((opt) => String(opt).toLowerCase() === "no") ??
    siNoOpciones[0] ??
    "No";
  const defaultSi =
    siNoOpciones.find((opt) => String(opt).toLowerCase() === "si") ??
    siNoOpciones[0] ??
    "Si";
  const defaultPIns = pInsOpciones[0]?.value ?? "PARTO INSTITUCIONAL";
  const defaultTipGesta = tipoGestaOpciones[0] ?? "Único";
  const defaultFetoVm = fetoVmOpciones[0] ?? "Vivo";

  // Estado para los datos del formulario
  const [formData, setFormData] = useState({
    pac_rut: "",
    pac_name: "",
    pac_sec_name: "",
    pac_last_name: "",
    pac_sec_last_name: "",
    pac_fingreso: "",
    pac_edad: "",
    pac_pais_id: defaultPaisId,
    pac_pueblo_o: defaultNo,
    pac_its_vih: [],
    pac_region: "",
    pac_com_id: "",
    pac_dir: "",
    pac_prev: "",
    pac_ces: "",
    pac_emb_ant: "",
    pac_partos_ant: "",
  });
  const [itsTabla, setItsTabla] = useState(createEmptyItsTabla());
  const getEmptyParto = () => ({
    p_cesf: "",
    p_ces_nrocontroles: "",
    p_ces_sin_control: false,
    p_fecha_hora: "",
    p_ins: defaultPIns,
    p_tip_gesta: defaultTipGesta,
    p_fecha: "",
    p_present: "",
    p_fet_vm: defaultFetoVm,
    p_tip_parto: "",
    p_ces_ind: "",
    p_ces_tp: defaultNo,
    p_profx_ces: defaultNo,
    p_profx_tp_SGB: defaultNo,
    p_induc: "",
    p_num_induc: "",
    p_num_tactos: "",
    p_rev_ins: defaultNo,
    p_prfx_rev_ins: defaultNo,
    p_parto_ins: "",
    p_anest_intra: "",
    p_hora_anest: "",
    p_analnofarm: [],
    p_analnofarm_otro: "",
    p_interr: defaultNo,
    p_causa_interr: "",
    p_acel: defaultNo,
    p_anmio: defaultNo,
    p_gesta: "",
    p_para: "",
    p_ive: defaultNo,
    p_causal: "",
    p_compl_inm: [],
    p_otr_int: [],
    p_otr_int_libre: "",
    p_acm_pre: defaultNo,
    p_acm_par: defaultNo,
    p_acm_relacion: "",
    p_continuidad: defaultNo,
    // Multiples opciones
    p_no_farm: [],
    p_no_farm_libre: "",
    p_perine: [],
    p_pat_ter: [],
    // Recién nacido
    p_rn_sexo: "",
    p_rn_peso: "",
    p_rn_talla: "",
    p_rn_edad_gest: "",
    p_rn_edad_ped: "",
    p_rn_vivo: defaultSi,
    p_rn_tiempo_apego: "",
    p_rn_causa_no_apego: "",
    // APGAR
    p_apgar_min1: "",
    p_apgar_min3: "",
    p_apgar_min5: "",
    p_apgar_min10: "",
    // Responsables
    p_resp_medico: "Ginecologo",
    p_resp_alumno: "",
    p_resp_matrona: "Matrona",
    p_resp_matrona_rn: "",
    p_resp_pediatra: "Pediatra",
    p_resp_anestesista: "",
  });

  // Estado para múltiples partos (array de partos)
  const [partos, setPartos] = useState([getEmptyParto()]);
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const [validationErrors, setValidationErrors] = useState({}); // Errores de validación por campo
  const dirtyPacienteFieldsRef = useRef(new Set());
  const dirtyPartosRef = useRef({});

  useEffect(() => {
    const formElement = formRef.current;
    if (!formElement || isLoading || !isVisible) {
      return;
    }

    const missingClass = [
      "!border-rose-300",
      "dark:!border-rose-500/80",
      "!bg-rose-50/40",
      "dark:!bg-rose-900/20",
      "!ring-1",
      "!ring-rose-300/70",
      "dark:!ring-rose-500/35",
    ];

    const missingClassSelect = [
      "!border-rose-300",
      "dark:!border-rose-500/80",
      "!ring-1",
      "!ring-rose-300/70",
      "dark:!ring-rose-500/35",
    ];

    const removeMissingClass = (element) => {
      element.classList.remove(...missingClass, ...missingClassSelect);
    };

    const applyMissingClass = (element) => {
      const isSelect = element.tagName.toLowerCase() === "select";
      element.classList.add(...(isSelect ? missingClassSelect : missingClass));
    };

    const controls = formElement.querySelectorAll(
      "input[name], select[name], textarea[name]",
    );

    // Limpiar clases previas
    controls.forEach((control) => removeMissingClass(control));

    const radioGroups = new Set();
    const checkboxGroups = new Set();

    const sharedValueNames = new Set(["pac_ces", "p_cesf"]);

    controls.forEach((control) => {
      const tag = control.tagName.toLowerCase();
      const type = (control.getAttribute("type") || "").toLowerCase();

      if (control.disabled || control.readOnly) {
        return;
      }

      if (type === "radio") {
        radioGroups.add(control.name);
        return;
      }

      if (type === "checkbox") {
        checkboxGroups.add(control.name);
        return;
      }

      const value = (control.value ?? "").toString().trim();

      if (sharedValueNames.has(control.name)) {
        const hasValue = Array.from(controls).some((item) => {
          if (item.name !== control.name) {
            return false;
          }
          return (item.value ?? "").toString().trim() !== "";
        });

        if (hasValue) {
          return;
        }
      }
      const isMissing = tag === "select" ? value === "" : value === "";

      if (isMissing) {
        applyMissingClass(control);
      }
    });

    radioGroups.forEach((name) => {
      const radios = formElement.querySelectorAll(
        `input[type="radio"][name="${name}"]`,
      );
      const hasChecked = Array.from(radios).some((radio) => radio.checked);
      if (!hasChecked) {
        radios.forEach((radio) => applyMissingClass(radio));
      }
    });

    checkboxGroups.forEach((name) => {
      const checkboxes = formElement.querySelectorAll(
        `input[type="checkbox"][name="${name}"]`,
      );
      const hasChecked = Array.from(checkboxes).some(
        (checkbox) => checkbox.checked,
      );
      if (!hasChecked) {
        checkboxes.forEach((checkbox) => applyMissingClass(checkbox));
      }
    });
  }, [isVisible, isLoading, formData, partos, activeTabIndex]);

  // Listener para abrir/cerrar el panel y cargar datos
  useEffect(() => {
    const handleToggleEdit = async (e) => {
      const pacId = e.detail?.pacId;

      if (!isOpen && pacId) {
        // Abrir y cargar datos
        setPacienteId(pacId);
        setIsVisible(true);
        setIsOpen(true);

        // Emitir evento de que se inició la edición
        window.dispatchEvent(new CustomEvent("partos:editing-start"));

        // Cargar datos del paciente
        await loadPacienteData(pacId);
      } else {
        // Cerrar
        setIsClosing(true);
        setTimeout(() => {
          setIsVisible(false);
          setIsClosing(false);
          setIsOpen(false);
          setPacienteId(null);
          resetForm();

          // Emitir evento de que terminó la edición
          window.dispatchEvent(new CustomEvent("partos:editing-end"));
        }, 300);
      }
    };

    window.addEventListener("partos:toggle-edit", handleToggleEdit);
    return () =>
      window.removeEventListener("partos:toggle-edit", handleToggleEdit);
  }, [isOpen]);

  // Controlar visibilidad de la tabla cuando se abre/cierra el panel
  useEffect(() => {
    const dataList = document.getElementById("data-list");
    if (dataList) {
      if (isVisible) {
        dataList.style.display = "none";
      } else {
        dataList.style.display = "";
      }
    }
  }, [isVisible]);

  // Función para cargar datos del paciente
  const loadPacienteData = async (pacId) => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `${prefix}/backnd/partos/ajax/paciente/${pacId}`,
      );

      if (!response.ok) {
        throw new Error("Error al cargar datos del paciente");
      }

      const data = await response.json();
      const legacyIts = data.pac_its_vih
        ? data.pac_its_vih.split(",").filter((s) => s && s !== "No")
        : [];

      // Actualizar formData con los datos del paciente
      setFormData({
        pac_rut: data.pac_rut || "",
        pac_name: data.pac_name || "",
        pac_sec_name: data.pac_sec_name || "",
        pac_last_name: data.pac_last_name || "",
        pac_sec_last_name: data.pac_sec_last_name || "",
        pac_fingreso: data.pac_fingreso || "",
        pac_edad: data.pac_edad || "",
        pac_pais_id: data.pac_pais_id || defaultPaisId,
        pac_pueblo_o: data.pac_pueblo_o || defaultNo,
        pac_its_vih: legacyIts,
        pac_region: data.pac_region || "",
        pac_com_id: data.pac_com_id || "",
        pac_dir: data.pac_dir || "",
        pac_prev: data.pac_prev || "",
        pac_ces: data.pac_ces || "",
        pac_emb_ant: data.pac_emb_ant || "",
        pac_partos_ant: data.pac_partos_ant || "",
      });

      if (data.pac_exam_resultados) {
        setItsTabla(normalizeItsTabla(data.pac_exam_resultados));
      } else {
        const tablaInicial = createEmptyItsTabla();
        legacyIts.forEach((valor) => {
          if (tablaInicial[valor] && tablaInicial[valor].length > 0) {
            tablaInicial[valor][0] = { resultado: "SIN RESULTADO", fecha: "" };
          }
        });
        setItsTabla(tablaInicial);
      }

      // Cargar partos existentes o inicializar con uno vacío
      if (data.partos && data.partos.length > 0) {
        const loadedPartos = data.partos.map((p) => ({
          p_id: p.p_id,
          p_tipodoc: p.p_tipodoc || CERT_DEF_OPCIONES[0],
          p_nro: p.p_nro || "",
          p_cesf: p.p_cesf || "",
          p_ces_nrocontroles: p.p_ces_nrocontroles || "",
          p_ces_sin_control:
            p.p_ces_nrocontroles === null || p.p_ces_nrocontroles === "",
          p_fecha_hora: buildFechaHoraLocal(p.p_fecha || ""),
          p_ins: p.p_ins || defaultPIns,
          p_tip_gesta: p.p_tip_gesta || defaultTipGesta,
          p_fecha: p.p_fecha || "",
          p_present: p.p_present
            ? p.p_present
                .split(",")
                .map((s) => s.trim())
                .filter((s) => s !== "")[0] || ""
            : "",
          p_fet_vm: p.p_fet_vm || defaultFetoVm,
          p_tip_parto: p.p_tip_parto || "",
          p_ces_ind: (() => {
            const valorCesarea = (p.p_ces_ind || "").toString().trim();
            if (!valorCesarea || isCesareaPlaceholder(valorCesarea)) {
              return "";
            }
            if (isSoloCesarea(valorCesarea)) {
              return soloCesareaValue;
            }
            return valorCesarea;
          })(),
          p_ces_tp: p.p_ces_tp || defaultNo,
          p_profx_ces: p.p_profx_ces || defaultNo,
          p_profx_tp_SGB: p.p_profx_tp_SGB || defaultNo,
          p_induc: p.p_induc || "",
          p_num_induc: p.p_num_induc || "",
          p_num_tactos: p.p_num_tac || "",
          p_rev_ins: p.p_rev_ins || defaultNo,
          p_prfx_rev_ins: p.p_prfx_rev_ins || defaultNo,
          p_parto_ins: p.p_parto_ins || "",
          p_anest_intra: p.p_anest || "",
          p_hora_anest: p.p_hor_anest || "",
          ...(() => {
            const arrAnalgesia = p.p_analnofarm
              ? p.p_analnofarm
                  .split(",")
                  .map((s) => s.trim())
                  .filter((s) => s)
              : [];
            const otroEntry = arrAnalgesia.find((v) => v.startsWith("OTRO : "));
            if (otroEntry) {
              return {
                p_analnofarm: arrAnalgesia.map((v) =>
                  v.startsWith("OTRO : ") ? "OTRO" : v,
                ),
                p_analnofarm_otro: otroEntry.replace("OTRO : ", ""),
              };
            }

            return {
              p_analnofarm: arrAnalgesia,
              p_analnofarm_otro: "",
            };
          })(),
          p_interr: p.p_interr || defaultNo,
          p_causa_interr: p.p_cau_interr || "",
          p_acel: p.p_acel || defaultNo,
          p_anmio: p.p_anmio || defaultNo,
          p_gesta: p.p_gesta || "",
          p_para: p.p_para || "",
          p_ive: p.p_ive || defaultNo,
          p_causal: p.p_causal || "",
          p_compl_inm: p.p_compli
            ? p.p_compli
                .split(",")
                .filter((s) => s)
                .map((s) => s.toUpperCase())
            : [],
          p_otr_int: (() => {
            if (!p.p_otr_int) return [];
            return p.p_otr_int
              .split(",")
              .filter((s) => s)
              .map((s) =>
                s.startsWith("OTRO : ") || s.startsWith("OTRA : ")
                  ? "OTRO"
                  : s.toUpperCase(),
              );
          })(),
          p_otr_int_libre: (() => {
            if (!p.p_otr_int) return "";
            const otraEntry = p.p_otr_int
              .split(",")
              .find((s) => s.startsWith("OTRO : ") || s.startsWith("OTRA : "));
            return otraEntry
              ? otraEntry.replace("OTRO : ", "").replace("OTRA : ", "")
              : "";
          })(),
          p_acm_pre: p.p_acm_pre || defaultNo,
          p_acm_par: p.p_acm_par || defaultNo,
          p_acm_relacion: p.p_acompa || "",
          p_continuidad: p.p_continuidad || defaultNo,
          ...(() => {
            const arr = p.p_no_farm
              ? p.p_no_farm.split(",").filter((s) => s)
              : [];
            const libreEntry = arr.find((v) => v.startsWith("OTRO : "));
            const libre = libreEntry ? libreEntry.replace("OTRO : ", "") : "";
            return {
              p_no_farm: arr.map((v) =>
                v.startsWith("OTRO : ") || v === "OTRO"
                  ? "OTRO : REGISTRO LIBRE"
                  : v,
              ),
              p_no_farm_libre: libre,
            };
          })(),
          p_perine: p.p_perine ? p.p_perine.split(",").filter((s) => s) : [],
          p_pat_ter: p.p_pat_ter ? p.p_pat_ter.split(",").filter((s) => s) : [],
          p_rn_sexo: p.p_rn_sx || "",
          p_rn_peso: p.p_rn_pes || "",
          p_rn_talla: p.p_rn_tll || "",
          p_rn_edad_gest: p.p_rn_edg || "",
          p_rn_edad_ped: p.p_rn_edp || "",
          p_rn_vivo: p.p_rn_vivo || defaultSi,
          p_rn_tiempo_apego: p.p_rn_apeg || "",
          p_rn_causa_no_apego: p.p_rn_noapeg || "",
          p_apgar_min1: p.p_apg1 || "",
          p_apgar_min3: p.p_apg3 || "",
          p_apgar_min5: p.p_apg5 || "",
          p_apgar_min10: p.p_apg10 || "",
          p_resp_medico: p.p_resp_med || "Ginecologo",
          p_resp_alumno: p.p_resp_alm || "",
          p_resp_matrona: p.p_resp_mtr || "Matrona",
          p_resp_matrona_rn: p.p_resp_mtr_rn || "",
          p_resp_pediatra: p.p_resp_ped || "Pediatra",
          p_resp_anestesista: p.p_resp_anst || "",
        }));
        setPartos(loadedPartos);
        setActiveTabIndex(0);
      } else {
        // Si no tiene partos, inicializar con uno vacío
        setPartos([getEmptyParto()]);
        setActiveTabIndex(0);
      }

      dirtyPacienteFieldsRef.current = new Set();
      dirtyPartosRef.current = {};

      // Si tiene región, cargar comunas
      if (data.pac_region) {
        const comunasRes = await fetch(
          `${prefix}/backnd/partos/ajax/comunas-por-region/${data.pac_region}`,
        );
        const comunasData = await comunasRes.json();
        setComunas(comunasData);
      }
    } catch (error) {
      console.error("Error cargando datos del paciente:", error);
      setNotification({
        type: "error",
        message: "Error al cargar los datos del paciente",
      });
      setTimeout(() => setNotification(null), 5000);
    } finally {
      setIsLoading(false);
    }
  };

  // Función para resetear el formulario
  const resetForm = () => {
    setFormData({
      pac_rut: "",
      pac_name: "",
      pac_sec_name: "",
      pac_last_name: "",
      pac_sec_last_name: "",
      pac_fingreso: "",
      pac_edad: "",
      pac_pais_id: defaultPaisId,
      pac_pueblo_o: defaultNo,
      pac_its_vih: [],
      pac_region: "",
      pac_com_id: "",
      pac_dir: "",
      pac_prev: "",
      pac_ces: "",
      pac_emb_ant: "",
      pac_partos_ant: "",
    });
    setItsTabla(createEmptyItsTabla());
    setPartos([getEmptyParto()]);
    setActiveTabIndex(0);
    setValidationErrors({});
    setComunas([]);
    dirtyPacienteFieldsRef.current = new Set();
    dirtyPartosRef.current = {};
  };

  // Manejar cambios en los inputs
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    dirtyPacienteFieldsRef.current.add(name);

    // Manejo de checkboxes de arrays (pac_its_vih)
    if (type === "checkbox") {
      setFormData((prev) => {
        const arr = Array.isArray(prev[name]) ? prev[name] : [];
        return {
          ...prev,
          [name]: checked ? [...arr, value] : arr.filter((v) => v !== value),
        };
      });
      return;
    }

    let newValue = value;

    if (type === "number") {
      newValue = value.replace(/[^0-9]/g, "");
    }

    setFormData((prev) => ({ ...prev, [name]: newValue }));

    // Si cambia la región, cargar comunas
    if (name === "pac_region" && value) {
      fetch(`${prefix}/backnd/partos/ajax/comunas-por-region/${value}`)
        .then((res) => res.json())
        .then((data) => {
          setComunas(data);
          // Limpiar solo comuna al cambiar región
          setFormData((prev) => ({ ...prev, pac_com_id: "" }));
        })
        .catch((err) => console.error("Error cargando comunas:", err));
    }
  };

  const updateItsTablaEntry = (examKey, casillaIndex, updates) => {
    setItsTabla((prev) => {
      const next = { ...prev };
      const casillasActuales = [...(next[examKey] || [])];
      const actual = normalizeItsEntry(casillasActuales[casillaIndex]);
      casillasActuales[casillaIndex] = { ...actual, ...updates };
      next[examKey] = casillasActuales;

      const examenesMarcados = ITS_TABLA_CONFIG.filter((examen) =>
        (next[examen.key] || []).some((entry) => {
          const resultado = entry?.resultado ?? "";
          const fecha = entry?.fecha ?? "";
          return String(resultado).trim() !== "" || String(fecha).trim() !== "";
        }),
      ).map((examen) => examen.key);

      setFormData((prevForm) => ({
        ...prevForm,
        pac_its_vih: examenesMarcados,
      }));

      return next;
    });
  };

  const handleItsTablaChange = (examKey, casillaIndex, value) => {
    dirtyPacienteFieldsRef.current.add("pac_its_vih");
    dirtyPacienteFieldsRef.current.add("pac_exam_resultados");
    updateItsTablaEntry(examKey, casillaIndex, { resultado: value });
  };

  const handleItsTablaDateChange = (examKey, casillaIndex, value) => {
    dirtyPacienteFieldsRef.current.add("pac_its_vih");
    dirtyPacienteFieldsRef.current.add("pac_exam_resultados");
    updateItsTablaEntry(examKey, casillaIndex, { fecha: value });
  };

  // Handler especial para RUT con guión automático
  const handleRutChange = (e) => {
    let value = e.target.value.replace(/[^0-9kK]/g, "").toUpperCase();

    if (value.length > 9) {
      value = value.slice(0, 9);
    }

    let formatted = value;
    if (value.length > 1) {
      formatted = value.slice(0, -1) + "-" + value.slice(-1);
    }

    setFormData((prev) => ({ ...prev, pac_rut: formatted }));
    dirtyPacienteFieldsRef.current.add("pac_rut");
  };

  const handleRutBlur = async () => {
    const rut = String(formData.pac_rut || "").trim();
    if (!rut) return;

    if (!validateRutChileno(rut)) return;

    try {
      setIsLoadingDemograficos(true);

      const response = await fetch(
        `${prefix}/backnd/partos/ajax/trak/paciente/${encodeURIComponent(rut)}`,
        {
          headers: {
            Accept: "application/json",
            "X-Requested-With": "XMLHttpRequest",
          },
        },
      );

      const payload = await response.json().catch(() => ({}));
      if (!response.ok || payload?.success === false) {
        return;
      }

      const trak = payload?.data || {};
      const regionId = trak.pac_region ? String(trak.pac_region) : "";
      const comunaId = trak.pac_com_id ? String(trak.pac_com_id) : "";

      if (regionId) {
        fetch(`${prefix}/backnd/partos/ajax/comunas-por-region/${regionId}`)
          .then((res) => res.json())
          .then((data) => {
            setComunas(Array.isArray(data) ? data : []);
          })
          .catch((err) =>
            console.error("Error cargando comunas desde region TRAK:", err),
          );
      } else {
        setComunas([]);
      }

      setFormData((prev) => ({
        ...prev,
        pac_name: trak.pac_name ?? "",
        pac_sec_name: trak.pac_sec_name ?? "",
        pac_last_name: trak.pac_last_name ?? "",
        pac_sec_last_name: trak.pac_sec_last_name ?? "",
        pac_fingreso: trak.pac_fingreso ?? "",
        pac_edad: trak.pac_edad ?? "",
        pac_pais_id: trak.pac_pais_id ? String(trak.pac_pais_id) : "",
        pac_dir: trak.pac_dir ?? "",
        pac_region: regionId,
        pac_com_id: comunaId,
      }));

      dirtyPacienteFieldsRef.current.add("pac_name");
      dirtyPacienteFieldsRef.current.add("pac_sec_name");
      dirtyPacienteFieldsRef.current.add("pac_last_name");
      dirtyPacienteFieldsRef.current.add("pac_sec_last_name");
      dirtyPacienteFieldsRef.current.add("pac_fingreso");
      dirtyPacienteFieldsRef.current.add("pac_edad");
      dirtyPacienteFieldsRef.current.add("pac_pais_id");
      dirtyPacienteFieldsRef.current.add("pac_dir");
      dirtyPacienteFieldsRef.current.add("pac_region");
      dirtyPacienteFieldsRef.current.add("pac_com_id");
    } catch (error) {
      console.error("Error cargando datos demograficos desde TRAK:", error);
    } finally {
      setIsLoadingDemograficos(false);
    }
  };

  // Manejar cambios en los datos del parto activo
  const handlePartoChange = (e) => {
    const { name, value, type, checked } = e.target;
    const currentDirty = dirtyPartosRef.current[activeTabIndex] || new Set();
    currentDirty.add(name);
    if (name === "p_ces_sin_control") {
      currentDirty.add("p_ces_nrocontroles");
    }
    if (name === "p_fecha_hora") {
      currentDirty.add("p_fecha");
    }
    dirtyPartosRef.current[activeTabIndex] = currentDirty;

    if (name === "p_ces_sin_control") {
      setPartos((prev) => {
        const newPartos = [...prev];
        newPartos[activeTabIndex] = {
          ...newPartos[activeTabIndex],
          p_ces_sin_control: checked,
          p_ces_nrocontroles: checked
            ? ""
            : newPartos[activeTabIndex].p_ces_nrocontroles,
        };
        return newPartos;
      });
      return;
    }

    // Manejo especial para checkboxes (arrays)
    if (type === "checkbox") {
      setPartos((prev) => {
        const updated = [...prev];
        const current = [...(updated[activeTabIndex][name] || [])];
        const nextValues = checked
          ? [...current, value]
          : current.filter((v) => v !== value);

        updated[activeTabIndex] = {
          ...updated[activeTabIndex],
          [name]: nextValues,
          ...(name === "p_analnofarm" && !nextValues.includes("OTRO")
            ? { p_analnofarm_otro: "" }
            : {}),
        };
        return updated;
      });
      return;
    }

    setPartos((prev) => {
      const newPartos = [...prev];
      const updates = { [name]: value };

      if (name === "p_fecha_hora") {
        updates.p_fecha = value ? `${value.replace("T", " ")}:00` : "";
      }

      if (name === "p_ces_nrocontroles" && value !== "") {
        updates.p_ces_sin_control = false;
      }

      // Si no hay inducción, bloquear y autocompletar motivo
      if (name === "p_induc") {
        if (value === "SIN INDUCCION") {
          updates.p_num_induc = "0";
        } else if (newPartos[activeTabIndex]?.p_num_induc === "0") {
          updates.p_num_induc = "";
        }
      }

      // Dependencia por Tipo de Parto: si no es cesárea, limpiar campos asociados
      if (name === "p_tip_parto") {
        if (!isTipoPartoCesarea(value)) {
          updates.p_ces_ind = "";
          updates.p_ces_tp = defaultNo;
          updates.p_profx_ces = defaultNo;
        } else if (!newPartos[activeTabIndex]?.p_ces_tp) {
          updates.p_ces_tp = defaultNo;
        }

        if (!String(value).toLowerCase().includes("instrumental")) {
          updates.p_parto_ins = "";
        }
      }

      // Si interrupción pasa a No, limpiar la causa
      if (name === "p_interr" && value === "No") {
        updates.p_causa_interr = "";
      }

      if (name === "p_rev_ins" && String(value).toLowerCase() === "no") {
        updates.p_prfx_rev_ins = defaultNo;
      }
      newPartos[activeTabIndex] = { ...newPartos[activeTabIndex], ...updates };
      return newPartos;
    });

    // Limpiar error del campo cuando el usuario escribe
    if (validationErrors[activeTabIndex]?.[name]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        if (newErrors[activeTabIndex]) {
          delete newErrors[activeTabIndex][name];
          // Si no quedan más errores en esta pestaña, eliminar la entrada
          if (Object.keys(newErrors[activeTabIndex]).length === 0) {
            delete newErrors[activeTabIndex];
          }
        }
        return newErrors;
      });
    }
  };

  // Agregar nueva pestaña de parto
  const addNewPartoTab = () => {
    setPartos((prev) => [...prev, getEmptyParto()]);
    setActiveTabIndex(partos.length); // Cambiar a la nueva pestaña
  };

  // Eliminar pestaña de parto
  const removePartoTab = (index) => {
    // No permitir eliminar si solo hay una pestaña
    if (partos.length <= 1) {
      alert(
        "Debe existir al menos un parto. No puedes eliminar la última pestaña.",
      );
      return;
    }

    // Confirmación antes de eliminar
    const partoLabel = partos[index].p_nro
      ? `N° ${partos[index].p_nro}`
      : `Parto ${index + 1}`;
    if (!confirm(`¿Estás seguro de eliminar la pestaña "${partoLabel}"?`)) {
      return;
    }

    // Eliminar la pestaña
    setPartos((prev) => prev.filter((_, i) => i !== index));

    const newDirtyPartos = {};
    Object.entries(dirtyPartosRef.current || {}).forEach(([key, valueSet]) => {
      const keyNum = parseInt(key, 10);
      if (keyNum < index) {
        newDirtyPartos[keyNum] = valueSet;
      } else if (keyNum > index) {
        newDirtyPartos[keyNum - 1] = valueSet;
      }
    });
    dirtyPartosRef.current = newDirtyPartos;

    // Ajustar la pestaña activa
    if (activeTabIndex >= partos.length - 1) {
      setActiveTabIndex(Math.max(0, partos.length - 2));
    } else if (activeTabIndex >= index) {
      setActiveTabIndex(Math.max(0, activeTabIndex - 1));
    }

    // Limpiar errores de validación de esta pestaña
    if (validationErrors[index]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[index];
        // Reindexar errores de pestañas posteriores
        const reindexed = {};
        Object.keys(newErrors).forEach((key) => {
          const keyNum = parseInt(key);
          if (keyNum > index) {
            reindexed[keyNum - 1] = newErrors[key];
          } else {
            reindexed[key] = newErrors[key];
          }
        });
        return reindexed;
      });
    }
  };

  // Cambiar de pestaña
  const changeTab = (index) => {
    setActiveTabIndex(index);
  };

  // Cancelar edición y cerrar panel
  const handleCancel = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
      setIsClosing(false);
      setIsOpen(false);
      setPacienteId(null);
      resetForm();

      // Emitir evento de que terminó la edición
      window.dispatchEvent(new CustomEvent("partos:editing-end"));
    }, 300);
  };

  // Enviar datos actualizados al servidor
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!pacienteId) {
      setNotification({
        type: "error",
        message: "No se ha seleccionado un paciente para editar",
      });
      setTimeout(() => setNotification(null), 5000);
      return;
    }

    // Validación RUT
    if (formData.pac_rut && formData.pac_rut.trim() !== "") {
      if (!validateRutChileno(formData.pac_rut)) {
        setNotification({
          type: "error",
          message:
            "RUT inválido. Debe ir sin puntos, con guión y dígito verificador correcto (ej: 12345678-9).",
        });
        setTimeout(() => setNotification(null), 5000);
        return;
      }
    }

    try {
      const token = document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute("content");
      const url = `${prefix}/backnd/partos/update/${pacienteId}`;
      const mapCampoPartoABackend = {
        p_tipodoc: "p_tipodoc",
        p_nro: "p_nro",
        p_cesf: "p_cesf",
        p_ces_nrocontroles: "p_ces_nrocontroles",
        p_ins: "p_ins",
        p_tip_gesta: "p_tip_gesta",
        p_fecha: "p_fecha",
        p_present: "p_present",
        p_fet_vm: "p_fet_vm",
        p_tip_parto: "p_tip_parto",
        p_ces_ind: "p_ces_ind",
        p_ces_tp: "p_ces_tp",
        p_profx_ces: "p_profx_ces",
        p_profx_tp_SGB: "p_profx_tp_SGB",
        p_induc: "p_induc",
        p_num_induc: "p_num_induc",
        p_num_tactos: "p_num_tac",
        p_rev_ins: "p_rev_ins",
        p_prfx_rev_ins: "p_prfx_rev_ins",
        p_parto_ins: "p_parto_ins",
        p_anest_intra: "p_anest",
        p_hora_anest: "p_hor_anest",
        p_analnofarm: "p_analnofarm",
        p_analnofarm_otro: "p_analnofarm",
        p_interr: "p_interr",
        p_causa_interr: "p_cau_interr",
        p_acel: "p_acel",
        p_anmio: "p_anmio",
        p_gesta: "p_gesta",
        p_para: "p_para",
        p_ive: "p_ive",
        p_causal: "p_causal",
        p_compl_inm: "p_compli",
        p_otr_int: "p_otr_int",
        p_no_farm: "p_no_farm",
        p_perine: "p_perine",
        p_pat_ter: "p_pat_ter",
        p_acm_pre: "p_acm_pre",
        p_acm_par: "p_acm_par",
        p_acm_relacion: "p_acompa",
        p_continuidad: "p_continuidad",
        p_rn_sexo: "p_rn_sx",
        p_rn_peso: "p_rn_pes",
        p_rn_talla: "p_rn_tll",
        p_rn_edad_gest: "p_rn_edg",
        p_rn_edad_ped: "p_rn_edp",
        p_rn_vivo: "p_rn_vivo",
        p_rn_tiempo_apego: "p_rn_apeg",
        p_rn_causa_no_apego: "p_rn_noapeg",
        p_apgar_min1: "p_apg1",
        p_apgar_min3: "p_apg3",
        p_apgar_min5: "p_apg5",
        p_apgar_min10: "p_apg10",
        p_resp_medico: "p_resp_med",
        p_resp_alumno: "p_resp_alm",
        p_resp_matrona: "p_resp_mtr",
        p_resp_matrona_rn: "p_resp_mtr_rn",
        p_resp_pediatra: "p_resp_ped",
        p_resp_anestesista: "p_resp_anst",
      };

      // Mapear partos del frontend al backend
      const mappedPartos = partos.map((p) => ({
        p_id: p.p_id || null,
        p_tipodoc: p.p_tipodoc,
        p_nro: p.p_nro,
        p_cesf: p.p_cesf || "",
        p_ces_nrocontroles: p.p_ces_nrocontroles,
        p_ins: p.p_ins,
        p_tip_gesta: p.p_tip_gesta,
        p_fecha:
          p.p_fecha ||
          (p.p_fecha_hora ? `${p.p_fecha_hora.replace("T", " ")}:00` : ""),
        p_present: p.p_present || "",
        p_fet_vm: p.p_fet_vm,
        p_tip_parto: p.p_tip_parto,
        p_ces_ind: normalizeCesareaIndicacion(p.p_ces_ind) || null,
        p_ces_tp: p.p_ces_tp,
        p_profx_ces: p.p_profx_ces,
        p_profx_tp_SGB: p.p_profx_tp_SGB,
        p_induc: p.p_induc,
        p_num_induc: p.p_num_induc,
        p_num_tac: p.p_num_tactos,
        p_rev_ins: p.p_rev_ins,
        p_prfx_rev_ins: p.p_prfx_rev_ins,
        p_parto_ins: p.p_parto_ins,
        p_anest: p.p_anest_intra,
        p_hor_anest: p.p_hora_anest,
        p_analnofarm: (() => {
          const arr = Array.isArray(p.p_analnofarm) ? p.p_analnofarm : [];
          const libre = (p.p_analnofarm_otro || "").trim();
          return arr
            .map((v) => (v === "OTRO" && libre ? `OTRO : ${libre}` : v))
            .join(",");
        })(),
        p_interr: p.p_interr,
        p_cau_interr: p.p_causa_interr,
        p_acel: p.p_acel,
        p_anmio: p.p_anmio,
        p_gesta: p.p_gesta,
        p_para: p.p_para,
        p_ive: p.p_ive,
        p_causal: p.p_causal,
        p_compli: Array.isArray(p.p_compl_inm)
          ? p.p_compl_inm.join(",")
          : p.p_compl_inm || "",
        p_otr_int: (() => {
          const arr = Array.isArray(p.p_otr_int) ? p.p_otr_int : [];
          const libre = (p.p_otr_int_libre || "").trim();
          return arr
            .map((v) => (v === "OTRO" && libre ? `OTRO : ${libre}` : v))
            .join(",");
        })(),
        p_acm_pre: p.p_acm_pre,
        p_acm_par: p.p_acm_par,
        p_acompa: p.p_acm_relacion,
        p_continuidad: p.p_continuidad,
        p_no_farm: (() => {
          const arr = Array.isArray(p.p_no_farm) ? p.p_no_farm : [];
          const libre = (p.p_no_farm_libre || "").trim();
          return arr.map((v) =>
            v === "OTRO : REGISTRO LIBRE" && libre ? `OTRO : ${libre}` : v,
          );
        })(),
        p_perine: Array.isArray(p.p_perine) ? p.p_perine : [],
        p_pat_ter: Array.isArray(p.p_pat_ter) ? p.p_pat_ter : [],
        p_rn_sx: p.p_rn_sexo,
        p_rn_pes: p.p_rn_peso,
        p_rn_tll: p.p_rn_talla,
        p_rn_edg: p.p_rn_edad_gest,
        p_rn_edp: p.p_rn_edad_ped,
        p_rn_vivo: p.p_rn_vivo,
        p_rn_apeg: p.p_rn_tiempo_apego,
        p_rn_noapeg: p.p_rn_causa_no_apego,
        p_apg1: p.p_apgar_min1,
        p_apg3: p.p_apgar_min3,
        p_apg5: p.p_apgar_min5,
        p_apg10: p.p_apgar_min10,
        p_resp_med: p.p_resp_medico,
        p_resp_alm: p.p_resp_alumno,
        p_resp_mtr: p.p_resp_matrona,
        p_resp_mtr_rn: p.p_resp_matrona_rn,
        p_resp_ped: p.p_resp_pediatra,
        p_resp_anst: p.p_resp_anestesista,
      }));

      const dirtyPartosPayload = {};
      Object.entries(dirtyPartosRef.current || {}).forEach(
        ([idx, fieldsSet]) => {
          const fieldsArray = Array.from(fieldsSet || []);
          const backendFields = fieldsArray
            .map((field) => mapCampoPartoABackend[field])
            .filter(Boolean);

          if (backendFields.length > 0) {
            dirtyPartosPayload[idx] = Array.from(new Set(backendFields));
          }
        },
      );

      // Preparar datos a enviar: paciente + partos
      const dataToSend = {
        ...formData,
        pac_its_vih: Array.isArray(formData.pac_its_vih)
          ? formData.pac_its_vih.join(",")
          : formData.pac_its_vih || "",
        pac_exam_resultados: normalizeItsTabla(itsTabla),
        partos: mappedPartos,
        _dirty_paciente: Array.from(dirtyPacienteFieldsRef.current || []),
        _dirty_partos: dirtyPartosPayload,
      };

      console.log("Actualizando paciente y partos:", {
        pacienteId,
        url,
        dataToSend,
      });

      const response = await fetch(url, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "X-CSRF-TOKEN": token,
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify(dataToSend),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        if (errorData?.errors) {
          // Parsear errores de validación
          const parsedErrors = {};
          let firstErrorTabIndex = null;

          Object.keys(errorData.errors).forEach((key) => {
            // Transformar 'partos.0.p_nro' a { '0': { 'p_nro': 'mensaje' } }
            if (key.startsWith("partos.")) {
              const match = key.match(/partos\.(\d+)\.(\w+)/);
              if (match) {
                const tabIndex = match[1];
                const fieldName = match[2];

                if (!parsedErrors[tabIndex]) {
                  parsedErrors[tabIndex] = {};
                }

                parsedErrors[tabIndex][fieldName] = errorData.errors[key][0];

                // Guardar el primer índice con error para cambiar a esa pestaña
                if (firstErrorTabIndex === null) {
                  firstErrorTabIndex = parseInt(tabIndex);
                }
              }
            }
          });

          setValidationErrors(parsedErrors);

          // Cambiar a la primera pestaña con error
          if (firstErrorTabIndex !== null) {
            setActiveTabIndex(firstErrorTabIndex);
          }

          // Crear mensaje descriptivo
          const errorMessages = Object.keys(parsedErrors)
            .map((tabIndex) => {
              const fields = Object.keys(parsedErrors[tabIndex]);
              const partoNum = parseInt(tabIndex) + 1;
              return `Parto ${partoNum}: ${fields.join(", ")} requerido(s)`;
            })
            .join(" | ");

          throw new Error(errorMessages || "Error de validación");
        } else if (errorData?.message) {
          throw new Error(errorData.message);
        } else {
          throw new Error("Error al actualizar el registro");
        }
      }

      const data = await response.json();

      // Limpiar errores de validación
      setValidationErrors({});

      setNotification({
        type: "success",
        message: "¡Paciente actualizado con éxito!",
      });
      setTimeout(() => setNotification(null), 2000);

      // Despachar evento para actualizar la lista y refrescar barras de progreso
      const updatedPacId = data?.data?.pac_id ?? pacienteId;
      try {
        window.sessionStorage.removeItem(`partos.progress.${updatedPacId}`);
      } catch {
        // sin accion: cache best-effort
      }
      window.dispatchEvent(
        new CustomEvent("partos:record-updated", {
          detail: {
            ...data,
            pac_id: updatedPacId,
          },
        }),
      );
      window.dispatchEvent(
        new CustomEvent("partos:set-active-tab", { detail: { tab: "partos" } }),
      );

      // Cerrar panel después de un momento
      setTimeout(() => {
        setIsOpen(false);
        setIsClosing(true);
        setTimeout(() => {
          setIsVisible(false);
          setIsClosing(false);
          setPacienteId(null);
          resetForm();

          // Emitir evento de que terminó la edición
          window.dispatchEvent(new CustomEvent("partos:editing-end"));
        }, 300);
      }, 1500);
    } catch (error) {
      console.error("Error:", error);
      setNotification({
        type: "error",
        message: error.message || "Hubo un error al actualizar el registro.",
      });
      setTimeout(() => setNotification(null), 5000);
    }
  };

  // Si no está visible, no renderizar nada
  if (!isVisible) return null;

  return (
    <div
      className={`transition-all duration-300 ease-in-out ${isClosing ? "animate-slideUp" : "animate-slideDown"}`}
    >
      {notification && (
        <div
          className={`fixed top-5 right-5 z-50 px-4 py-2 rounded shadow-lg text-white font-medium transition-opacity duration-300 ${notification.type === "success" ? "bg-emerald-500" : "bg-red-500"}`}
        >
          {notification.message}
        </div>
      )}

      <div className="w-full bg-slate-200 dark:bg-slate-700 p-4 rounded-b-lg shadow-md">
        {/* Historial del paciente - visible al editar */}
        {!isLoading && pacienteId && (
          <div className="mb-4">
            <HistorialPartos pacId={pacienteId} isOpen={true} showObs={false} />
          </div>
        )}

        {isLoading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
            <p className="mt-2 text-slate-600 dark:text-slate-300">
              Cargando datos...
            </p>
          </div>
        ) : (
          <form ref={formRef} onSubmit={handleSubmit} className="pb-8">
            <div className="text-slate-700 dark:text-slate-200 font-semibold mb-3 text-lg">
              Editar Paciente
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {/* Datos de Identificación */}
              <div className="md:col-span-4 bg-white dark:bg-slate-800 p-3 rounded-md">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Datos de Identificación
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                  <div>
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                        RUT <span className="text-red-500">*</span>
                      </label>
                      {isLoadingDemograficos && (
                        <div className="flex items-center gap-1.5 text-[11px] text-sky-600 dark:text-sky-300">
                          <span className="material-symbols-outlined text-sm animate-spin">
                            autorenew
                          </span>
                          <span>Cargando datos demograficos...</span>
                        </div>
                      )}
                    </div>
                    <input
                      type="text"
                      name="pac_rut"
                      value={formData.pac_rut}
                      onChange={handleRutChange}
                      onBlur={handleRutBlur}
                      placeholder="12345678-9"
                      required
                      className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Primer Nombre <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="pac_name"
                      value={formData.pac_name}
                      onChange={handleChange}
                      required
                      className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Segundo Nombre
                    </label>
                    <input
                      type="text"
                      name="pac_sec_name"
                      value={formData.pac_sec_name}
                      onChange={handleChange}
                      className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Apellido Paterno <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="pac_last_name"
                      value={formData.pac_last_name}
                      onChange={handleChange}
                      required
                      className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Apellido Materno <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="pac_sec_last_name"
                      value={formData.pac_sec_last_name}
                      onChange={handleChange}
                      required
                      className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Fecha de Ingreso<span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="pac_fingreso"
                      value={formData.pac_fingreso}
                      onChange={handleChange}
                      required
                      className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Edad
                    </label>
                    <input
                      type="number"
                      name="pac_edad"
                      value={formData.pac_edad}
                      onChange={handleChange}
                      className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Nacionalidad <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="pac_pais_id"
                      value={formData.pac_pais_id}
                      onChange={handleChange}
                      required
                      className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">Seleccione país</option>
                      {paisesList.map((pais) => (
                        <option key={pais.pais_id} value={pais.pais_id}>
                          {pais.pais_nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              {/* Dirección */}
              <div className="md:col-span-4 bg-white dark:bg-slate-800 p-3 rounded-md">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Dirección
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Región
                    </label>
                    <select
                      name="pac_region"
                      value={formData.pac_region}
                      onChange={handleChange}
                      className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">Seleccione región</option>
                      {regionesList.map((region) => (
                        <option key={region.reg_id} value={region.reg_id}>
                          {region.reg_nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Comuna
                    </label>
                    <select
                      name="pac_com_id"
                      value={formData.pac_com_id}
                      onChange={handleChange}
                      disabled={!formData.pac_region || comunas.length === 0}
                      className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="">Seleccione comuna</option>
                      {comunas.map((comuna) => (
                        <option key={comuna.com_id} value={comuna.com_id}>
                          {comuna.com_nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Dirección
                    </label>
                    <input
                      type="text"
                      name="pac_dir"
                      value={formData.pac_dir}
                      onChange={handleChange}
                      className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      CESFAM/Centro
                    </label>
                    <select
                      name="pac_ces"
                      value={formData.pac_ces}
                      onChange={handleChange}
                      className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">Seleccione CESFAM</option>
                      {Object.entries(cesfamPorComuna).map(
                        ([comuna, lista]) => (
                          <optgroup key={comuna} label={comuna}>
                            {lista.map((nombre) => (
                              <option
                                key={`${comuna}-${nombre}`}
                                value={nombre}
                              >
                                {nombre}
                              </option>
                            ))}
                          </optgroup>
                        ),
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      CESFAM/Centro (ingreso manual)
                    </label>
                    <input
                      type="text"
                      name="pac_ces"
                      value={formData.pac_ces}
                      onChange={handleChange}
                      placeholder="Ingrese si no está en el listado..."
                      className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-slate-100 dark:disabled:bg-slate-600 disabled:cursor-not-allowed"
                    />
                    {formData.pac_ces &&
                      !cesfamLista.includes(formData.pac_ces) && (
                        <p className="text-[10px] text-amber-500 mt-0.5">
                          Se guardará como CESFAM manual.
                        </p>
                      )}
                  </div>
                </div>
              </div>

              {/* Datos SocioDemográficos */}
              <div className="md:col-span-4 bg-white dark:bg-slate-800 p-3 rounded-md">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Datos SocioDemográficos
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Pueblo Originario
                    </label>
                    <select
                      name="pac_pueblo_o"
                      value={formData.pac_pueblo_o}
                      onChange={handleChange}
                      className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {siNoOpciones.map((opcion) => (
                        <option key={opcion} value={opcion}>
                          {opcion}
                        </option>
                      ))}
                    </select>

                    <div className="mt-3">
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Previsión
                      </label>
                      <select
                        name="pac_prev"
                        value={formData.pac_prev}
                        onChange={handleChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="">Seleccione previsión</option>
                        {previsionOpciones.map((opcion) => (
                          <option key={opcion} value={opcion}>
                            {opcion}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="md:col-span-3">
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
                      Examenes Prenatales
                    </label>
                    <div className="w-full overflow-x-auto border border-slate-300 dark:border-slate-600 rounded">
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
                                    className="px-2 py-1.5 min-w-[220px]"
                                  >
                                    {indexCasilla < examen.casillas ? (
                                      <div className="flex items-center gap-2">
                                        <select
                                          value={
                                            itsTabla[examen.key]?.[indexCasilla]
                                              ?.resultado || ""
                                          }
                                          onChange={(e) =>
                                            handleItsTablaChange(
                                              examen.key,
                                              indexCasilla,
                                              e.target.value,
                                            )
                                          }
                                          className="w-1/2 min-w-[120px] dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-2 py-1.5 text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                                        >
                                          <option value="">Seleccione</option>
                                          {examen.opciones.map((opcion) => (
                                            <option key={opcion} value={opcion}>
                                              {opcion}
                                            </option>
                                          ))}
                                        </select>
                                        <input
                                          type="date"
                                          value={
                                            itsTabla[examen.key]?.[indexCasilla]
                                              ?.fecha || ""
                                          }
                                          onChange={(e) =>
                                            handleItsTablaDateChange(
                                              examen.key,
                                              indexCasilla,
                                              e.target.value,
                                            )
                                          }
                                          className="w-1/2 min-w-[120px] dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-2 py-1.5 text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                                        />
                                      </div>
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
                </div>
              </div>

              {/* Historial Obstétrico */}
              <div className="md:col-span-4 bg-white dark:bg-slate-800 p-3 rounded-md">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Historial Obstétrico
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Embarazos previos
                    </label>
                    <input
                      type="number"
                      name="pac_emb_ant"
                      value={formData.pac_emb_ant}
                      onChange={handleChange}
                      className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Partos previos
                    </label>
                    <input
                      type="number"
                      name="pac_partos_ant"
                      value={formData.pac_partos_ant}
                      onChange={handleChange}
                      className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* SEPARADOR */}
            <div className="my-6 border-t-2 border-slate-300 dark:border-slate-600 opacity-40"></div>

            {/* INFORMACIÓN DEL PARTO */}
            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-lg">
              {/* Header con título */}
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">
                Información del Parto
              </h2>

              {/* Pestañas de partos */}
              <div className="flex items-center gap-1 mb-4 border-b border-slate-300 dark:border-slate-700">
                {partos.map((parto, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => changeTab(index)}
                    className={`px-4 py-2 rounded-t-md font-medium text-sm transition-colors relative group ${
                      activeTabIndex === index
                        ? "bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 border-b-2 border-emerald-600 dark:border-emerald-400"
                        : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600"
                    } ${validationErrors[index] ? "ring-2 ring-red-500" : ""}`}
                  >
                    <span className="pr-5">
                      {parto.p_nro
                        ? `N° ${parto.p_nro}`
                        : `Nuevo Parto ${index + 1}`}
                      {validationErrors[index] && (
                        <span
                          className="ml-1 text-red-500 font-bold"
                          data-tippy-content="Contiene errores"
                        >
                          ⚠️
                        </span>
                      )}
                    </span>

                    {/* Botón X para eliminar pestaña */}
                    {partos.length > 1 && (
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          removePartoTab(index);
                        }}
                        className="absolute right-1 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center rounded-full bg-red-500 hover:bg-red-600 text-white text-xs font-bold cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                        data-tippy-content="Eliminar pestaña"
                      >
                        ×
                      </span>
                    )}
                  </button>
                ))}

                {/* Botón para agregar nueva pestaña */}
                <button
                  type="button"
                  onClick={addNewPartoTab}
                  className="ml-2 w-8 h-8 flex items-center justify-center rounded bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-lg transition-colors"
                  data-tippy-content="Agregar nuevo parto"
                >
                  +
                </button>
              </div>

              {/* Contenido de la pestaña activa */}
              <div className="space-y-4">
                {/* Datos del Parto */}
                <div className="bg-white dark:bg-slate-800 p-3 rounded-md">
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">
                    Datos del Parto
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Tipo de Documento
                      </label>
                      <select
                        name="p_tipodoc"
                        value={partos[activeTabIndex].p_tipodoc}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        {CERT_DEF_OPCIONES.map((opcion) => (
                          <option key={opcion} value={opcion}>
                            {opcion}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        N° Comprobante Parto{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="p_nro"
                        value={partos[activeTabIndex].p_nro}
                        onChange={handlePartoChange}
                        required
                        className={`w-full dark:text-white rounded px-3 py-2 text-sm outline-none transition-all ${
                          validationErrors[activeTabIndex]?.p_nro
                            ? "border-2 border-red-500 ring-2 ring-red-200 bg-red-50 dark:bg-red-900/20"
                            : "border border-slate-300 dark:border-slate-600 dark:bg-slate-700 focus:ring-2 focus:ring-emerald-500"
                        }`}
                        placeholder="Ingrese el número de comprobante"
                      />
                      {validationErrors[activeTabIndex]?.p_nro && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                          {validationErrors[activeTabIndex].p_nro}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Parto Prehospitalario
                      </label>
                      <select
                        name="p_ins"
                        value={partos[activeTabIndex].p_ins}
                        onChange={handlePartoChange}
                        data-tippy-content={
                          pInsOpciones.find(
                            (o) => o.value === partos[activeTabIndex].p_ins,
                          )?.tip ??
                          "Seleccione una opción para ver la descripción."
                        }
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option
                          value=""
                          data-tippy-content="Seleccione una opción para ver su descripción."
                        >
                          Seleccione tipo de parto
                        </option>
                        {pInsOpciones.map((opt) => (
                          <option
                            key={opt.value}
                            value={opt.value}
                            data-tippy-content={opt.tip || opt.value}
                          >
                            {opt.value}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Tipo De Gestación
                      </label>
                      <div className="flex gap-4 mt-2">
                        {tipoGestaOpciones.map((opcion) => (
                          <label
                            key={opcion}
                            className="flex items-center gap-1"
                          >
                            <input
                              type="radio"
                              name="p_tip_gesta"
                              value={opcion}
                              checked={
                                partos[activeTabIndex].p_tip_gesta === opcion
                              }
                              onChange={handlePartoChange}
                              className="text-emerald-500"
                            />
                            <span className="text-sm dark:text-slate-300">
                              {opcion}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Fecha y Hora del Parto
                      </label>
                      <input
                        type="datetime-local"
                        name="p_fecha_hora"
                        value={partos[activeTabIndex].p_fecha_hora}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        CESFAM/Centro
                      </label>
                      <select
                        name="p_cesf"
                        value={partos[activeTabIndex].p_cesf}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="">Seleccione CESFAM</option>
                        {Object.entries(cesfamPorComuna).map(
                          ([comuna, lista]) => (
                            <optgroup key={comuna} label={comuna}>
                              {lista.map((nombre) => (
                                <option
                                  key={`${comuna}-${nombre}`}
                                  value={nombre}
                                >
                                  {nombre}
                                </option>
                              ))}
                            </optgroup>
                          ),
                        )}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        CESFAM/Centro (ingreso manual)
                      </label>
                      <input
                        type="text"
                        name="p_cesf"
                        value={partos[activeTabIndex].p_cesf}
                        onChange={handlePartoChange}
                        placeholder="Ingrese si no está en el listado..."
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-slate-100 dark:disabled:bg-slate-600 disabled:cursor-not-allowed"
                      />
                      {partos[activeTabIndex].p_cesf &&
                        !cesfamLista.includes(
                          partos[activeTabIndex].p_cesf,
                        ) && (
                          <p className="text-[10px] text-amber-500 mt-0.5">
                            Se guardará como CESFAM manual.
                          </p>
                        )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        N° de Controles CESFAM
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          name="p_ces_nrocontroles"
                          value={partos[activeTabIndex].p_ces_nrocontroles}
                          onChange={handlePartoChange}
                          min="0"
                          disabled={!!partos[activeTabIndex].p_ces_sin_control}
                          className="w-1/2 dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-slate-100 dark:disabled:bg-slate-600 disabled:cursor-not-allowed"
                        />
                        <label className="w-1/2 h-[38px] flex items-center gap-2 border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700">
                          <input
                            type="checkbox"
                            name="p_ces_sin_control"
                            checked={!!partos[activeTabIndex].p_ces_sin_control}
                            onChange={handlePartoChange}
                            className="rounded border-slate-400 text-emerald-500 focus:ring-emerald-500"
                          />
                          <span>Sin control</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Presentación y Tipo de Parto */}
                <div className="bg-white dark:bg-slate-800 p-3 rounded-md">
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">
                    Presentación y Tipo de Parto
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Presentación
                      </label>
                      <div className="flex gap-4 mt-2">
                        {PRESENTACION_OPCIONES.map((opcion) => (
                          <label
                            key={opcion}
                            className="flex items-center gap-2 text-sm dark:text-slate-300 cursor-pointer"
                          >
                            <input
                              type="radio"
                              name="p_present"
                              value={opcion}
                              checked={
                                partos[activeTabIndex].p_present === opcion
                              }
                              onChange={handlePartoChange}
                              className="text-emerald-500"
                            />
                            {opcion}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Feto Al Ingreso Al Box
                      </label>
                      <div className="flex gap-4 mt-2">
                        {fetoVmOpciones.map((opcion) => (
                          <label
                            key={opcion}
                            className="flex items-center gap-1"
                          >
                            <input
                              type="radio"
                              name="p_fet_vm"
                              value={opcion}
                              checked={
                                partos[activeTabIndex].p_fet_vm === opcion
                              }
                              onChange={handlePartoChange}
                              className="text-emerald-500"
                            />
                            <span className="text-sm dark:text-slate-300">
                              {opcion}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Gesta
                      </label>
                      <input
                        type="number"
                        name="p_gesta"
                        value={partos[activeTabIndex].p_gesta}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Para
                      </label>
                      <input
                        type="number"
                        name="p_para"
                        value={partos[activeTabIndex].p_para}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Tipo de Parto y Cesárea */}
                <div className="bg-white dark:bg-slate-800 p-3 rounded-md">
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">
                    Tipo de Parto y Cesárea
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Tipo De Parto
                      </label>
                      <select
                        name="p_tip_parto"
                        value={partos[activeTabIndex].p_tip_parto}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="">Seleccione Tipo De Parto</option>
                        {tipoPartoOpciones.map((opcion) => (
                          <option key={opcion} value={opcion}>
                            {opcion}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Cesárea Indicación
                      </label>
                      <select
                        name="p_ces_ind"
                        value={partos[activeTabIndex].p_ces_ind}
                        onChange={handlePartoChange}
                        disabled={
                          !isTipoPartoCesarea(
                            partos[activeTabIndex].p_tip_parto,
                          )
                        }
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-slate-100 dark:disabled:bg-slate-600 disabled:text-slate-500 dark:disabled:text-slate-300 disabled:cursor-not-allowed"
                      >
                        {Array.isArray(cesareaIndOpciones) &&
                          cesareaIndOpciones.map((opcion) => (
                            <option
                              key={opcion}
                              value={isCesareaPlaceholder(opcion) ? "" : opcion}
                            >
                              {opcion}
                            </option>
                          ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Cesárea Con Trabajo De Parto
                      </label>
                      <div
                        className={`flex gap-4 mt-2 transition-opacity ${!isTipoPartoCesarea(partos[activeTabIndex].p_tip_parto) ? "opacity-40 pointer-events-none" : ""}`}
                      >
                        {siNoOpciones.map((v) => (
                          <label key={v} className="flex items-center gap-1">
                            <input
                              type="radio"
                              name="p_ces_tp"
                              value={v}
                              checked={partos[activeTabIndex].p_ces_tp === v}
                              onChange={handlePartoChange}
                              disabled={
                                !isTipoPartoCesarea(
                                  partos[activeTabIndex].p_tip_parto,
                                )
                              }
                              className="text-emerald-500"
                            />
                            <span className="text-sm dark:text-slate-300">
                              {v.toUpperCase()}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Profiláxis Cesárea
                      </label>
                      <div
                        className={`flex gap-4 mt-2 transition-opacity ${!isTipoPartoCesarea(partos[activeTabIndex].p_tip_parto) ? "opacity-40 pointer-events-none" : ""}`}
                      >
                        {siNoOpciones.map((v) => (
                          <label key={v} className="flex items-center gap-1">
                            <input
                              type="radio"
                              name="p_profx_ces"
                              value={v}
                              checked={partos[activeTabIndex].p_profx_ces === v}
                              onChange={handlePartoChange}
                              disabled={
                                !isTipoPartoCesarea(
                                  partos[activeTabIndex].p_tip_parto,
                                )
                              }
                              className="text-emerald-500"
                            />
                            <span className="text-sm dark:text-slate-300">
                              {v.toUpperCase()}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Profiláxis SGB
                      </label>
                      <div className="flex gap-4 mt-2">
                        {siNoOpciones.map((v) => (
                          <label key={v} className="flex items-center gap-1">
                            <input
                              type="radio"
                              name="p_profx_tp_SGB"
                              value={v}
                              checked={
                                partos[activeTabIndex].p_profx_tp_SGB === v
                              }
                              onChange={handlePartoChange}
                              className="text-emerald-500"
                            />
                            <span className="text-sm dark:text-slate-300">
                              {v.toUpperCase()}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Inducción y Revisión */}
                <div className="bg-white dark:bg-slate-800 p-3 rounded-md">
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">
                    Inicio de Trabajo de Parto
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Inducción
                      </label>
                      <select
                        name="p_induc"
                        value={partos[activeTabIndex].p_induc}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="">Seleccione la Inducción</option>
                        {induccionOpciones.map((opcion) => (
                          <option key={opcion} value={opcion}>
                            {opcion}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Motivo de Inducción
                      </label>
                      <input
                        type="text"
                        name="p_num_induc"
                        value={partos[activeTabIndex].p_num_induc}
                        onChange={handlePartoChange}
                        disabled={
                          partos[activeTabIndex].p_induc === "SIN INDUCCION"
                        }
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-slate-600 dark:disabled:text-slate-300 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Numero De Tactos
                      </label>
                      <input
                        type="number"
                        name="p_num_tactos"
                        value={partos[activeTabIndex].p_num_tactos}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Aceleración Intraparto(Conducción Oxitócica)
                      </label>
                      <div className="flex gap-4 mt-2">
                        {siNoOpciones.map((v) => (
                          <label key={v} className="flex items-center gap-1">
                            <input
                              type="radio"
                              name="p_acel"
                              value={v}
                              checked={partos[activeTabIndex].p_acel === v}
                              onChange={handlePartoChange}
                              className="text-emerald-500"
                            />
                            <span className="text-sm dark:text-slate-300">
                              {v.toUpperCase()}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Anmiotomía
                      </label>
                      <div className="flex gap-4 mt-2">
                        {siNoOpciones.map((v) => (
                          <label key={v} className="flex items-center gap-1">
                            <input
                              type="radio"
                              name="p_anmio"
                              value={v}
                              checked={partos[activeTabIndex].p_anmio === v}
                              onChange={handlePartoChange}
                              className="text-emerald-500"
                            />
                            <span className="text-sm dark:text-slate-300">
                              {v.toUpperCase()}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Revisión Instrumental */}
                <div className="bg-white dark:bg-slate-800 p-3 rounded-md">
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">
                    Revisión Instrumental
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Revisión Instrumental (R.I.)
                      </label>
                      <div className="flex gap-4 mt-2">
                        {siNoOpciones.map((v) => (
                          <label key={v} className="flex items-center gap-1">
                            <input
                              type="radio"
                              name="p_rev_ins"
                              value={v}
                              checked={partos[activeTabIndex].p_rev_ins === v}
                              onChange={handlePartoChange}
                              className="text-emerald-500"
                            />
                            <span className="text-sm dark:text-slate-300">
                              {v.toUpperCase()}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Profilaxis en Revisión Instrumental
                      </label>
                      <div
                        className={`flex gap-4 mt-2 transition-opacity ${String(partos[activeTabIndex].p_rev_ins || "").toLowerCase() === "no" ? "opacity-40 pointer-events-none" : ""}`}
                      >
                        {siNoOpciones.map((v) => (
                          <label key={v} className="flex items-center gap-1">
                            <input
                              type="radio"
                              name="p_prfx_rev_ins"
                              value={v}
                              checked={
                                partos[activeTabIndex].p_prfx_rev_ins === v
                              }
                              onChange={handlePartoChange}
                              disabled={
                                String(
                                  partos[activeTabIndex].p_rev_ins || "",
                                ).toLowerCase() === "no"
                              }
                              className="text-emerald-500"
                            />
                            <span className="text-sm dark:text-slate-300">
                              {v.toUpperCase()}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Profilaxis en Parto Instrumental (Fórceps o Vacuum)
                      </label>
                      <div
                        className={`flex gap-4 mt-2 transition-opacity ${
                          !String(partos[activeTabIndex].p_tip_parto || "")
                            .toLowerCase()
                            .includes("instrumental")
                            ? "opacity-40 pointer-events-none"
                            : ""
                        }`}
                      >
                        {PARTO_INSTRUMENTAL_OPCIONES.map((v) => (
                          <label key={v} className="flex items-center gap-1">
                            <input
                              type="radio"
                              name="p_parto_ins"
                              value={v}
                              checked={partos[activeTabIndex].p_parto_ins === v}
                              onChange={handlePartoChange}
                              disabled={
                                !String(
                                  partos[activeTabIndex].p_tip_parto || "",
                                )
                                  .toLowerCase()
                                  .includes("instrumental")
                              }
                              className="text-emerald-500"
                            />
                            <span className="text-sm dark:text-slate-300">
                              {v.toUpperCase()}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Analgesia farmacologica */}
                <div className="bg-white dark:bg-slate-800 p-3 rounded-md">
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">
                    Analgesia Farmacologica
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Anestesia Intraparto
                      </label>
                      <select
                        name="p_anest_intra"
                        value={partos[activeTabIndex].p_anest_intra}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="">
                          Seleccione Anestesia Intraparto
                        </option>
                        {anestesiaIntraOpciones.map((opcion) => (
                          <option key={opcion} value={opcion}>
                            {opcion}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Hora Anestesia
                      </label>
                      <input
                        type="time"
                        name="p_hora_anest"
                        value={partos[activeTabIndex].p_hora_anest}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Analgesia no farmacologica */}
                <div className="bg-white dark:bg-slate-800 p-3 rounded-md">
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">
                    Analgesia no farmacologica
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {ANALGESIA_NO_FARM_OPCIONES.map((opcion) => (
                      <label
                        key={opcion}
                        className="flex items-center gap-2 text-sm dark:text-slate-300 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          name="p_analnofarm"
                          value={opcion}
                          checked={
                            Array.isArray(
                              partos[activeTabIndex].p_analnofarm,
                            ) &&
                            partos[activeTabIndex].p_analnofarm.includes(opcion)
                          }
                          onChange={handlePartoChange}
                          className="text-emerald-500 rounded"
                        />
                        {opcion === "OTRO" ? "OTRO (TEXTO LIBRE)" : opcion}
                      </label>
                    ))}
                    {Array.isArray(partos[activeTabIndex].p_analnofarm) &&
                      partos[activeTabIndex].p_analnofarm.includes("OTRO") && (
                        <div className="md:col-start-2">
                          <input
                            type="text"
                            name="p_analnofarm_otro"
                            value={partos[activeTabIndex].p_analnofarm_otro}
                            onChange={handlePartoChange}
                            maxLength={43}
                            placeholder="Ingrese detalle"
                            className="w-full max-w-xs dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                      )}
                  </div>
                </div>

                {/* IVE */}
                <div className="bg-white dark:bg-slate-800 p-3 rounded-md">
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">
                    IVE
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        IVE
                      </label>
                      <div className="flex gap-4 mt-2">
                        {siNoOpciones.map((v) => (
                          <label key={v} className="flex items-center gap-1">
                            <input
                              type="radio"
                              name="p_ive"
                              value={v}
                              checked={partos[activeTabIndex].p_ive === v}
                              onChange={handlePartoChange}
                              className="text-emerald-500"
                            />
                            <span className="text-sm dark:text-slate-300">
                              {v.toUpperCase()}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Causal (IVE)
                      </label>
                      <input
                        type="text"
                        name="p_causal"
                        value={partos[activeTabIndex].p_causal}
                        onChange={handlePartoChange}
                        disabled={
                          String(
                            partos[activeTabIndex].p_ive || "",
                          ).toLowerCase() === "no"
                        }
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-slate-100 dark:disabled:bg-slate-600 disabled:text-slate-500 dark:disabled:text-slate-300 disabled:cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Complicaciones */}
                  <div className="bg-white dark:bg-slate-800 p-3 rounded-md">
                    <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">
                      Complicaciones
                    </h3>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                      Complicaciones Inmediatas
                    </label>
                    <div className="flex flex-col gap-1">
                      {complInm.map((op) => (
                        <label
                          key={op}
                          className="flex items-center gap-2 text-sm dark:text-slate-300 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            name="p_compl_inm"
                            value={op}
                            checked={
                              Array.isArray(
                                partos[activeTabIndex].p_compl_inm,
                              ) &&
                              partos[activeTabIndex].p_compl_inm.includes(op)
                            }
                            onChange={handlePartoChange}
                            className="text-emerald-500 rounded"
                          />
                          {op}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Otras Intervenciones */}
                  <div className="bg-white dark:bg-slate-800 p-3 rounded-md">
                    <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">
                      Otras Intervenciones
                    </h3>
                    <div className="flex flex-col gap-1">
                      {otrInt.map((op) => (
                        <label
                          key={op}
                          className="flex items-center gap-2 text-sm dark:text-slate-300 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            name="p_otr_int"
                            value={op}
                            checked={
                              Array.isArray(partos[activeTabIndex].p_otr_int) &&
                              partos[activeTabIndex].p_otr_int.includes(op)
                            }
                            onChange={handlePartoChange}
                            className="text-emerald-500 rounded"
                          />
                          {op}
                        </label>
                      ))}
                      {Array.isArray(partos[activeTabIndex].p_otr_int) &&
                        partos[activeTabIndex].p_otr_int.includes("OTRO") && (
                          <input
                            type="text"
                            name="p_otr_int_libre"
                            value={partos[activeTabIndex].p_otr_int_libre}
                            onChange={handlePartoChange}
                            placeholder="Describa la intervención..."
                            className="mt-1 w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        )}
                    </div>
                  </div>
                </div>

                {/* Periné y Patologías */}
                <div className="bg-white dark:bg-slate-800 p-3 rounded-md">
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">
                    Periné y Patologías
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                        Periné
                      </label>
                      <div className="flex flex-col gap-1">
                        {perine.map((op) => (
                          <label
                            key={op}
                            className="flex items-center gap-2 text-sm dark:text-slate-300"
                          >
                            <input
                              type="checkbox"
                              name="p_perine"
                              value={op}
                              checked={partos[activeTabIndex].p_perine.includes(
                                op,
                              )}
                              onChange={handlePartoChange}
                              className="text-emerald-500 rounded"
                            />
                            {op}
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                        Patologías al Término del Embarazo
                      </label>
                      <div className="flex flex-col gap-1 max-h-40 overflow-y-auto border border-slate-200 dark:border-slate-600 rounded p-2">
                        {patTer.map((op) => (
                          <label
                            key={op}
                            className="flex items-start gap-2 text-xs dark:text-slate-300 py-0.5"
                          >
                            <input
                              type="checkbox"
                              name="p_pat_ter"
                              value={op}
                              checked={partos[
                                activeTabIndex
                              ].p_pat_ter.includes(op)}
                              onChange={handlePartoChange}
                              className="mt-0.5 text-emerald-500 rounded shrink-0"
                            />
                            {op}
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Acompañante y Continuidad */}
                <div className="bg-white dark:bg-slate-800 p-3 rounded-md">
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">
                    Acompañante y Continuidad
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Acompañante Pre-parto
                      </label>
                      <div className="flex gap-4 mt-2">
                        {siNoOpciones.map((v) => (
                          <label key={v} className="flex items-center gap-1">
                            <input
                              type="radio"
                              name="p_acm_pre"
                              value={v}
                              checked={partos[activeTabIndex].p_acm_pre === v}
                              onChange={handlePartoChange}
                              className="text-emerald-500"
                            />
                            <span className="text-sm dark:text-slate-300">
                              {v.toUpperCase()}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Acompañante Parto
                      </label>
                      <div className="flex gap-4 mt-2">
                        {siNoOpciones.map((v) => (
                          <label key={v} className="flex items-center gap-1">
                            <input
                              type="radio"
                              name="p_acm_par"
                              value={v}
                              checked={partos[activeTabIndex].p_acm_par === v}
                              onChange={handlePartoChange}
                              className="text-emerald-500"
                            />
                            <span className="text-sm dark:text-slate-300">
                              {v.toUpperCase()}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Relación Acompañante
                      </label>
                      <div className="flex gap-4 mt-2">
                        {acompananteRelacionOpciones.map((v) => (
                          <label key={v} className="flex items-center gap-1">
                            <input
                              type="radio"
                              name="p_acm_relacion"
                              value={v}
                              checked={
                                partos[activeTabIndex].p_acm_relacion === v
                              }
                              onChange={handlePartoChange}
                              className="text-emerald-500"
                            />
                            <span className="text-sm dark:text-slate-300">
                              {v}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Continuidad en Atención
                      </label>
                      <div className="flex gap-4 mt-2">
                        {siNoOpciones.map((v) => (
                          <label key={v} className="flex items-center gap-1">
                            <input
                              type="radio"
                              name="p_continuidad"
                              value={v}
                              checked={
                                partos[activeTabIndex].p_continuidad === v
                              }
                              onChange={handlePartoChange}
                              className="text-emerald-500"
                            />
                            <span className="text-sm dark:text-slate-300">
                              {v.toUpperCase()}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Información del Recién Nacido */}
                <div className="bg-white dark:bg-slate-800 p-3 rounded-md">
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">
                    Información del Recién Nacido
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Sexo
                      </label>
                      <select
                        name="p_rn_sexo"
                        value={partos[activeTabIndex].p_rn_sexo}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="">- Seleccione -</option>
                        {rnSexoOpciones.map((opcion) => (
                          <option key={opcion} value={opcion}>
                            {opcion}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Peso (gr)
                      </label>
                      <input
                        type="number"
                        name="p_rn_peso"
                        value={partos[activeTabIndex].p_rn_peso}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Talla (cm)
                      </label>
                      <input
                        type="number"
                        name="p_rn_talla"
                        value={partos[activeTabIndex].p_rn_talla}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Edad Gestacional(Semanas)
                      </label>
                      <input
                        type="number"
                        name="p_rn_edad_gest"
                        value={partos[activeTabIndex].p_rn_edad_gest}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Edad Pediátrica(Semanas)
                      </label>
                      <input
                        type="number"
                        name="p_rn_edad_ped"
                        value={partos[activeTabIndex].p_rn_edad_ped}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Vivo
                      </label>
                      <div className="flex gap-4 mt-2">
                        {siNoOpciones.map((opcion) => (
                          <label
                            key={opcion}
                            className="flex items-center gap-1"
                          >
                            <input
                              type="radio"
                              name="p_rn_vivo"
                              value={opcion}
                              checked={
                                partos[activeTabIndex].p_rn_vivo === opcion
                              }
                              onChange={handlePartoChange}
                              className="text-emerald-500"
                            />
                            <span className="text-sm dark:text-slate-300">
                              {String(opcion).toUpperCase()}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Tiempo Apego
                      </label>
                      <input
                        type="text"
                        name="p_rn_tiempo_apego"
                        value={partos[activeTabIndex].p_rn_tiempo_apego}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Causa No Apego RN
                      </label>
                      <select
                        name="p_rn_causa_no_apego"
                        value={partos[activeTabIndex].p_rn_causa_no_apego}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="">-- Seleccionar --</option>
                        {rnCausaNoApegoOpciones.map((op) => (
                          <option key={op} value={op}>
                            {op}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mt-4">
                    <h4 className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
                      APGAR
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                          Min 1
                        </label>
                        <input
                          type="number"
                          name="p_apgar_min1"
                          min="0"
                          max="10"
                          value={partos[activeTabIndex].p_apgar_min1}
                          onChange={handlePartoChange}
                          className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                          Min 3
                        </label>
                        <input
                          type="number"
                          name="p_apgar_min3"
                          min="0"
                          max="10"
                          value={partos[activeTabIndex].p_apgar_min3}
                          onChange={handlePartoChange}
                          className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                          Min 5
                        </label>
                        <input
                          type="number"
                          name="p_apgar_min5"
                          min="0"
                          max="10"
                          value={partos[activeTabIndex].p_apgar_min5}
                          onChange={handlePartoChange}
                          className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                          Min 10
                        </label>
                        <input
                          type="number"
                          name="p_apgar_min10"
                          min="0"
                          max="10"
                          value={partos[activeTabIndex].p_apgar_min10}
                          onChange={handlePartoChange}
                          className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Responsables */}
                <div className="bg-white dark:bg-slate-800 p-3 rounded-md">
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">
                    Responsables
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Ginecologo
                      </label>
                      <select
                        name="p_resp_medico"
                        value={partos[activeTabIndex].p_resp_medico}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="Ginecologo">Ginecologo</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Alumno
                      </label>
                      <input
                        type="text"
                        name="p_resp_alumno"
                        value={partos[activeTabIndex].p_resp_alumno}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Matrona
                      </label>
                      <select
                        name="p_resp_matrona"
                        value={partos[activeTabIndex].p_resp_matrona}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="Matrona">Matrona</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Matrona Recien Nacido
                      </label>
                      <input
                        type="text"
                        name="p_resp_matrona_rn"
                        value={partos[activeTabIndex].p_resp_matrona_rn}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Pediatra
                      </label>
                      <select
                        name="p_resp_pediatra"
                        value={partos[activeTabIndex].p_resp_pediatra}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="Pediatra">Pediatra</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Anestesista
                      </label>
                      <input
                        type="text"
                        name="p_resp_anestesista"
                        value={partos[activeTabIndex].p_resp_anestesista}
                        onChange={handlePartoChange}
                        className="w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Botones de acción */}
            <div className="sticky bottom-0 z-30 flex gap-2 mt-4 pt-1 pb-1 bg-slate-200 dark:bg-slate-700 border-t border-slate-300 dark:border-slate-600">
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 py-2 bg-slate-500 hover:bg-slate-400 text-white font-medium rounded-md shadow transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-400 text-white font-medium rounded-md shadow transition-colors"
              >
                Actualizar Paciente
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default EditPartos;
