import { useState, useEffect } from "react";
import { useArsenalForm } from "../../../hooks/useArsenalForm.js";
import SelectInput from "../../../components/ui/SelectInput.jsx";
import CheckboxGroup from "../../../components/shared/inputs/CheckboxGroup.jsx";
import FileInput from "../../../components/shared/inputs/FileInput.jsx";
import Toast from "../../../components/ui/Toast.jsx";
import Button from "../../../components/ui/Button.jsx";
import { getAppPrefix } from "../../../utils/utilidades.js";
import { apiCall } from "../../../api/api.js";
import RejectionAlert from "../components/RejectionAlert.jsx";
import ApprovalPanel from "../components/ApprovalPanel.jsx";
import EncabezadoSolicitud from "../components/EncabezadoSolicitud.jsx";

const FormularioEliminacion = ({
  medicamentoId,
  medicamentoNombre,
  motivosEliminacion = {},
  opcionesSiNo = {},
  solicitud = null, // Datos de solicitud existente
  permisos = {}, // Permisos del usuario sobre esta solicitud
  userContext = {}, // Contexto del usuario
}) => {
  // ============================================================================
  // PERMISOS
  // ============================================================================
  const puedeEditar = permisos.puede_editar ?? false;
  const puedeEliminar = permisos.puede_eliminar ?? false;
  const rolAprobacion = permisos.rol_aprobacion ?? null;
  const estadoId = permisos.estado_id ?? solicitud?.estado_id ?? 1;
  // ============================================================================
  // ESTADO Y LÓGICA CENTRALIZADA (Hook)
  // ============================================================================

  const {
    formData,
    handleFormDataChange,
    errors,
    hasSubmitted,
    loading,
    toast,
    showToast,
    hideToast,
    handleSubmit: baseHandleSubmit,
  } = useArsenalForm(
    {
      // Inicializar estados con datos de la solicitud si existen
      medicamento_id: solicitud?.medicamento_id || medicamentoId,
      motivos: solicitud?.motivos
        ? Array.isArray(solicitud.motivos)
          ? solicitud.motivos
          : []
        : [],
      motivo_otros: solicitud?.motivo_otros || "",
      garantia_ges: solicitud?.garantia_ges || "",
      archivos_existentes: solicitud?.archivo_info
        ? Array.isArray(solicitud.archivo_info)
          ? solicitud.archivo_info
          : [solicitud.archivo_info]
        : [],
      archivos_nuevos: [],
    },
    {
      endpoint: `/backnd/af/${solicitud?.id}/update`,
      method: "PUT",
      validate: (data) => {
        const newErrors = {};
        if (data.motivos.length === 0) newErrors.motivos = true;

        const totalFiles =
          (data.archivos_existentes?.length || 0) +
          (data.archivos_nuevos?.length || 0);
        if (totalFiles === 0) newErrors.archivos = true;

        if (
          data.garantia_ges === "" ||
          data.garantia_ges === null ||
          data.garantia_ges === undefined
        ) {
          newErrors.garantia_ges = true;
        }
        if (data.motivos.includes("otros") && !data.motivo_otros?.trim()) {
          newErrors.motivo_otros = true;
        }
        return newErrors;
      },
      onSuccess: (response) => {
        // Disparar evento para actualizar lista de solicitudes (si existe)
        window.dispatchEvent(
          new CustomEvent("solicitud-updated", {
            detail: { solicitudId: response.solicitud.id },
          }),
        );
        // Preservar aprobaciones del estado anterior ya que el endpoint update
        // no las retorna (solo las incluye el método edit del controlador)
        setSolicitudData((prev) => ({
          ...response.solicitud,
          aprobaciones: prev?.aprobaciones ?? response.solicitud.aprobaciones,
        }));

        // Sincronizar archivos existentes desde la respuesta para pasar de "azul" a "verde"
        const info = response.solicitud.archivo_info;
        handleFormDataChange({
          archivos_existentes: info
            ? Array.isArray(info)
              ? info
              : [info]
            : [],
          archivos_nuevos: [],
        });
      },
    },
  );

  // Estado local para la instancia de solicitud (para info de solo lectura y estado actual)
  const [solicitudData, setSolicitudData] = useState(solicitud);
  const [motivoError, setMotivoError] = useState(false);

  // Manejador simplificado (el hook se encarga de FormData si detecta archivos)
  const handleSubmit = async (e, isDraft = false) => {
    // Validación mínima para borrador: al menos un motivo seleccionado
    if (isDraft && formData.motivos.length === 0) {
      setMotivoError(true);
      return { success: false };
    }
    setMotivoError(false);

    const result = await baseHandleSubmit(e, isDraft);

    if (!result.success && !isDraft) {
      // Scroll al primer error
      setTimeout(() => {
        const firstError = document.querySelector(
          ".text-red-500, .border-red-500",
        );
        if (firstError)
          firstError.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
    }
  };

  const handleRemoveExisting = async (file) => {
    try {
      const response = await apiCall(
        `/backnd/af/${solicitudData.id}/delete-file`,
        "POST",
        {
          nombre_guardado: file.nombre_guardado,
          tipo: "justificacion",
        },
      );

      if (response.success) {
        const keptFiles = formData.archivos_existentes.filter(
          (f) => f.nombre_guardado !== file.nombre_guardado,
        );
        handleFormDataChange({ archivos_existentes: keptFiles });
      }
    } catch (error) {
      console.error("Error al eliminar archivo:", error);
      const msg = error.data?.message || error.message || "Error desconocido";
      alert("Error al eliminar el archivo del servidor: " + msg);
    }
  };

  // ============================================================================
  // RENDERIZADO
  // ============================================================================

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <Toast
        message={toast.message}
        show={toast.show}
        type={toast.type}
        onClose={hideToast}
        duration={3000}
      />

      <EncabezadoSolicitud
        titulo="Editar solicitud"
        subtitulo="Actualiza los datos de la solicitud de eliminación del medicamento."
        backUrl={getAppPrefix() + "/backnd/af"}
        tipoLabel="Eliminación"
        tipoColorTw="red"
        numero={solicitudData?.id}
        estado={solicitudData?.estado}
        aprobaciones={solicitudData?.aprobaciones}
      />

      {/* alerta de rechazo */}
      <RejectionAlert
        aprobaciones={solicitudData?.aprobaciones ?? {}}
        estadoId={estadoId}
      />

      <form noValidate onSubmit={(e) => handleSubmit(e, false)}>
        <div className="grid grid-cols-1 gap-3 m-0">
          {/* Medicamento a eliminar */}
          <div className="bg-white dark:bg-slate-800 rounded-md shadow-sm overflow-hidden border border-red-100 dark:border-red-900/30">
            <div className="px-4 py-2 border-b border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-900/20 flex items-center gap-2">
              <span className="material-symbols-outlined text-red-500 dark:text-red-400 text-lg">
                medication
              </span>
              <h3 className="font-semibold text-sm text-red-600 dark:text-red-400 uppercase tracking-wider">
                Medicamento a eliminar
              </h3>
            </div>
            <div className="p-4 space-y-2">
              {solicitudData?.medicamento ? (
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
                    <span className="flex items-center gap-1 px-2 py-1 rounded-md bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 font-semibold text-xs border border-blue-200 dark:border-blue-800">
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
              ) : (
                <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {medicamentoNombre || "Sin medicamento seleccionado"}
                  </p>
                </div>
              )}
              <input
                type="hidden"
                name="medicamento_id"
                value={formData.medicamento_id}
              />
            </div>
          </div>
          {/* Motivo de eliminación y Garantía GES */}
          <div className="bg-white dark:bg-slate-800 rounded-md shadow-sm overflow-hidden border border-slate-200 dark:border-slate-700">
            <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex items-center gap-2">
              <span className="material-symbols-outlined text-slate-500 dark:text-slate-400 text-lg">
                list_alt
              </span>
              <h3 className="font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                Motivos y Garantía GES
              </h3>
            </div>
            <div className="p-4 space-y-4">
              <CheckboxGroup
                label="Motivo de eliminación"
                name="motivos"
                options={motivosEliminacion}
                value={formData.motivos}
                onChange={(val) => {
                  setMotivoError(false);
                  handleFormDataChange({ motivos: val });
                }}
                showOtros={true}
                otrosValue={formData.motivo_otros}
                onOtrosChange={(val) =>
                  handleFormDataChange({ motivo_otros: val })
                }
                required={true}
                showError={errors.motivos || motivoError}
                errorMessage="Seleccione al menos un motivo"
                showErrorOtros={errors.motivo_otros}
                disabled={!puedeEditar}
              />
              <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
                <SelectInput
                  label="¿Corresponde a una garantía ges?"
                  name="garantia_ges"
                  options={opcionesSiNo}
                  defaultValue={formData.garantia_ges}
                  required
                  onValueChange={(val) =>
                    handleFormDataChange({ garantia_ges: val })
                  }
                  showError={errors.garantia_ges}
                  disabled={!puedeEditar}
                />
              </div>
            </div>
          </div>
          {/* Archivos de justificación */}
          <div className="bg-white dark:bg-slate-800 rounded-md shadow-sm overflow-hidden border border-slate-200 dark:border-slate-700">
            <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex items-center gap-2">
              <span className="material-symbols-outlined text-slate-500 dark:text-slate-400 text-lg">
                attach_file
              </span>
              <h3 className="font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                Archivos de Justificación
              </h3>
            </div>
            <div className="p-4">
              <FileInput
                label="Archivos de justificación"
                required={true}
                name="archivo_justificacion"
                multiple={true}
                maxFiles={3}
                acceptedTypes={["pdf", "doc", "docx", "xls", "xlsx", "zip"]}
                existingFiles={formData.archivos_existentes}
                onChange={(files) =>
                  handleFormDataChange({ archivos_nuevos: files })
                }
                onRemoveExisting={handleRemoveExisting}
                showError={errors.archivos}
                errorMessage="Debe incluir al menos un archivo de justificación"
                disabled={!puedeEditar}
              />
            </div>
          </div>
          {/* Botones de acción */}
          <div className="flex justify-end items-center gap-3 pt-2 ">
            {solicitudData?.estado_id === 1 && (
              <Button
                type="button"
                onClick={(e) => handleSubmit(e, true)}
                loading={loading}
                variant="secondary"
                icon="edit_note"
              >
                {loading ? "Guardando..." : "Guardar Borrador"}
              </Button>
            )}

            <Button
              type="submit"
              loading={loading}
              variant="primary"
              icon={solicitudData?.estado_id === 1 ? "send" : "save"}
            >
              {loading
                ? solicitudData?.estado_id === 1
                  ? "Enviando..."
                  : "Actualizando..."
                : solicitudData?.estado_id === 1
                  ? "Enviar Solicitud"
                  : "Actualizar Solicitud"}
            </Button>
          </div>
        </div>
      </form>

      {rolAprobacion && (
        <ApprovalPanel
          solicitudId={solicitudData?.id}
          rol={rolAprobacion}
          onSuccess={() => {
            window.location.href = getAppPrefix() + "/backnd/af";
          }}
        />
      )}
    </div>
  );
};

export default FormularioEliminacion;
