import React, { useEffect, useState } from "react";
import { getAppPrefix } from "../../../utils/utilidades.js";
import CreateDetallesTurnos from "../CreateDetallesTurnos.jsx";

const prefix = getAppPrefix();

const initialFormData = {
  pt_entrega_date: "",
  pt_recibe_date: "",
  pt_entrega: "",
  pt_recibe: "",
  pt_traslados: [],
  pt_traslados_count: 0,
  pt_fallecidos: [],
  pt_fallecidos_count: 0,
  pt_eventosad: [],
  pt_eventosad_count: 0,
  pt_glucometro: "",
  pt_elecardio: "",
  pt_saturometro: "",
  pt_ultrasonido: "",
  pt_cardiofet: "",
  pt_amnio: "",
  pt_ecg: "",
  pt_vdrl: "",
};

const createEmptyDetalle = () => ({
  td_sala: "",
  td_cama: "",
  td_nombre: "",
  td_edad: "",
  td_frec_items: [""],
  td_diagn_items: [""],
  td_eco_items: [""],
  td_pep_items: [""],
  td_indicaciones_items: [""],
  td_horario_items: [""],
  td_pautas: "",
});

function EditTurnos() {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [turnoId, setTurnoId] = useState(null);
  const [notification, setNotification] = useState(null);
  const [formData, setFormData] = useState(initialFormData);
  const [detalles, setDetalles] = useState([]);

  useEffect(() => {
    const handleToggleEdit = async (event) => {
      const ptId = event?.detail?.ptId;
      if (!ptId) return;

      if (!isOpen) {
        setTurnoId(ptId);
        setIsVisible(true);
        setIsOpen(true);
        window.dispatchEvent(new CustomEvent("turnos:editing-start"));
        await loadTurno(ptId);
        return;
      }

      handleClose();
    };

    window.addEventListener("turnos:toggle-edit", handleToggleEdit);
    return () =>
      window.removeEventListener("turnos:toggle-edit", handleToggleEdit);
  }, [isOpen]);

  useEffect(() => {
    if (!notification) return;
    const timeoutId = setTimeout(() => setNotification(null), 3000);
    return () => clearTimeout(timeoutId);
  }, [notification]);

  const toItems = (value) => {
    const text = String(value || "").trim();
    if (!text) return [""];
    const parsed = text
      .split("|")
      .map((item) => item.trim())
      .filter((item) => item !== "");
    return parsed.length > 0 ? parsed : [""];
  };

  const toLine = (items) =>
    (Array.isArray(items) ? items : [])
      .map((item) => String(item || "").trim())
      .filter((item) => item !== "")
      .join(" | ");

  const maxItems = 10;

  const normalizeListSize = (list, count) => {
    const safeCount = Math.max(0, Math.min(Number(count) || 0, maxItems));
    const next = Array.isArray(list) ? [...list] : [];
    if (next.length > safeCount) return next.slice(0, safeCount);
    while (next.length < safeCount) next.push("");
    return next;
  };

  const parseJsonArray = (value) => {
    if (Array.isArray(value)) return value;
    const text = String(value || "").trim();
    if (!text) return [];
    try {
      const parsed = JSON.parse(text);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const loadTurno = async (ptId) => {
    try {
      setIsLoading(true);
      setNotification(null);

      const response = await fetch(`${prefix}/backnd/turnos/show/${ptId}`, {
        headers: {
          Accept: "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok || payload?.success === false) {
        throw new Error(
          payload?.message || "No se pudo cargar el turno para editar.",
        );
      }

      const turno = payload?.data || {};
      const traslados = parseJsonArray(turno.pt_traslados);
      const fallecidos = parseJsonArray(turno.pt_fallecidos);
      const eventos = parseJsonArray(turno.pt_eventosad || turno.pt_evntosad);

      setFormData({
        pt_entrega_date: turno.pt_entrega_date || "",
        pt_recibe_date: turno.pt_recibe_date || "",
        pt_entrega: turno.pt_entrega || "",
        pt_recibe: turno.pt_recibe || "",
        pt_traslados: normalizeListSize(
          traslados,
          turno.pt_traslados_count ?? traslados.length,
        ),
        pt_traslados_count: turno.pt_traslados_count ?? traslados.length,
        pt_fallecidos: normalizeListSize(
          fallecidos,
          turno.pt_fallecidos_count ?? fallecidos.length,
        ),
        pt_fallecidos_count: turno.pt_fallecidos_count ?? fallecidos.length,
        pt_eventosad: normalizeListSize(
          eventos,
          turno.pt_eventosad_count ?? eventos.length,
        ),
        pt_eventosad_count: turno.pt_eventosad_count ?? eventos.length,
        pt_glucometro: turno.pt_glucometro || "",
        pt_elecardio: turno.pt_elecardio || "",
        pt_saturometro: turno.pt_saturometro || "",
        pt_ultrasonido: turno.pt_ultrasonido || "",
        pt_cardiofet: turno.pt_cardiofet || "",
        pt_amnio: turno.pt_amnio || "",
        pt_ecg: turno.pt_ecg || "",
        pt_vdrl: turno.pt_vdrl || "",
      });

      const detallesTurno = Array.isArray(turno.detalles)
        ? turno.detalles.map((detalle) => ({
            td_sala: detalle.td_sala || "",
            td_cama: detalle.td_cama || "",
            td_nombre: detalle.td_nombre || "",
            td_edad: detalle.td_edad ?? "",
            td_frec_items: toItems(detalle.td_frec),
            td_diagn_items: toItems(detalle.td_diagn),
            td_eco_items: toItems(detalle.td_eco),
            td_pep_items: toItems(detalle.td_pep),
            td_indicaciones_items: toItems(detalle.td_indicaciones),
            td_horario_items: toItems(detalle.td_horario),
            td_pautas: detalle.td_pautas ?? "",
          }))
        : [];

      // Mantiene exactamente la cantidad de detalles guardados (ni mas ni menos).
      setDetalles(detallesTurno);
    } catch (error) {
      setNotification({
        type: "error",
        message: error.message || "Error al cargar turno.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
      setIsClosing(false);
      setIsOpen(false);
      setTurnoId(null);
      setFormData(initialFormData);
      setDetalles([]);
      window.dispatchEvent(new CustomEvent("turnos:editing-end"));
    }, 250);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    if (name.endsWith("_count")) {
      const count = Math.max(0, Math.min(Number(value) || 0, maxItems));
      const listField = name.replace("_count", "");
      setFormData((prev) => ({
        ...prev,
        [name]: count,
        [listField]: normalizeListSize(prev[listField], count),
      }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleListItemChange = (field, index, value) => {
    setFormData((prev) => {
      const list = Array.isArray(prev[field]) ? [...prev[field]] : [];
      list[index] = value;
      return { ...prev, [field]: list };
    });
  };

  const handleAddDetalle = () => {
    setDetalles((prev) => [...prev, createEmptyDetalle()]);
  };

  const handleDetalleChange = (index, field, value) => {
    setDetalles((prev) =>
      prev.map((detalle, idx) =>
        idx === index ? { ...detalle, [field]: value } : detalle,
      ),
    );
  };

  const handleDetalleListChange = (index, field, itemIndex, value) => {
    setDetalles((prev) =>
      prev.map((detalle, idx) => {
        if (idx !== index) return detalle;
        const list = Array.isArray(detalle[field]) ? [...detalle[field]] : [""];
        list[itemIndex] = value;
        return { ...detalle, [field]: list };
      }),
    );
  };

  const handleAddDetalleListItem = (index, field) => {
    setDetalles((prev) =>
      prev.map((detalle, idx) => {
        if (idx !== index) return detalle;
        const list = Array.isArray(detalle[field]) ? [...detalle[field]] : [""];
        return { ...detalle, [field]: [...list, ""] };
      }),
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSaving || !turnoId) return;

    try {
      setIsSaving(true);
      setNotification(null);

      const token = document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute("content");
      const payload = {
        ...formData,
        detalles: detalles.map((detalle) => ({
          td_sala: detalle.td_sala === "" ? null : Number(detalle.td_sala),
          td_cama: detalle.td_cama === "" ? null : Number(detalle.td_cama),
          td_nombre: detalle.td_nombre,
          td_edad: detalle.td_edad === "" ? null : Number(detalle.td_edad),
          td_frec: toLine(detalle.td_frec_items),
          td_diagn: toLine(detalle.td_diagn_items),
          td_eco: toLine(detalle.td_eco_items),
          td_pep: toLine(detalle.td_pep_items),
          td_indicaciones: toLine(detalle.td_indicaciones_items),
          td_horario: toLine(detalle.td_horario_items),
          td_pautas:
            detalle.td_pautas === "" ? null : Number(detalle.td_pautas),
        })),
      };

      const response = await fetch(
        `${prefix}/backnd/turnos/update/${turnoId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "X-CSRF-TOKEN": token,
            "X-Requested-With": "XMLHttpRequest",
          },
          body: JSON.stringify(payload),
        },
      );

      const result = await response.json().catch(() => ({}));
      if (!response.ok || result?.success === false) {
        throw new Error(result?.message || "No se pudo actualizar el turno.");
      }

      setNotification({
        type: "success",
        message: result?.message || "Turno actualizado correctamente.",
      });
      window.dispatchEvent(
        new CustomEvent("turnos:record-updated", {
          detail: { pt_id: result?.data?.pt_id ?? turnoId },
        }),
      );
      setTimeout(() => {
        handleClose();
      }, 700);
    } catch (error) {
      setNotification({
        type: "error",
        message: error.message || "Error al actualizar turno.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (!isVisible) return null;

  const inputClassName =
    "w-full dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500";
  const labelClassName =
    "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1";
  const turnoHorarioOpciones = ["08-20", "20-08", "09-20", "20-09"];

  return (
    <div
      className={`space-y-3 transition-all duration-300 ${isClosing ? "opacity-0 -translate-y-1 scale-[0.99]" : "opacity-100 translate-y-0 scale-100"}`}
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="dark:bg-slate-700 bg-white rounded-lg shadow-lg p-3">
          <h4 className="font-semibold text-slate-700 dark:text-slate-100 mb-2">
            Datos del Turno
          </h4>
          {isLoading ? (
            <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-300">
              Cargando datos del turno...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className={labelClassName}>Fecha Entrega Turno</label>
                <select
                  name="pt_entrega_date"
                  value={formData.pt_entrega_date}
                  onChange={handleChange}
                  className={inputClassName}
                >
                  <option value="">Seleccione horario</option>
                  {turnoHorarioOpciones.map((opcion) => (
                    <option key={opcion} value={opcion}>
                      {opcion}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClassName}>Fecha Recepcion Turno</label>
                <select
                  name="pt_recibe_date"
                  value={formData.pt_recibe_date}
                  onChange={handleChange}
                  className={inputClassName}
                >
                  <option value="">Seleccione horario</option>
                  {turnoHorarioOpciones.map((opcion) => (
                    <option key={opcion} value={opcion}>
                      {opcion}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClassName}>Entrega</label>
                <input
                  type="text"
                  name="pt_entrega"
                  value={formData.pt_entrega}
                  onChange={handleChange}
                  className={inputClassName}
                  placeholder="Profesional que entrega"
                  maxLength={50}
                />
              </div>
              <div>
                <label className={labelClassName}>Recibe</label>
                <input
                  type="text"
                  name="pt_recibe"
                  value={formData.pt_recibe}
                  onChange={handleChange}
                  className={inputClassName}
                  placeholder="Profesional que recibe"
                  maxLength={50}
                />
              </div>
            </div>
          )}
        </div>

        <div className="dark:bg-slate-700 bg-white rounded-lg shadow-lg p-3">
          <h4 className="font-semibold text-slate-700 dark:text-slate-100 mb-2">
            Novedades
          </h4>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className={labelClassName}>Traslados</label>
              <div className="flex items-start gap-2">
                <input
                  type="number"
                  name="pt_traslados_count"
                  value={formData.pt_traslados_count}
                  onChange={handleChange}
                  min="0"
                  max={maxItems}
                  className="w-16 dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-2 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <div className="flex-1 grid grid-cols-1 gap-2">
                  {formData.pt_traslados.map((valor, index) => (
                    <input
                      key={`traslados-${index}`}
                      type="text"
                      value={valor}
                      onChange={(event) =>
                        handleListItemChange(
                          "pt_traslados",
                          index,
                          event.target.value,
                        )
                      }
                      className={inputClassName}
                      placeholder={`Traslado ${index + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <label className={labelClassName}>Fallecidos</label>
              <div className="flex items-start gap-2">
                <input
                  type="number"
                  name="pt_fallecidos_count"
                  value={formData.pt_fallecidos_count}
                  onChange={handleChange}
                  min="0"
                  max={maxItems}
                  className="w-16 dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-2 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <div className="flex-1 grid grid-cols-1 gap-2">
                  {formData.pt_fallecidos.map((valor, index) => (
                    <input
                      key={`fallecidos-${index}`}
                      type="text"
                      value={valor}
                      onChange={(event) =>
                        handleListItemChange(
                          "pt_fallecidos",
                          index,
                          event.target.value,
                        )
                      }
                      className={inputClassName}
                      placeholder={`Fallecido ${index + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <label className={labelClassName}>Eventos adversos</label>
              <div className="flex items-start gap-2">
                <input
                  type="number"
                  name="pt_eventosad_count"
                  value={formData.pt_eventosad_count}
                  onChange={handleChange}
                  min="0"
                  max={maxItems}
                  className="w-16 dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-2 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <div className="flex-1 grid grid-cols-1 gap-2">
                  {formData.pt_eventosad.map((valor, index) => (
                    <input
                      key={`eventosad-${index}`}
                      type="text"
                      value={valor}
                      onChange={(event) =>
                        handleListItemChange(
                          "pt_eventosad",
                          index,
                          event.target.value,
                        )
                      }
                      className={inputClassName}
                      placeholder={`Evento ${index + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="dark:bg-slate-700 bg-white rounded-lg shadow-lg p-3">
          <h4 className="font-semibold text-slate-700 dark:text-slate-100 mb-2">
            Equipos
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className={labelClassName}>Glucómetro</label>
              <input
                type="text"
                name="pt_glucometro"
                value={formData.pt_glucometro}
                onChange={handleChange}
                className={inputClassName}
                maxLength={50}
              />
            </div>
            <div>
              <label className={labelClassName}>Electrocardiograma</label>
              <input
                type="text"
                name="pt_elecardio"
                value={formData.pt_elecardio}
                onChange={handleChange}
                className={inputClassName}
                maxLength={50}
              />
            </div>
            <div>
              <label className={labelClassName}>Saturómetro</label>
              <input
                type="text"
                name="pt_saturometro"
                value={formData.pt_saturometro}
                onChange={handleChange}
                className={inputClassName}
                maxLength={50}
              />
            </div>
            <div>
              <label className={labelClassName}>Ultrasonido</label>
              <input
                type="text"
                name="pt_ultrasonido"
                value={formData.pt_ultrasonido}
                onChange={handleChange}
                className={inputClassName}
                maxLength={50}
              />
            </div>
            <div>
              <label className={labelClassName}>Cardiofet</label>
              <input
                type="text"
                name="pt_cardiofet"
                value={formData.pt_cardiofet}
                onChange={handleChange}
                className={inputClassName}
                maxLength={50}
              />
            </div>
          </div>
        </div>

        <div className="dark:bg-slate-700 bg-white rounded-lg shadow-lg p-3">
          <h4 className="font-semibold text-slate-700 dark:text-slate-100 mb-2">
            Exámenes
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className={labelClassName}>Amnio</label>
              <input
                type="text"
                name="pt_amnio"
                value={formData.pt_amnio}
                onChange={handleChange}
                className={inputClassName}
                maxLength={50}
              />
            </div>
            <div>
              <label className={labelClassName}>ECG</label>
              <input
                type="text"
                name="pt_ecg"
                value={formData.pt_ecg}
                onChange={handleChange}
                className={inputClassName}
                maxLength={50}
              />
            </div>
            <div>
              <label className={labelClassName}>VDRL</label>
              <input
                type="text"
                name="pt_vdrl"
                value={formData.pt_vdrl}
                onChange={handleChange}
                className={inputClassName}
                maxLength={50}
              />
            </div>
          </div>
        </div>

        {notification && (
          <div
            className={`rounded-md px-3 py-2 text-sm ${notification.type === "success" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300" : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"}`}
          >
            {notification.message}
          </div>
        )}

        <div className="dark:bg-slate-700 bg-white rounded-lg shadow-lg p-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={handleClose}
            disabled={isSaving}
            className="h-[40px] px-4 rounded border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors disabled:opacity-60"
          >
            Cerrar
          </button>
          <button
            type="submit"
            disabled={isSaving || isLoading}
            className="h-[40px] px-4 rounded bg-emerald-500 hover:bg-emerald-400 text-white font-medium transition-colors disabled:opacity-60"
          >
            {isSaving ? "Guardando..." : "Guardar turno"}
          </button>
        </div>
      </form>

      {!isLoading && (
        <CreateDetallesTurnos
          detalles={detalles}
          onAddDetalle={handleAddDetalle}
          onDetalleChange={handleDetalleChange}
          onDetalleListChange={handleDetalleListChange}
          onAddDetalleListItem={handleAddDetalleListItem}
        />
      )}
    </div>
  );
}

export default EditTurnos;
