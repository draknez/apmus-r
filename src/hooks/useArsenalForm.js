import { useState, useCallback } from "react";
import { apiCall } from "../api/api.js";

/**
 * Hook personalizado para estandarizar el comportamiento de los formularios de Arsenal Farma.
 * Maneja estado de datos, errores, carga y notificaciones.
 *
 * @param {Object} initialData - Datos iniciales del formulario
 * @param {Object} options - Opciones de configuración
 * @param {string} options.endpoint - URL para el envío de datos
 * @param {string} options.method - Método HTTP para el envío (default: 'PUT')
 * @param {Function} options.validate - Función de validación personalizada
 * @param {Function} options.onSuccess - Callback tras un envío exitoso
 */
export const useArsenalForm = (
  initialData = {},
  { endpoint, method = "PUT", validate = null, onSuccess = null },
) => {
  const [formData, setFormData] = useState(initialData);
  const [errors, setErrors] = useState({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  // Estados para Toast
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  const hideToast = () => {
    setToast((prev) => ({ ...prev, show: false }));
  };

  /**
   * Manejador centralizado para cambios en el formulario
   */
  const handleFormDataChange = useCallback(
    (updatedData) => {
      setFormData((prev) => {
        const nextData = { ...prev, ...updatedData };

        // Lógica de limpieza de errores en tiempo real
        if (hasSubmitted) {
          const newErrors = { ...errors };
          let errorsChanged = false;

          Object.keys(updatedData).forEach((key) => {
            const val = updatedData[key];
            const isNotEmpty = Array.isArray(val)
              ? val.length > 0
              : val !== undefined && val !== null && val !== "";

            // 1. Limpieza de errores directos
            if (newErrors[key] && isNotEmpty) {
              delete newErrors[key];
              errorsChanged = true;
            } else if (!newErrors[key] && !isNotEmpty) {
              // Re-aplicar error si el campo se vació (solo si tenemos la validación original para este campo)
              const validationResult = validate ? validate(nextData) : {};
              if (validationResult[key]) {
                newErrors[key] = true;
                errorsChanged = true;
              }
            }

            // 2. Lógica para campos vinculados (archivos_nuevos -> archivos, etc.)
            const baseKey = key.replace(/(_nuevos|_existentes)$/, "");
            if (baseKey !== key) {
              const hasBaseError = !!newErrors[baseKey];
              const validationResult = validate ? validate(nextData) : {};
              const shouldHaveError = !!validationResult[baseKey];

              if (hasBaseError && !shouldHaveError) {
                delete newErrors[baseKey];
                errorsChanged = true;
              } else if (!hasBaseError && shouldHaveError) {
                newErrors[baseKey] = true;
                errorsChanged = true;
              }
            }
          });

          if (errorsChanged) setErrors(newErrors);
        }

        return nextData;
      });
    },
    [hasSubmitted, errors],
  );

  /**
   * Envío del formulario
   */
  const handleSubmit = async (e, isDraft = false, customPayload = null) => {
    if (e) e.preventDefault();

    // 1. Validar si no es borrador
    if (!isDraft && validate) {
      setHasSubmitted(true);
      const validationErrors = validate(formData);
      setErrors(validationErrors);

      if (Object.keys(validationErrors).length > 0) {
        showToast(
          "❌ Por favor, complete todos los campos obligatorios",
          "error",
        );
        return { success: false, errors: validationErrors };
      }
    }

    // 2. Enviar datos
    setLoading(true);
    try {
      let finalData = customPayload || { ...formData, is_draft: isDraft };
      let finalMethod = method;

      // DETECTAR SI HAY ARCHIVOS PARA USAR FORMDATA
      const hasFiles = Object.values(finalData).some(
        (val) =>
          val instanceof File ||
          (Array.isArray(val) && val.some((v) => v instanceof File)),
      );

      if (hasFiles) {
        const fd = new FormData();

        Object.entries(finalData).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            value.forEach((val, index) => {
              // Si es un archivo, enviarlo como parte del array de archivos
              if (val instanceof File) {
                fd.append(`${key}[]`, val);
              } else if (val !== null && val !== undefined) {
                // Si es un objeto (ej: metadata de archivo existente), enviarlo como JSON
                if (typeof val === "object") {
                  fd.append(`${key}[${index}]`, JSON.stringify(val));
                } else {
                  fd.append(`${key}[]`, val);
                }
              }
            });
          } else if (value instanceof File) {
            fd.append(key, value);
          } else if (value !== null && value !== undefined) {
            if (typeof value === "boolean") {
              fd.append(key, value ? "1" : "0");
            } else if (typeof value === "object") {
              fd.append(key, JSON.stringify(value));
            } else {
              fd.append(key, value);
            }
          }
        });

        // Soporte para spoofing de método en Laravel cuando se usa FormData + PUT/PATCH/DELETE
        if (["PUT", "PATCH", "DELETE"].includes(method.toUpperCase())) {
          fd.append("_method", method.toUpperCase());
          finalMethod = "POST";
        }

        finalData = fd;
      }

      const response = await apiCall(endpoint, finalMethod, finalData);

      if (response.success) {
        showToast(
          isDraft
            ? "📝 Borrador guardado correctamente"
            : response.message || "✅ Guardado correctamente",
          "success",
        );

        if (!isDraft) {
          setHasSubmitted(false);
          setErrors({});
        }

        if (onSuccess) onSuccess(response);
        return { success: true, response };
      } else {
        showToast("❌ " + (response.message || "Error al guardar"), "error");
        return { success: false, response };
      }
    } catch (error) {
      console.error("Error en useArsenalForm:", error);
      // Errores de validación (422) muestran el mensaje del servidor, no "conexión"
      if (error.status === 422) {
        showToast(
          "❌ " + (error.data?.message || "Error de validación"),
          "error",
        );
      } else {
        showToast("❌ Error de conexión al guardar", "error");
      }
      return { success: false, error };
    } finally {
      setLoading(false);
    }
  };

  return {
    formData,
    setFormData,
    handleFormDataChange,
    errors,
    setErrors,
    hasSubmitted,
    loading,
    toast,
    showToast,
    hideToast,
    handleSubmit,
  };
};
