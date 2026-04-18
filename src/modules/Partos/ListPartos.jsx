/**
 * ========================================================================
 * LIST PARTOS - Listado de registros de partos
 * ========================================================================
 * Componente que muestra una tabla con todos los pacientes registrados
 * en el libro de partos con sus datos principales y opciones de acción.
 *
 * FUNCIONALIDADES:
 * - Listado completo de pacientes
 * - Barra de progreso por registro
 * - Botones de ver, editar y eliminar
 * - Búsqueda y filtrado
 * - Paginación
 * - Responsive
 */

import React, { useState, useEffect } from "react";
import ProgressBar from "./partials/ProgressBar.jsx";
import ObsPartos from "./partials/ObsPartos.jsx";
import PaginationCma from "../Cma/partials/PaginationCma.jsx";
import { getAppPrefix } from "../../utils/utilidades.js";

const prefix = getAppPrefix();
const STORAGE_KEY_PER_PAGE = "partos.per_page";

function ListPartos({ canHistoric = "false", canDelete = "false" }) {
  const canHistoricRecords =
    canHistoric === true || String(canHistoric).toLowerCase() === "true";
  const canDeleteRecords =
    canDelete === true || String(canDelete).toLowerCase() === "true";
  const [pacientes, setPacientes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [showComplete, setShowComplete] = useState(false);
  const [expandedRows, setExpandedRows] = useState(null);
  const [filterMonth, setFilterMonth] = useState("");
  const [filterYear, setFilterYear] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [deletingPacId, setDeletingPacId] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [total, setTotal] = useState(0);
  const [perPage, setPerPage] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_PER_PAGE);
      return saved ? parseInt(saved) : 10;
    } catch {
      return 10;
    }
  });

  useEffect(() => {
    loadPacientes();
  }, [currentPage, searchTerm, showComplete, filterMonth, filterYear, perPage]);

  // Escuchar eventos del toolbar
  useEffect(() => {
    const handleSearch = (e) => {
      setSearchTerm(e.detail);
      setCurrentPage(1);
    };

    const handleFilterMonth = (e) => {
      console.log("Evento filter-month recibido:", e.detail);
      setFilterMonth(e.detail);
      setCurrentPage(1);
    };

    const handleFilterYear = (e) => {
      console.log("Evento filter-year recibido:", e.detail);
      setFilterYear(e.detail);
      setCurrentPage(1);
    };

    const handleFilterComplete = (e) => {
      setShowComplete(e.detail);
      setCurrentPage(1);
    };

    const handleRecordUpdated = (e) => {
      const updatedPacId =
        e?.detail?.pac_id ?? e?.detail?.data?.pac_id ?? e?.detail?.paciente_id;

      if (updatedPacId) {
        try {
          window.sessionStorage.removeItem(`partos.progress.${updatedPacId}`);
        } catch {
          // sin accion: cache best-effort
        }
      }

      loadPacientes();
    };

    const handleEditingStart = () => setIsEditing(true);
    const handleEditingEnd = () => setIsEditing(false);
    const handleEditingToggle = (e) => {
      if (e?.detail?.pacId) {
        setIsEditing(true);
      }
    };
    const handleCreatingStart = () => setIsCreating(true);
    const handleCreatingEnd = () => setIsCreating(false);

    window.addEventListener("partos:search", handleSearch);
    window.addEventListener("partos:filter-month", handleFilterMonth);
    window.addEventListener("partos:filter-year", handleFilterYear);
    window.addEventListener("partos:filter-complete", handleFilterComplete);
    window.addEventListener("partos:record-updated", handleRecordUpdated);
    window.addEventListener("partos:editing-start", handleEditingStart);
    window.addEventListener("partos:editing-end", handleEditingEnd);
    window.addEventListener("partos:toggle-edit", handleEditingToggle);
    window.addEventListener("partos:creating-start", handleCreatingStart);
    window.addEventListener("partos:creating-end", handleCreatingEnd);

    return () => {
      window.removeEventListener("partos:search", handleSearch);
      window.removeEventListener("partos:filter-month", handleFilterMonth);
      window.removeEventListener("partos:filter-year", handleFilterYear);
      window.removeEventListener(
        "partos:filter-complete",
        handleFilterComplete,
      );
      window.removeEventListener("partos:record-updated", handleRecordUpdated);
      window.removeEventListener("partos:editing-start", handleEditingStart);
      window.removeEventListener("partos:editing-end", handleEditingEnd);
      window.removeEventListener("partos:toggle-edit", handleEditingToggle);
      window.removeEventListener("partos:creating-start", handleCreatingStart);
      window.removeEventListener("partos:creating-end", handleCreatingEnd);
    };
  }, []);

  const loadPacientes = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: currentPage,
        "srch-partos": searchTerm,
        complete_partos: showComplete ? "1" : "0",
        per_page: perPage,
      });

      if (filterMonth) params.append("filter_month", filterMonth);
      if (filterYear) params.append("filter_year", filterYear);

      const response = await fetch(
        `${prefix}/backnd/partos?${params.toString()}`,
        {
          headers: {
            Accept: "application/json",
            "X-Requested-With": "XMLHttpRequest",
          },
        },
      );

      if (!response.ok) {
        throw new Error("Error al cargar los datos");
      }

      const data = await response.json();

      setPacientes(data.data || []);
      setCurrentPage(data.current_page || 1);
      setLastPage(data.last_page || 1);
      setTotal(data.total || 0);
    } catch (err) {
      console.error("Error cargando pacientes:", err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (pacId) => {
    if (!canDeleteRecords) {
      alert("No tienes permisos para eliminar registros.");
      return;
    }

    if (deletingPacId) return;

    if (!confirm("¿Estás seguro de que deseas eliminar este paciente?")) {
      return;
    }

    try {
      setDeletingPacId(pacId);
      const token = document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute("content");

      const response = await fetch(`${prefix}/backnd/partos/delete/${pacId}`, {
        method: "DELETE",
        headers: {
          "X-CSRF-TOKEN": token,
          Accept: "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
      });

      if (!response.ok) {
        throw new Error("Error al eliminar el paciente");
      }

      setExpandedRows((prev) => (prev === pacId ? null : prev));

      // Esperar animación antes de recargar
      setTimeout(() => {
        setDeletingPacId(null);
        loadPacientes();
      }, 280);
    } catch (err) {
      setDeletingPacId(null);
      console.error("Error eliminando paciente:", err);
      alert("Error al eliminar el paciente: " + err.message);
    }
  };

  const handleMarkComplete = async (pacId) => {
    if (!canHistoricRecords) {
      alert("No tienes permisos para pasar registros a histórico.");
      return;
    }

    if (
      !confirm(
        "¿Marcar este registro como completo? Luego no podrás eliminarlo.",
      )
    ) {
      return;
    }

    try {
      const token = document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute("content");

      const response = await fetch(
        `${prefix}/backnd/partos/complete/${pacId}`,
        {
          method: "PATCH",
          headers: {
            "X-CSRF-TOKEN": token,
            Accept: "application/json",
            "X-Requested-With": "XMLHttpRequest",
          },
        },
      );

      const payload = await response.json();
      if (!response.ok || payload?.success === false) {
        throw new Error(payload?.message || "No se pudo marcar como completo");
      }

      setPacientes((prev) =>
        prev.map((pac) =>
          pac.pac_id === pacId ? { ...pac, pac_done: 1 } : pac,
        ),
      );
      window.dispatchEvent(
        new CustomEvent("partos:record-updated", { detail: { pac_id: pacId } }),
      );
    } catch (err) {
      console.error("Error marcando completo:", err);
      alert(err.message || "Error al marcar como completo");
    }
  };

  const handleEdit = (pacId) => {
    window.dispatchEvent(
      new CustomEvent("partos:toggle-edit", {
        detail: { pacId },
      }),
    );
  };

  const handleView = (pacId) => {
    window.dispatchEvent(
      new CustomEvent("partos:toggle-view", {
        detail: { pacId },
      }),
    );
  };

  const toggleHistorial = (pacId) => {
    setExpandedRows((prev) => (prev === pacId ? null : pacId));
  };

  const getNombreCompletoMadre = (pac) => {
    return [
      pac?.pac_name,
      pac?.pac_sec_name,
      pac?.pac_last_name,
      pac?.pac_sec_last_name,
    ]
      .filter((valor) => String(valor || "").trim() !== "")
      .join(" ");
  };

  const getFechaHoraParto = (parto) => {
    const valor = parto?.p_fecha_hora || parto?.p_fecha || "";
    if (!valor) return "";

    const texto = String(valor).trim();

    const match = texto.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
    if (match) {
      const [, anio, mes, dia, hora, minuto] = match;
      return `${dia}-${mes}-${anio} ${hora}:${minuto}`;
    }

    return texto;
  };

  const getCorrelativoParto = (parto) => {
    const correlativo = String(parto?.p_corelativo || "").trim();
    return correlativo;
  };

  if (isEditing || isCreating) return null;

  if (isLoading && pacientes.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-700 rounded-lg shadow-lg p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto mb-4"></div>
        <p className="text-slate-600 dark:text-slate-300">
          Cargando registros...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-slate-700 rounded-lg shadow-lg p-8 text-center">
        <div className="text-red-500 text-5xl mb-4">⚠️</div>
        <p className="text-slate-600 dark:text-slate-300 mb-4">
          Error al cargar los datos: {error}
        </p>
        <button
          onClick={loadPacientes}
          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-md transition-colors"
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Tabla de pacientes */}
      <div className="overflow-auto rounded-lg shadow-lg bg-white dark:bg-slate-700">
        <table className="w-full text-sm">
          <thead className="bg-slate-200 dark:bg-slate-800">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300 w-[120px]">
                Num correlativo
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300 w-[220px]">
                Nombre completo
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300 w-[140px]">
                Rut
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300 w-[220px]">
                Fecha y hora de parto
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300 w-[160px]">
                Tipo de parto
              </th>
              <th className="px-4 py-3 text-center font-semibold text-slate-700 dark:text-slate-300 w-[200px] sticky right-[-1px] bg-slate-200 dark:bg-slate-800">
                Opciones
              </th>
            </tr>
          </thead>
          <tbody>
            {pacientes.length === 0 ? (
              <tr>
                <td
                  colSpan="6"
                  className="text-center py-8 text-slate-500 dark:text-slate-400"
                >
                  No se encontraron registros
                </td>
              </tr>
            ) : (
              pacientes.map((pac) => {
                const isDone = Number(pac.pac_done || 0) === 1;
                const partosPaciente =
                  Array.isArray(pac.partos) && pac.partos.length > 0
                    ? pac.partos
                    : [null];

                return (
                  <React.Fragment key={pac.pac_id}>
                    {partosPaciente.map((parto, partoIndex) => (
                      <tr
                        key={`${pac.pac_id}-${parto?.p_id || `sinparto-${partoIndex}`}`}
                        className={`border-b border-slate-200 dark:border-slate-600 transition-all duration-300 ${
                          deletingPacId === pac.pac_id
                            ? "opacity-0 scale-[0.98] pointer-events-none"
                            : "opacity-100 scale-100 hover:bg-slate-50 dark:hover:bg-slate-600"
                        }`}
                      >
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-300 truncate">
                          {getCorrelativoParto(parto)}
                        </td>
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-300 truncate">
                          {getNombreCompletoMadre(pac)}
                        </td>
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-300 truncate">
                          {pac.pac_rut || ""}
                        </td>
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-300 truncate">
                          {getFechaHoraParto(parto)}
                        </td>
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-300 truncate">
                          {parto?.p_tip_parto || parto?.p_ins || ""}
                        </td>
                        {partoIndex === 0 && (
                          <td
                            rowSpan={partosPaciente.length}
                            className="px-2 py-2 align-top sticky right-[-1px] bg-slate-100 dark:bg-slate-800"
                          >
                            <div className="flex flex-col gap-1.5 items-center">
                              <div className="w-[130px]">
                                <ProgressBar pacId={pac.pac_id} />
                              </div>

                              <div className="flex justify-center items-center gap-1.5">
                                <button
                                  onClick={() => handleView(pac.pac_id)}
                                  disabled={deletingPacId === pac.pac_id}
                                  data-tippy-content="Ver Registro completo"
                                  className="size-8 flex items-center justify-center bg-purple-400 hover:bg-purple-300 disabled:bg-slate-400 disabled:cursor-not-allowed rounded transition-colors shadow"
                                >
                                  <span className="material-symbols-outlined text-white text-[18px] leading-none">
                                    visibility
                                  </span>
                                </button>

                                {!isDone && (
                                  <button
                                    onClick={() =>
                                      handleMarkComplete(pac.pac_id)
                                    }
                                    disabled={
                                      deletingPacId === pac.pac_id ||
                                      !canHistoricRecords
                                    }
                                    data-tippy-content={
                                      canHistoricRecords
                                        ? "Pasar a Registro Historico (completo)"
                                        : "Solo Sa, Admin y Jefe pueden pasar a histórico"
                                    }
                                    className="size-8 flex items-center justify-center bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-400 disabled:cursor-not-allowed rounded transition-colors shadow"
                                  >
                                    <span className="material-symbols-outlined text-white text-[18px] leading-none">
                                      arrow_forward
                                    </span>
                                  </button>
                                )}

                                <button
                                  onClick={() => handleEdit(pac.pac_id)}
                                  disabled={deletingPacId === pac.pac_id}
                                  data-tippy-content="Editar Registro"
                                  className="btn-edit-partos size-8 flex items-center justify-center bg-sky-400 hover:bg-sky-300 disabled:bg-slate-400 disabled:cursor-not-allowed rounded transition-colors shadow"
                                  data-pac-id={pac.pac_id}
                                >
                                  <span className="material-symbols-outlined text-white text-[18px] leading-none">
                                    edit_note
                                  </span>
                                </button>

                                {!isDone && (
                                  <button
                                    onClick={() => handleDelete(pac.pac_id)}
                                    disabled={
                                      deletingPacId === pac.pac_id ||
                                      !canDeleteRecords
                                    }
                                    data-tippy-content={
                                      canDeleteRecords
                                        ? "Eliminar Registro"
                                        : "Solo Sa, Admin y Jefe pueden eliminar registros"
                                    }
                                    className="size-8 flex items-center justify-center bg-red-400 hover:bg-red-300 disabled:bg-slate-400 disabled:cursor-not-allowed rounded transition-colors shadow"
                                  >
                                    <span className="material-symbols-outlined text-white text-[18px] leading-none">
                                      {deletingPacId === pac.pac_id
                                        ? "hourglass_top"
                                        : "delete"}
                                    </span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}

                    {/* Barra OBSERVACIONES - siempre visible debajo del registro */}
                    <tr
                      className={`border-b-2 border-slate-700 dark:border-slate-500 transition-all duration-300 ${deletingPacId === pac.pac_id ? "opacity-0 scale-[0.98] pointer-events-none" : "opacity-100 scale-100"}`}
                    >
                      <td colSpan="6" className="p-0">
                        <button
                          type="button"
                          disabled={deletingPacId === pac.pac_id}
                          onClick={() => toggleHistorial(pac.pac_id)}
                          className={`w-full flex items-center justify-center gap-0.5 py-1 text-xs font-semibold transition-colors ${
                            expandedRows === pac.pac_id
                              ? "bg-emerald-600 text-white"
                              : "bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-500 dark:text-slate-300"
                          }`}
                        >
                          OBSERVACIONES
                          <span
                            className={`material-symbols-outlined text-base leading-none transition-transform ${
                              expandedRows === pac.pac_id ? "rotate-180" : ""
                            }`}
                          >
                            arrow_drop_down
                          </span>
                        </button>
                      </td>
                    </tr>

                    {/* Fila expandible con observaciones */}
                    {expandedRows === pac.pac_id && (
                      <tr
                        className={`border-b border-slate-200 dark:border-slate-600 transition-all duration-300 ${deletingPacId === pac.pac_id ? "opacity-0 scale-[0.98] pointer-events-none" : "opacity-100 scale-100"}`}
                      >
                        <td
                          colSpan="6"
                          className="p-0 bg-slate-200 dark:bg-slate-900"
                        >
                          <ObsPartos pacId={pac.pac_id} />
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      <div className="flex items-center mt-2 gap-4">
        <PaginationCma
          pagination={{ current_page: currentPage, last_page: lastPage, total }}
          onPageChange={(page) => setCurrentPage(page)}
        />
        <div className="ml-auto flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
            <span className="whitespace-nowrap">Por página:</span>
            <select
              value={String(perPage)}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                try {
                  window.localStorage.setItem(STORAGE_KEY_PER_PAGE, val);
                } catch {}
                setPerPage(val);
                setCurrentPage(1);
              }}
              className="h-[34px] w-[80px] pl-2 pr-6 py-1 text-xs rounded-md bg-white dark:bg-slate-800 text-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm transition-colors"
            >
              <option value="10">10</option>
              <option value="25">25</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </div>
          <div className="text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
            Total de registros: <span className="font-semibold">{total}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ListPartos;
