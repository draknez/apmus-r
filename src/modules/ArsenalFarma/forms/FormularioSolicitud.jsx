import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import SelectInput from "../../../components/ui/SelectInput.jsx";
import Select2Input from "../../../components/shared/inputs/Select2Input.jsx";
import Button from "../../../components/ui/Button.jsx";
import PageTitle from "../../../components/ui/PageTitle.jsx";
import { apiCall } from "../../../api/api.js";
import { getAppPrefix } from "../../../utils/utilidades.js";

export default function FormularioSolicitud({
  tiposSolicitud = {},
  ld = {},
  solicitud = null,
  mode = "create",
}) {
  const navigate = useNavigate();
  const isEdit = mode === "edit";

  const [tipoSolicitud, setTipoSolicitud] = useState("");
  const [medSelectList, setMedSelectList] = useState({});
  const [medVistaPre, setMedVistaPre] = useState({});
  const [medSlect, setMedSlect] = useState("");
  const [loading, setLoading] = useState(false);

  const medicamentoActual =
    medSlect && medVistaPre[medSlect] ? medVistaPre[medSlect] : null;

  useEffect(() => {
    if (tipoSolicitud === "eliminacion") {
      cargarMedicamentos();
    } else {
      setMedSelectList({});
      setMedVistaPre({});
      setMedSlect("");
    }
  }, [tipoSolicitud]);

  const cargarMedicamentos = async () => {
    setLoading(true);
    try {
      const data = await apiCall("/backnd/af/medicamentos");
      if (data.medSelectList) {
        const medSelectListObj = data.medSelectList.reduce((acc, med) => {
          acc[med.id] = med.nombre;
          return acc;
        }, {});
        setMedSelectList(medSelectListObj);

        if (data.medVistaPre) {
          const medVistaPreObj = data.medVistaPre.reduce((acc, med) => {
            acc[med.id] = {
              nombre_generico: med.nombre_generico,
              dosis_presentacion: med.dosis_presentacion,
              categoria: med.Categoria,
              subcategoria: med.Subcategoria,
            };
            return acc;
          }, {});
          setMedVistaPre(medVistaPreObj);
        }
      }
    } catch (error) {
      console.error("Error cargando medicamentos:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleContinuar = async () => {
    setLoading(true);
    try {
      const datos = {
        tipo: tipoSolicitud,
        medicamento_id: medSlect || null,
      };
      const response = await apiCall("/backnd/af/store", "POST", datos);
      if (response.success && response.redirect_url) {
        window.location.href = response.redirect_url;
      }
    } catch (error) {
      console.error("Error al crear solicitud:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() =>
            isEdit
              ? navigate(-1)
              : (window.location.href = getAppPrefix() + "/backnd/af")
          }
          className="w-10 h-10 flex items-center justify-center rounded-full bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors shadow-sm border border-slate-200 dark:border-slate-700"
          title="Volver atrás"
        >
          <span className="material-symbols-outlined text-2xl!">
            arrow_back
          </span>
        </button>
        <div>
          <PageTitle>
            {isEdit ? "Editar Solicitud" : "Nueva Solicitud"}
          </PageTitle>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isEdit
              ? `Actualizando los datos de la solicitud #${solicitud?.id || ""}`
              : "Inicie una nueva solicitud de incorporación o eliminación para el Arsenal Farmacéutico."}
          </p>
        </div>
      </div>

      <div className="w-full p-3 bg-white dark:bg-slate-800 shadow-sm dark:border-slate-700 rounded-lg">
        <form className="space-y-6" noValidate>
          <div className="max-w-md">
            <SelectInput
              label="Tipo de solicitud"
              options={tiposSolicitud}
              placeholder="- Seleccione el tipo de solicitud -"
              id="tipo_solicitud"
              name="tipo_solicitud"
              required
              value={tipoSolicitud}
              onChange={(e) => setTipoSolicitud(e.target.value)}
            />
          </div>

          {tipoSolicitud === "eliminacion" && (
            <div className="max-w-md">
              <Select2Input
                label="Medicamento a eliminar"
                name="medicamento_id"
                options={medSelectList}
                value={medSlect}
                onValueChange={(value) => setMedSlect(value)}
                placeholder={
                  loading
                    ? "Cargando medicamentos..."
                    : "- Seleccione el medicamento -"
                }
                id="medicamento_id"
                required
                disabled={loading}
                // className=''
              />
            </div>
          )}

          {tipoSolicitud === "eliminacion" && medicamentoActual && (
            <div className="relative max-w-2xl bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-700 bg-slate-100/50 dark:bg-slate-800/50 flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-600 dark:text-emerald-400 text-xl font-variation-bold">
                  medication
                </span>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                  Detalles
                </span>
              </div>
              <div className="p-6">
                <div className="flex gap-6 items-start">
                  <div className="hidden md:flex shrink-0 w-16 h-16 items-center justify-center bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl text-emerald-600 dark:text-emerald-400">
                    <span className="material-symbols-outlined text-4xl">
                      pill
                    </span>
                  </div>
                  <div className="flex-1 space-y-4">
                    <div>
                      <h3 className="text-2xl font-bold text-slate-800 dark:text-white leading-tight">
                        {medicamentoActual.nombre_generico}
                      </h3>
                      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <span className="material-symbols-outlined text-lg">
                          science
                        </span>
                        <span className="text-sm font-medium">
                          {medicamentoActual.dosis_presentacion || "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex pt-4 border-t border-slate-100 dark:border-slate-700">
            <Button
              onClick={handleContinuar}
              variant="primary"
              icon="arrow_forward"
              loading={loading}
              disabled={
                !tipoSolicitud || (tipoSolicitud === "eliminacion" && !medSlect)
              }
              className="px-8"
            >
              {loading ? "Procesando..." : "Crear Solicitud y Continuar"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
