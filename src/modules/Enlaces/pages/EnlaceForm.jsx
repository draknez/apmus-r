import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { enlacesApi } from "../services/enlacesApi";
import PageTitle from "../../../components/ui/PageTitle";
import TextInput from "../../../components/shared/inputs/TextInput";
import SelectInput from "../../../components/ui/SelectInput";
import FileInput from "../../../components/shared/inputs/FileInput";
import Checkbox from "../../../components/shared/inputs/Checkbox";
import Swal from "sweetalert2";

/** Parsea enl_icon que puede ser string o JSON heredado de subirArch */
const parseIconFilename = (val) => {
  if (!val) return null;
  if (typeof val === "object") return val.arch_nombre_auto ?? null;
  try {
    const parsed = JSON.parse(val);
    if (parsed && parsed.arch_nombre_auto) return parsed.arch_nombre_auto;
  } catch {}
  return val;
};

const EnlaceForm = ({ mode = "create" }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = mode === "edit";

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [categoriesOptions, setCategoriesOptions] = useState({});
  const [iconFile, setIconFile] = useState(null);
  const [previewIcon, setPreviewIcon] = useState(null);
  const [newIconPreview, setNewIconPreview] = useState(null);
  const [formData, setFormData] = useState({
    enl_nombre: "",
    enl_url: "",
    enl_cen_id: "",
    enl_estado: 1,
  });

  // Cargar categorías
  useEffect(() => {
    enlacesApi
      .getCategories()
      .then((cats) => {
        const opts = {};
        cats.forEach((c) => {
          opts[c.id] = c.nombre;
        });
        setCategoriesOptions(opts);
      })
      .catch(() =>
        Swal.fire("Error", "No se pudieron cargar las categorías.", "error"),
      );
  }, []);

  // Cargar datos del enlace si es edición
  useEffect(() => {
    if (!isEdit || !id) return;
    enlacesApi
      .show(id)
      .then((enl) => {
        setFormData({
          enl_nombre: enl.enl_nombre || "",
          enl_url: enl.enl_url || "",
          enl_cen_id: enl.enl_cen_id || "",
          enl_estado: enl.enl_estado ?? 1,
        });
        if (enl.enl_icon)
          setPreviewIcon(
            `${window.APMUS.urlbase}/images/img_enlace/${parseIconFilename(enl.enl_icon)}`,
          );
      })
      .catch(() => Swal.fire("Error", "No se pudo cargar el enlace.", "error"))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    try {
      // Si hay archivo usar FormData, si no JSON
      if (iconFile) {
        const data = new FormData();
        Object.entries(formData).forEach(([k, v]) => data.append(k, v));
        data.append("enl_icon", iconFile);
        if (isEdit) {
          data.append("_method", "PATCH");
          await enlacesApi.update(id, data, false);
        } else {
          await enlacesApi.store(data);
        }
      } else {
        if (isEdit) {
          await enlacesApi.update(id, formData);
        } else {
          await enlacesApi.store(formData);
        }
      }

      Swal.fire({
        title: isEdit ? "¡Enlace actualizado!" : "¡Enlace creado!",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
      navigate("/");
    } catch (err) {
      if (err?.data?.errors) {
        setErrors(err.data.errors);
      } else {
        Swal.fire(
          "Error",
          err?.message || "No se pudo guardar el enlace.",
          "error",
        );
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-500"></div>
      </div>
    );

  return (
    <div className="p-3 max-w-3xl mx-auto grid grid-cols-1 gap-3">
      {/* Encabezado */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="bg-slate-300 hover:bg-slate-200 dark:bg-slate-500 dark:hover:bg-slate-300 rounded-full transition-colors flex p-2"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <div className="text-slate-600 dark:text-slate-300">
          <PageTitle>{isEdit ? "Editar Enlace" : "Nuevo Enlace"}</PageTitle>
          <p>
            {isEdit
              ? `Modificando "${formData.enl_nombre}"`
              : "Registra un nuevo acceso directo"}
          </p>
        </div>
      </div>

      {/* Formulario */}
      <form onSubmit={handleSubmit}>
        <div className="bg-white dark:bg-slate-800 rounded-md shadow-sm p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Nombre del enlace"
            name="enl_nombre"
            value={formData.enl_nombre}
            onChange={handleChange}
            placeholder="Ej: Correo institucional"
            required
            showError={!!errors.enl_nombre}
            errorMessage={errors.enl_nombre?.[0]}
          />

          <SelectInput
            label="Categoría"
            name="enl_cen_id"
            options={categoriesOptions}
            defaultValue={formData.enl_cen_id}
            onValueChange={(val) =>
              setFormData((prev) => ({ ...prev, enl_cen_id: val }))
            }
            required
            showError={!!errors.enl_cen_id}
            errorMessage={errors.enl_cen_id?.[0]}
          />

          <TextInput
            label="URL / Dirección"
            name="enl_url"
            type="url"
            value={formData.enl_url}
            onChange={handleChange}
            placeholder="https://ejemplo.cl"
            required
            className="w-full md:col-span-2"
            showError={!!errors.enl_url}
            errorMessage={errors.enl_url?.[0]}
          />

          <div className="md:col-span-2">
            <FileInput
              name="enl_icon"
              label="Ícono del enlace (opcional)"
              acceptedTypes={["jpg", "jpeg", "png", "gif", "webp"]}
              multiple={false}
              maxFiles={1}
              maxSize={10}
              onChange={(file) => {
                setIconFile(file || null);
                if (newIconPreview) URL.revokeObjectURL(newIconPreview);
                setNewIconPreview(file ? URL.createObjectURL(file) : null);
              }}
              className="w-full"
            />
            {(newIconPreview || previewIcon) && (
              <div className="mt-3 flex items-end gap-6">
                {newIconPreview && (
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      Nuevo ícono
                    </span>
                    <div className="w-20 h-20 rounded-lg border-2 border-emerald-400 dark:border-emerald-500 bg-slate-50 dark:bg-slate-700 flex items-center justify-center p-1 shadow-sm">
                      <img
                        src={newIconPreview}
                        alt="Nuevo ícono"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>
                )}
                {previewIcon && (
                  <div className="flex flex-col items-center gap-1">
                    <span
                      className={`text-xs font-medium ${newIconPreview ? "text-slate-400 line-through" : "text-slate-500 dark:text-slate-400"}`}
                    >
                      Ícono actual
                    </span>
                    <div
                      className={`w-20 h-20 rounded-lg border-2 bg-slate-50 dark:bg-slate-700 flex items-center justify-center p-1 ${newIconPreview ? "border-slate-200 dark:border-slate-600 opacity-40" : "border-slate-300 dark:border-slate-500 shadow-sm"}`}
                    >
                      <img
                        src={previewIcon}
                        alt="Ícono actual"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="md:col-span-2 flex items-center gap-3 px-4 py-3 rounded-md border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/40">
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Visibilidad del enlace
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500">
                Los enlaces inactivos no aparecen en el panel de usuarios
              </p>
            </div>
            <Checkbox
              checked={formData.enl_estado === 1}
              onChange={() =>
                setFormData((prev) => ({
                  ...prev,
                  enl_estado: prev.enl_estado ? 0 : 1,
                }))
              }
              label="Activo"
            />
          </div>
        </div>

        {/* Botones */}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="px-5 py-2 rounded-md bg-slate-300 hover:bg-slate-200 dark:bg-slate-600 dark:hover:bg-slate-500 text-slate-700 dark:text-white transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className={`px-6 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-medium flex items-center gap-2 transition-colors ${saving ? "opacity-70 cursor-not-allowed" : ""}`}
          >
            {saving && (
              <span className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
            )}
            <span className="material-symbols-outlined">save</span>
            {isEdit ? "Actualizar" : "Guardar"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EnlaceForm;
