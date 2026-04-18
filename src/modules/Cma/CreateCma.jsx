import React, { useState, useEffect } from "react";
import InputGenerico from "./partials/InputGenerico";
import LabelGenerico from "./partials/LabelGenerico";
import { getAppPrefix } from "../../utils/utilidades.js";

const prefix = getAppPrefix();
import SearchableDropdown from "./partials/SearchableDropdown";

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

function CreateCma({ procedures = [] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [notification, setNotification] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState("");

  // 1. Estado para los datos del formulario
  const [formData, setFormData] = useState({
    episodio: "",
    unidad_especialidad: "",
    rut_paciente: "",
    nombre_paciente: "",
    historial_clinico: "",
    fecha_ingreso: "",
    fecha_intervencion: "",
    fecha_egreso: "",
    codigo_fonasa: "",
    tipo_cma: "",
    procedure_id: null,
  });

  // Estado para la subida de archivos
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Handlers para Drag & Drop
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const handleFileUpload = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);

    try {
      const token = document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute("content");

      const response = await fetch(`${prefix}/backnd/cma/masiveupload`, {
        method: "POST",
        headers: {
          "X-CSRF-TOKEN": token,
        },
        body: formData,
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setNotification({ type: "success", message: data.message });
        // Recargar la lista si es necesario
        window.dispatchEvent(
          new CustomEvent("cma:record-created", { detail: {} }),
        );
      } else {
        // Manejar errores de validación
        if (data.errors && Array.isArray(data.errors)) {
          const errorMsg =
            data.errors.slice(0, 3).join(". ") +
            (data.errors.length > 3 ? "..." : "");
          throw new Error(errorMsg);
        }
        throw new Error(data.message || "Error en la subida");
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      setNotification({
        type: "error",
        message: error.message || "Error al procesar el archivo",
      });
    } finally {
      setUploading(false);
      // Limpiar input
      const fileInput = document.getElementById("cma-file-input");
      if (fileInput) fileInput.value = "";
      setTimeout(() => setNotification(null), 5000);
    }
  };

  useEffect(() => {
    const handleToggle = () => {
      setIsOpen((prev) => {
        if (prev) {
          // Está abierto, iniciar cierre con animación
          setIsClosing(true);
          setTimeout(() => {
            setIsVisible(false);
            setIsClosing(false);
          }, 300); // duración de la animación
        } else {
          // Está cerrado, abrir
          setIsVisible(true);
        }
        return !prev;
      });
    };
    window.addEventListener("cma:toggle-create", handleToggle);
    return () => window.removeEventListener("cma:toggle-create", handleToggle);
  }, []);

  // Handler para el dropdown de procedimientos
  const handleProcedureChange = (procedureCod) => {
    setFormData((prev) => ({
      ...prev,
      procedure_id: procedureCod,
      codigo_fonasa: procedureCod || "",
    }));
  };

  // 2. Manejar cambios en los inputs
  const handleChange = (e) => {
    const { name, value, type } = e.target;
    let newValue = value;

    if (type === "number") {
      newValue = value.replace(/[^0-9]/g, "");
    }

    setFormData((prev) => ({ ...prev, [name]: newValue }));
  };

  // Handler especial para RUT con guión automático
  const handleRutChange = (e) => {
    // Solo permitir números y K/k
    let value = e.target.value.replace(/[^0-9kK]/g, "").toUpperCase();

    // Limitar a 9 caracteres (8 dígitos + 1 DV)
    if (value.length > 9) {
      value = value.slice(0, 9);
    }

    // Agregar guión antes del último carácter si hay más de 1
    let formatted = value;
    if (value.length > 1) {
      formatted = value.slice(0, -1) + "-" + value.slice(-1);
    }

    setFormData((prev) => ({ ...prev, rut_paciente: formatted }));
  };

  // 3. Enviar datos al servidor
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validación RUT: sin puntos, con guión y DV correcto
    if (formData.rut_paciente && formData.rut_paciente.trim() !== "") {
      if (!validateRutChileno(formData.rut_paciente)) {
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
      // Obtener token CSRF de Laravel
      const token = document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute("content");

      const response = await fetch(`${prefix}/backnd/cma/store`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "X-CSRF-TOKEN": token,
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        // Intentar obtener el mensaje de error del servidor
        const errorData = await response.json().catch(() => null);

        if (errorData?.errors) {
          // Errores de validación de Laravel
          const errorMessages = Object.values(errorData.errors)
            .flat()
            .join(", ");
          throw new Error(errorMessages);
        } else if (errorData?.message) {
          throw new Error(errorData.message);
        } else {
          throw new Error("Error al guardar el registro");
        }
      }

      const data = await response.json();

      // Mostrar notificación de éxito
      setNotification({
        type: "success",
        message: "Registro guardado con éxito!",
      });
      setTimeout(() => setNotification(null), 2000);

      console.log("Respuesta:", data);

      // Despachar evento para actualizar la lista
      const newRecord = { ...data.data, cma_id: data.cma_id };
      window.dispatchEvent(
        new CustomEvent("cma:record-created", { detail: newRecord }),
      );

      // Opcional: Cerrar panel y limpiar formulario
      setIsOpen(false);
      setFormData({
        episodio: "",
        unidad_especialidad: "",
        rut_paciente: "",
        nombre_paciente: "",
        historial_clinico: "",
        fecha_ingreso: "",
        fecha_intervencion: "",
        fecha_egreso: "",
        codigo_fonasa: "",
        tipo_cma: "",
        procedure_id: null,
      });
    } catch (error) {
      console.error("Error:", error);
      // Mostrar notificación de error con el mensaje específico
      setNotification({
        type: "error",
        message: error.message || "Hubo un error al guardar el registro.",
      });
      setTimeout(() => setNotification(null), 5000); // 5 segundos para leer el mensaje
    }
  };

  // Si no está visible, no renderizar nada (evita el gap del grid)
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

      <div className="w-full bg-slate-200 dark:bg-slate-700 p-2 rounded-b-lg shadow-md">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-6 gap-2">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-2 md:col-span-5">
              <div className="">
                <LabelGenerico htmlFor="episodio">
                  N° Episodio GRD.
                </LabelGenerico>
                <InputGenerico
                  type="number"
                  name="episodio"
                  value={formData.episodio}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="">
                <LabelGenerico htmlFor="unidad_especialidad">
                  Unidad / Especialidad
                </LabelGenerico>
                <InputGenerico
                  type="text"
                  name="unidad_especialidad"
                  value={formData.unidad_especialidad}
                  onChange={handleChange}
                />
              </div>

              <div className="">
                <LabelGenerico htmlFor="rut_paciente">
                  RUT Paciente
                </LabelGenerico>
                <InputGenerico
                  type="text"
                  name="rut_paciente"
                  value={formData.rut_paciente}
                  onChange={handleRutChange}
                  placeholder="12345678-9"
                />
              </div>

              <div className="">
                <LabelGenerico htmlFor="nombre_paciente">
                  Nombre Paciente
                </LabelGenerico>
                <InputGenerico
                  type="text"
                  name="nombre_paciente"
                  value={formData.nombre_paciente}
                  onChange={handleChange}
                />
              </div>

              <div className="">
                <LabelGenerico htmlFor="historial_clinico">
                  N° Historial Clinico
                </LabelGenerico>
                <InputGenerico
                  type="number"
                  name="historial_clinico"
                  value={formData.historial_clinico}
                  onChange={handleChange}
                />
              </div>

              <div className="">
                <LabelGenerico htmlFor="fecha_ingreso">
                  Fecha Ingreso
                </LabelGenerico>
                <InputGenerico
                  type="datetime-local"
                  name="fecha_ingreso"
                  value={formData.fecha_ingreso}
                  onChange={handleChange}
                />
              </div>

              <div className="">
                <LabelGenerico htmlFor="fecha_intervencion">
                  Fecha Intervencion
                </LabelGenerico>
                <InputGenerico
                  type="datetime-local"
                  name="fecha_intervencion"
                  value={formData.fecha_intervencion}
                  onChange={handleChange}
                />
              </div>

              <div className="">
                <LabelGenerico htmlFor="fecha_egreso">
                  Fecha Salida
                </LabelGenerico>
                <InputGenerico
                  type="datetime-local"
                  name="fecha_egreso"
                  value={formData.fecha_egreso}
                  onChange={handleChange}
                />
              </div>

              <div className="">
                <LabelGenerico htmlFor="procedure_id">
                  Procedimiento
                </LabelGenerico>
                <SearchableDropdown
                  options={procedures}
                  value={formData.procedure_id}
                  onChange={handleProcedureChange}
                  placeholder="Seleccionar procedimiento..."
                  name="procedure_id"
                />
              </div>

              <div className="">
                <LabelGenerico htmlFor="tipo_cma">Tipo CMA</LabelGenerico>
                <select
                  id="tipo_cma"
                  name="tipo_cma"
                  value={formData.tipo_cma}
                  onChange={handleChange}
                  className="dark:text-white dark:bg-slate-800 border-[1px] border-slate-300 dark:border-slate-900 rounded p-2 w-[250px] outline-none"
                >
                  <option value="">Seleccionar...</option>
                  <option value="electiva">Electiva/Programada</option>
                  <option value="urgencia">Urgencia</option>
                  <option value="no cma">No CMA</option>
                </select>
              </div>
            </div>

            {/* COLUMNA DERECHA - Drop Zone (1/6) que ocupa 2 filas */}
            <div className="col-span-1 row-span-2 flex items-start justify-end">
              <div
                id="cma-dropzone"
                className={`flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-2 transition-colors ${
                  isDragging
                    ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20"
                    : "border-slate-400 bg-white dark:bg-slate-800"
                } w-full h-full max-w-[360px]`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                style={{ minHeight: "160px" }}
              >
                <div className="text-center w-full">
                  {uploading ? (
                    <div className="flex flex-col items-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mb-1"></div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        Procesando...
                      </p>
                    </div>
                  ) : (
                    <>
                      <span className="material-symbols-outlined leading-none text-[18px] bg-emerald-500 rounded-full text-white p-1.5">
                        upload
                      </span>
                      <p className="text-xs font-medium text-slate-700 dark:text-slate-200 mt-1.5">
                        Carga masiva
                      </p>
                      <p className="text-[10px] text-slate-600 dark:text-slate-300 my-1">
                        Arrastra o
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          document.getElementById("cma-file-input").click()
                        }
                        className="text-xs font-medium dark:hover:bg-slate-700 dark:text-slate-300 border border-gray-300 rounded-md px-2 py-0.5 hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors"
                      >
                        Selecciona archivo
                      </button>
                      <input
                        type="file"
                        id="cma-file-input"
                        className="hidden"
                        accept=".csv,.xlsx,.xls"
                        onChange={handleFileSelect}
                      />
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 break-words">
                        .xlsx, .xls, .csv
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Botón en la parte inferior - ancho completo */}
          <button
            type="submit"
            className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-white font-medium rounded-md shadow mt-2"
          >
            Añadir nuevo Registro
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateCma;
