/**
 * FormularioIncorporacion - Componente para solicitudes de incorporación
 *
 * Este formulario maneja la creación/edición de solicitudes de incorporación
 * de nuevos medicamentos al arsenal farmacológico.
 *
 * Estructura del formulario (4 secciones):
 * 1. Medicamento - Datos básicos del medicamento nuevo
 * 2. Detalle de Incorporación - Línea, objetivo, justificación, costos
 * 3. Pacientes - Casos anuales y criterios
 * 4. Tratamiento - Tolerabilidad, contraindicaciones, evidencias
 *
 * @param {Object} solicitud - Datos de solicitud existente (modo edit)
 * @param {Object} ld - Objeto con listas desplegables del controlador
 */

import { useState } from "react";
import { useArsenalForm } from "../../../hooks/useArsenalForm.js";
import Toast from "../../../components/ui/Toast.jsx";
import { apiCall } from "../../../api/api.js";
import SeccionMedicamento from "./secciones/SeccionMedicamento.jsx";
import SeccionDetalleInc from "./secciones/SeccionDetalleInc.jsx";
import SeccionPacientes from "./secciones/SeccionPacientes.jsx";
import SeccionTratamiento from "./secciones/SeccionTratamiento.jsx";

export default function FormularioIncorporacion({ solicitud = null, ld = {} }) {
  // ============================================================================
  // ESTADO Y LÓGICA CENTRALIZADA (Hook)
  // ============================================================================

  const {
    formData,
    handleFormDataChange: baseHandleChange,
    errors,
    setErrors,
    hasSubmitted,
    loading,
    toast,
    showToast,
    hideToast,
    handleSubmit: baseHandleSubmit,
  } = useArsenalForm(
    {
      // Datos del medicamento
      nombre_generico: solicitud?.medicamento?.nombre_generico || "",
      dosis_presentacion: solicitud?.medicamento?.dosis_presentacion || "",
      registro_isp: solicitud?.medicamento?.registro_isp || "",
      indicaciones_uso: solicitud?.medicamento?.indicaciones_uso || "",
      esquema_terapeutico: solicitud?.medicamento?.esquema_terapeutico || "",
      dosis_maxima: solicitud?.medicamento?.dosis_maxima || "",
      duracion_estimada: solicitud?.medicamento?.duracion_estimada || "",

      // Datos de detalle de incorporación
      linea_tratamiento: solicitud?.incDetalle?.linea_tratamiento || "",
      objetivo_tratamiento: solicitud?.incDetalle?.objetivo_tratamiento || [],
      objetivo_tratamiento_otros:
        solicitud?.incDetalle?.objetivo_tratamiento_otros || "",
      justificacion_inc: solicitud?.incDetalle?.justificacion_inc || [],
      justificacion_inc_otros:
        solicitud?.incDetalle?.justificacion_inc_otros || "",
      uso_cronico: solicitud?.incDetalle?.uso_cronico || "",
      garantia_ges: solicitud?.incDetalle?.garantia_ges || "",
      costo_unitario: solicitud?.incDetalle?.costo_unitario ?? "",
      costo_mesual: solicitud?.incDetalle?.costo_mesual ?? "",
      tolerabilidad: solicitud?.incDetalle?.tolerabilidad || "",
      interacciones: solicitud?.incDetalle?.interacciones || "",
      contraindicaciones: solicitud?.incDetalle?.contraindicaciones || "",
      restricciones_uso: solicitud?.incDetalle?.restricciones_uso || "",
      evidencia_terapeutica: solicitud?.incDetalle?.evidencia_terapeutica || [],
      evidencia_farmacoeconomica:
        solicitud?.incDetalle?.evidencia_farmacoeconomica || [],
      protocolo_url: solicitud?.incDetalle?.protocolo_url || "",

      // Datos de pacientes
      casos_anuales: solicitud?.paciente?.casos_anuales ?? "",
      casos_mensuales: solicitud?.paciente?.casos_mensuales ?? "",
      casos_nuevos_mes: solicitud?.paciente?.casos_nuevos_mes ?? "",
      inc_criterios: solicitud?.paciente?.inc_criterios || "",
      exc_criterios: solicitud?.paciente?.exc_criterios || "",
      seguro_emb_lact: solicitud?.paciente?.seguro_emb_lact || "",
      seguro_edad_fertil: solicitud?.paciente?.seguro_edad_fertil || "",
      medicion_seguridad: solicitud?.paciente?.medicion_seguridad || "",
      medicion_resultado: solicitud?.paciente?.medicion_resultado || "",

      // Datos de tratamiento actual
      existe_trat_actual: solicitud?.tratamientoActual?.existe_trat_actual || {
        value: "",
        detalle: "",
      },
      esquema_terapeutico_actual:
        solicitud?.tratamientoActual?.esquema_terapeutico_actual || "",
      tolerabilidad_actual:
        solicitud?.tratamientoActual?.tolerabilidad_actual || "",
      reportes_ef_adversos: solicitud?.tratamientoActual
        ?.reportes_ef_adversos || { value: "", cantidad: "" },
      mantener_actual: solicitud?.tratamientoActual?.mantener_actual || "",
    },
    {
      endpoint: `/backnd/af/${solicitud?.id}/update-incorporacion`,
      method: "PUT",
      validate: (data) => {
        const newErrors = {};
        // Medicamento
        if (!data.nombre_generico) newErrors.nombre_generico = true;
        if (!data.dosis_presentacion) newErrors.dosis_presentacion = true;
        if (!data.dosis_maxima) newErrors.dosis_maxima = true;
        if (!data.registro_isp) newErrors.registro_isp = true;
        if (!data.indicaciones_uso) newErrors.indicaciones_uso = true;
        if (!data.esquema_terapeutico) newErrors.esquema_terapeutico = true;
        if (!data.duracion_estimada) newErrors.duracion_estimada = true;

        // Detalle
        if (!data.linea_tratamiento) newErrors.linea_tratamiento = true;
        if (!data.uso_cronico) newErrors.uso_cronico = true;
        if (!data.garantia_ges) newErrors.garantia_ges = true;
        if (!data.restricciones_uso) newErrors.restricciones_uso = true;
        if (!data.tolerabilidad) newErrors.tolerabilidad = true;
        if (
          data.costo_unitario === "" ||
          data.costo_unitario === null ||
          data.costo_unitario === undefined
        )
          newErrors.costo_unitario = true;
        if (
          data.costo_mesual === "" ||
          data.costo_mesual === null ||
          data.costo_mesual === undefined
        )
          newErrors.costo_mesual = true;
        if (!data.interacciones) newErrors.interacciones = true;
        if (!data.contraindicaciones) newErrors.contraindicaciones = true;

        // Checkbox groups
        if (
          !data.objetivo_tratamiento ||
          data.objetivo_tratamiento.length === 0
        ) {
          newErrors.objetivo_tratamiento = true;
        } else if (
          data.objetivo_tratamiento.includes("otros") &&
          !data.objetivo_tratamiento_otros?.trim()
        ) {
          newErrors.objetivo_tratamiento_otros = true;
        }

        if (!data.justificacion_inc || data.justificacion_inc.length === 0) {
          newErrors.justificacion_inc = true;
        } else if (
          data.justificacion_inc.includes("otros") &&
          !data.justificacion_inc_otros?.trim()
        ) {
          newErrors.justificacion_inc_otros = true;
        }

        // Evidencias (Files)
        const totalTerapeutica =
          (data.evidencia_terapeutica?.length || 0) +
          (data.evidencia_terapeutica_nuevos?.length || 0);
        if (totalTerapeutica === 0) newErrors.evidencia_terapeutica = true;

        const totalFarmaco =
          (data.evidencia_farmacoeconomica?.length || 0) +
          (data.evidencia_farmacoeconomica_nuevos?.length || 0);
        if (totalFarmaco === 0) newErrors.evidencia_farmacoeconomica = true;

        if (!data.protocolo_url) newErrors.protocolo_url = true;

        // Pacientes (Validados solo si no es Borrador)
        if (!data.casos_anuales && data.casos_anuales !== 0)
          newErrors.casos_anuales = true;
        if (!data.casos_mensuales && data.casos_mensuales !== 0)
          newErrors.casos_mensuales = true;
        if (!data.casos_nuevos_mes && data.casos_nuevos_mes !== 0)
          newErrors.casos_nuevos_mes = true;
        if (!data.inc_criterios) newErrors.inc_criterios = true;
        if (!data.exc_criterios) newErrors.exc_criterios = true;
        if (data.seguro_emb_lact === "" || data.seguro_emb_lact === null)
          newErrors.seguro_emb_lact = true;
        if (data.seguro_edad_fertil === "" || data.seguro_edad_fertil === null)
          newErrors.seguro_edad_fertil = true;
        if (!data.medicion_seguridad) newErrors.medicion_seguridad = true;
        if (!data.medicion_resultado) newErrors.medicion_resultado = true;

        // Tratamiento Actual
        if (!data.existe_trat_actual?.value) {
          newErrors.existe_trat_actual = true;
        } else if (
          data.existe_trat_actual.value === "1" &&
          !data.existe_trat_actual.detalle
        ) {
          newErrors.existe_trat_actual_detalle = true;
        }

        if (!data.reportes_ef_adversos?.value) {
          newErrors.reportes_ef_adversos = true;
        } else if (data.reportes_ef_adversos.value === "1") {
          // Validar que cantidad exista y sea mayor a 0
          const qty = Number(data.reportes_ef_adversos.cantidad);
          if (!data.reportes_ef_adversos.cantidad || isNaN(qty) || qty <= 0) {
            newErrors.reportes_ef_adversos_cantidad = true;
          }
        }

        if (!data.esquema_terapeutico_actual)
          newErrors.esquema_terapeutico_actual = true;
        if (!data.tolerabilidad_actual) newErrors.tolerabilidad_actual = true;
        if (data.mantener_actual === "" || data.mantener_actual === null)
          newErrors.mantener_actual = true;

        return newErrors;
      },
      onSuccess: (response) => {
        setSolicitudData(response.solicitud);

        // Sincronizar archivos existentes tras el guardado exitoso
        handleFormDataChange({
          evidencia_terapeutica:
            response.solicitud.incDetalle?.evidencia_terapeutica || [],
          evidencia_farmacoeconomica:
            response.solicitud.incDetalle?.evidencia_farmacoeconomica || [],
          evidencia_terapeutica_nuevos: [],
          evidencia_farmacoeconomica_nuevos: [],
        });
      },
    },
  );

  // Estado de solicitud para info estática (si se requiere reactividad en el header)
  const [solicitudData, setSolicitudData] = useState(solicitud);
  const [seccionActiva, setSeccionActiva] = useState("medicamento");

  // ============================================================================
  // LÓGICA DE NAVEGACIÓN Y TABS
  // ============================================================================

  const sectionHasErrors = (section) => {
    if (!hasSubmitted) return false;
    switch (section) {
      case "medicamento":
        return !!(
          errors.nombre_generico ||
          errors.dosis_presentacion ||
          errors.dosis_maxima ||
          errors.registro_isp ||
          errors.indicaciones_uso ||
          errors.esquema_terapeutico ||
          errors.duracion_estimada
        );
      case "detalle":
        return !!(
          errors.linea_tratamiento ||
          errors.uso_cronico ||
          errors.garantia_ges ||
          errors.restricciones_uso ||
          errors.tolerabilidad ||
          errors.costo_unitario ||
          errors.costo_mesual ||
          errors.objetivo_tratamiento ||
          errors.objetivo_tratamiento_otros ||
          errors.justificacion_inc ||
          errors.justificacion_inc_otros ||
          errors.interacciones ||
          errors.contraindicaciones ||
          errors.evidencia_terapeutica ||
          errors.evidencia_farmacoeconomica ||
          errors.protocolo_url
        );
      case "pacientes":
        return !!(
          errors.casos_anuales ||
          errors.casos_mensuales ||
          errors.casos_nuevos_mes ||
          errors.inc_criterios ||
          errors.exc_criterios ||
          errors.seguro_emb_lact ||
          errors.seguro_edad_fertil ||
          errors.medicion_seguridad ||
          errors.medicion_resultado
        );
      case "tratamiento":
        return !!(
          errors.existe_trat_actual ||
          errors.existe_trat_actual_detalle ||
          errors.reportes_ef_adversos ||
          errors.reportes_ef_adversos_cantidad ||
          errors.esquema_terapeutico_actual ||
          errors.tolerabilidad_actual ||
          errors.mantener_actual
        );
      default:
        return false;
    }
  };

  const getFirstSectionWithError = (currentErrors) => {
    if (
      currentErrors.nombre_generico ||
      currentErrors.dosis_presentacion ||
      currentErrors.dosis_maxima ||
      currentErrors.registro_isp ||
      currentErrors.indicaciones_uso ||
      currentErrors.esquema_terapeutico ||
      currentErrors.duracion_estimada
    )
      return "medicamento";

    if (
      currentErrors.linea_tratamiento ||
      currentErrors.uso_cronico ||
      currentErrors.garantia_ges ||
      currentErrors.restricciones_uso ||
      currentErrors.tolerabilidad ||
      currentErrors.costo_unitario ||
      currentErrors.costo_mesual ||
      currentErrors.objetivo_tratamiento ||
      currentErrors.objetivo_tratamiento_otros ||
      currentErrors.justificacion_inc ||
      currentErrors.justificacion_inc_otros ||
      currentErrors.interacciones ||
      currentErrors.contraindicaciones ||
      currentErrors.evidencia_terapeutica ||
      currentErrors.evidencia_farmacoeconomica ||
      currentErrors.protocolo_url
    )
      return "detalle";

    if (
      currentErrors.existe_trat_actual ||
      currentErrors.existe_trat_actual_detalle ||
      currentErrors.reportes_ef_adversos ||
      currentErrors.reportes_ef_adversos_cantidad ||
      currentErrors.esquema_terapeutico_actual ||
      currentErrors.tolerabilidad_actual ||
      currentErrors.mantener_actual
    )
      return "tratamiento";

    return "pacientes";
  };

  const handleSubmit = async (e, isDraft = false) => {
    // 1. Validación personalizada para borrador
    if (isDraft) {
      if (!formData.nombre_generico || !formData.nombre_generico.trim()) {
        setErrors({ nombre_generico: true });
        showToast(
          "❌ El nombre del medicamento es obligatorio para guardar el borrador",
          "error",
        );

        if (seccionActiva !== "medicamento") {
          setSeccionActiva("medicamento");
        }
        return;
      }
      setErrors({}); // Limpiar errores si cumple el mínimo
    }

    const result = await baseHandleSubmit(e, isDraft);
    if (result.success) {
      setSolicitudData(result.response.solicitud);
    } else if (!isDraft) {
      const firstSection = getFirstSectionWithError(result.errors);
      setSeccionActiva(firstSection);
      setTimeout(() => {
        document
          .querySelector(".text-red-600")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 200);
    }
  };

  /**
   * Manejador centralizado para cambios en el formulario con lógica de limpieza específica
   */
  const handleFormDataChange = (newData) => {
    const updatedData = { ...newData };

    // Si se desmarca 'otros' en objetivo_tratamiento, limpiar el texto
    if (
      formData.objetivo_tratamiento?.includes("otros") &&
      updatedData.objetivo_tratamiento &&
      !updatedData.objetivo_tratamiento.includes("otros")
    ) {
      updatedData.objetivo_tratamiento_otros = "";
    }

    // Si se desmarca 'otros' en justificacion_inc, limpiar el texto
    if (
      formData.justificacion_inc?.includes("otros") &&
      updatedData.justificacion_inc &&
      !updatedData.justificacion_inc.includes("otros")
    ) {
      updatedData.justificacion_inc_otros = "";
    }

    // Limpieza de errores condicionales en tiempo real para Tratamiento Actual

    // Si cambia el detalle del tratamiento existente y estaba marcado con error
    if (
      updatedData.existe_trat_actual?.detalle &&
      formData.existe_trat_actual?.detalle !==
        updatedData.existe_trat_actual.detalle
    ) {
      if (errors.existe_trat_actual_detalle) {
        setErrors((prev) => ({ ...prev, existe_trat_actual_detalle: false }));
      }
    }

    // Si cambia la cantidad de reportes y es > 0, limpiar error (más permisivo para UX, validar completo al guardar)
    if (
      updatedData.reportes_ef_adversos?.cantidad &&
      formData.reportes_ef_adversos?.cantidad !==
        updatedData.reportes_ef_adversos.cantidad
    ) {
      if (
        errors.reportes_ef_adversos_cantidad &&
        Number(updatedData.reportes_ef_adversos.cantidad) > 0
      ) {
        setErrors((prev) => ({
          ...prev,
          reportes_ef_adversos_cantidad: false,
        }));
      }
    }

    baseHandleChange(updatedData);
  };

  // ============================================================================
  // RENDERIZADO
  // ============================================================================

  // Clases compartidas para los tabs
  const tabBaseClasses = "px-4 py-1 rounded";

  return (
    <div className="relative">
      {/* Toast Notification - Relativo al componente */}
      <Toast
        message={toast.message}
        show={toast.show}
        type={toast.type}
        onClose={hideToast}
        duration={3000}
      />

      {/* Formulario */}
      <form noValidate onSubmit={handleSubmit}>
        {/* Contenedor principal */}
        <div className="grid grid-cols-3 gap-3">
          <div className="flex items-center gap-2 text-2xl col-span-3 text-slate-600 dark:text-white font-bold">
            <span className="material-symbols-rounded text-4xl">
              admin_meds
            </span>
            Editar Solicitud
            {/* Tabs superiores - Navegación visual */}
            <div className="flex gap-3 font-semibold text-2xl col-span-3">
              <div
                className={`${tabBaseClasses} bg-slate-300 dark:bg-slate-600 text-slate-700 dark:text-white`}
                data-tippy-content="Número de solicitud"
              >
                N° {String(solicitudData?.id || "001").padStart(3, "0")}
              </div>
              <div
                className={`${tabBaseClasses} text-white ${
                  solicitudData?.estado?.color_tw
                    ? `bg-${solicitudData.estado.color_tw}-500 dark:bg-${solicitudData.estado.color_tw}-700`
                    : "bg-slate-500 dark:bg-slate-700"
                }`}
                data-tippy-content="Estado de la solicitud"
              >
                Estado: {solicitudData?.estado?.nombre || "Borrador"}
              </div>
              <div
                className={`${tabBaseClasses} bg-blue-600 dark:bg-blue-700 text-white`}
                data-tippy-content="Tipo de solicitud"
              >
                Incorporación
              </div>
            </div>
          </div>

          <div className="col-span-3 bg-amber-500/20 p-2 rounded-md text-amber-900 dark:text-white my-3">
            <p>
              <b>Importante:</b> para el envio del formulario debe completar
              todos los campos, estos son obligatorios todos, sin excepción.
              Solo con los campos obligatorios se podra enviar el formulario.
            </p>
          </div>

          {/* Menú de navegación por secciones */}
          <div className="bg-slate-200 dark:bg-slate-800 p-2 rounded-md col-span-3">
            <div className="flex gap-3 justify-center flex-wrap'">
              {/* Botón Medicamento */}
              <button
                type="button"
                onClick={() => setSeccionActiva("medicamento")}
                className={`px-4 py-2 rounded transition-colors flex items-center gap-2 relative text-white ${
                  seccionActiva === "medicamento"
                    ? "bg-emerald-500"
                    : "bg-slate-500 hover:bg-slate-400"
                }`}
              >
                <span className="material-symbols-outlined text-sm">
                  medication
                </span>
                Medicamento
                {sectionHasErrors("medicamento") && (
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                  </span>
                )}
              </button>

              {/* Botón Detalle Incorporación */}
              <button
                type="button"
                onClick={() => setSeccionActiva("detalle")}
                className={`px-4 py-2 rounded transition-colors flex items-center gap-2 relative text-white ${
                  seccionActiva === "detalle"
                    ? "bg-stone-500"
                    : "bg-slate-500 hover:bg-slate-400"
                }`}
              >
                <span className="material-symbols-outlined text-sm">
                  description
                </span>
                Detalle Incorporación
                {sectionHasErrors("detalle") && (
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500 "></span>
                  </span>
                )}
              </button>

              {/* Botón Pacientes */}
              <button
                type="button"
                onClick={() => setSeccionActiva("pacientes")}
                className={`px-4 py-2 rounded transition-colors flex items-center gap-2 relative text-white ${
                  seccionActiva === "pacientes"
                    ? "bg-sky-500"
                    : "bg-slate-500 hover:bg-slate-400"
                }`}
              >
                <span className="material-symbols-outlined text-sm">
                  groups
                </span>
                Pacientes
                {sectionHasErrors("pacientes") && (
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                  </span>
                )}
              </button>

              {/* Botón Tratamiento */}
              <button
                type="button"
                onClick={() => setSeccionActiva("tratamiento")}
                className={`px-4 py-2 rounded transition-colors flex items-center gap-2 relative text-white ${
                  seccionActiva === "tratamiento"
                    ? "bg-teal-500"
                    : "bg-slate-500 hover:bg-slate-400"
                }`}
              >
                <span className="material-symbols-outlined text-sm">
                  healing
                </span>
                Tratamiento Actual
                {sectionHasErrors("tratamiento") && (
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Contenedor de las secciones */}
          <div className="col-span-3">
            {seccionActiva === "medicamento" && (
              <SeccionMedicamento
                formData={formData}
                ld={ld}
                onChange={handleFormDataChange}
                errors={errors}
              />
            )}
            {seccionActiva === "detalle" && (
              <SeccionDetalleInc
                formData={formData}
                ld={ld}
                onChange={handleFormDataChange}
                errors={errors}
                solicitudId={solicitudData?.id}
              />
            )}
            {seccionActiva === "pacientes" && (
              <SeccionPacientes
                formData={formData}
                onChange={handleFormDataChange}
                errors={errors}
                ld={ld}
              />
            )}
            {seccionActiva === "tratamiento" && (
              <SeccionTratamiento
                formData={formData}
                onChange={handleFormDataChange}
                errors={errors}
              />
            )}
          </div>

          {/* Botones de Acción */}
          <div className="flex justify-center items-center gap-4 col-span-3 pt-4 ">
            {/* Botón Borrador (siempre disponible si está en estado Borrador) */}
            {solicitudData?.estado_id === 1 && (
              <button
                type="button"
                onClick={(e) => handleSubmit(e, true)}
                disabled={loading}
                className="px-6 py-3 font-semibold rounded bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-100 transition-all shadow disabled:opacity-50 flex items-center gap-2"
              >
                <span className="material-symbols-outlined">edit_note</span>
                {loading ? "Guardando..." : "Guardar Borrador"}
              </button>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`px-6 py-3 font-semibold rounded transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow flex items-center gap-2 ${
                solicitudData?.estado_id === 1
                  ? "bg-blue-600 hover:bg-blue-700 text-white"
                  : "bg-emerald-600 hover:bg-emerald-700 text-white"
              }`}
            >
              <span className="material-symbols-outlined">
                {solicitudData?.estado_id === 1 ? "send" : "save"}
              </span>
              {loading
                ? solicitudData?.estado_id === 1
                  ? "Enviando..."
                  : "Actualizando..."
                : solicitudData?.estado_id === 1
                  ? "Enviar Solicitud"
                  : "Actualizar Solicitud"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
