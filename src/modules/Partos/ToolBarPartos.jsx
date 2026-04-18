/**
 * ========================================================================
 * TOOLBAR PARTOS - Barra de herramientas para gestión de partos
 * ========================================================================
 * Interfaz de búsqueda y filtrado para el módulo de partos
 *
 * FUNCIONALIDADES:
 * - Búsqueda por nombre, RUT, dirección, nacionalidad
 * - Filtro de partos completados
 * - Exportación de datos
 * - Creación de nuevos registros
 */

import React, { useState, useEffect } from "react";
import { getAppPrefix } from "../../utils/utilidades.js";

const prefix = getAppPrefix();

function ToolbarPartos({ canCreate = false, userData = {} }) {
  // Normalizar el valor de canCreate que puede venir como string del dataset
  const isCreateAllowed =
    canCreate === true ||
    canCreate === "1" ||
    canCreate === "true" ||
    canCreate === 1;

  const [searchTerm, setSearchTerm] = useState("");
  const [filterComplete, setFilterComplete] = useState(false);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [filterMonth, setFilterMonth] = useState("");
  const [filterYear, setFilterYear] = useState("");
  const [isEditMode, setIsEditMode] = useState(false);

  // Debounce search para evitar demasiadas solicitudes
  useEffect(() => {
    const timer = setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("partos:search", { detail: searchTerm }),
      );
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Filtro de partos completados
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("partos:filter-complete", { detail: filterComplete }),
    );
  }, [filterComplete]);

  // Debounce filtro de fechas
  useEffect(() => {
    const timer = setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("partos:filter-dates", {
          detail: { from: dateFrom, to: dateTo },
        }),
      );
    }, 300);
    return () => clearTimeout(timer);
  }, [dateFrom, dateTo]);

  // Filtro por mes
  useEffect(() => {
    console.log("ToolBarPartos - Emitiendo evento filter-month:", filterMonth);
    window.dispatchEvent(
      new CustomEvent("partos:filter-month", { detail: filterMonth }),
    );
  }, [filterMonth]);

  // Filtro por año
  useEffect(() => {
    console.log("ToolBarPartos - Emitiendo evento filter-year:", filterYear);
    window.dispatchEvent(
      new CustomEvent("partos:filter-year", { detail: filterYear }),
    );
  }, [filterYear]);

  // Listener para bloquear botón cuando se está editando
  useEffect(() => {
    const handleEditingStart = () => setIsEditMode(true);
    const handleEditingEnd = () => setIsEditMode(false);

    window.addEventListener("partos:editing-start", handleEditingStart);
    window.addEventListener("partos:editing-end", handleEditingEnd);

    return () => {
      window.removeEventListener("partos:editing-start", handleEditingStart);
      window.removeEventListener("partos:editing-end", handleEditingEnd);
    };
  }, []);

  const handleExport = () => {
    const url = new URL(
      window.location.origin + `${prefix}/backnd/partos/export`,
    );
    if (searchTerm) {
      url.searchParams.set("srch", searchTerm);
    }
    if (filterComplete) {
      url.searchParams.set("complete_partos", "1");
    }
    if (filterMonth) {
      url.searchParams.set("filter_month", filterMonth);
    }
    if (filterYear) {
      url.searchParams.set("filter_year", filterYear);
    }
    if (dateFrom) {
      url.searchParams.set("fch_ini", dateFrom);
    }
    if (dateTo) {
      url.searchParams.set("fch_fin", dateTo);
    }

    window.location.href = url.toString();
  };

  const handleCreate = () => {
    window.dispatchEvent(new CustomEvent("partos:toggle-create"));
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="dark:bg-slate-700 bg-white flex items-center gap-2 [&>*]:transition ease-out rounded shadow-md p-2">
        {/* Búsqueda */}
        <input
          type="text"
          placeholder="Buscar por nombre, RUT, dirección, nacionalidad..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="h-[44px] w-[420px] shrink-0 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-3 outline-none focus:ring-2 focus:ring-emerald-500"
        />

        {/* Botón Crear */}
        {isCreateAllowed && (
          <button
            type="button"
            onClick={handleCreate}
            disabled={isEditMode}
            className={`h-[44px] flex items-center justify-center px-5 rounded-lg transition-all duration-200 border select-none ${
              isEditMode
                ? "bg-slate-400 text-slate-200 border-slate-300 dark:border-slate-500 cursor-not-allowed opacity-60 font-medium"
                : "font-semibold border-emerald-300/60 dark:border-emerald-500/30 bg-[#12c89b] text-white cursor-pointer active:translate-y-[1px] active:shadow-[inset_3px_3px_8px_rgba(4,20,36,0.3),inset_-3px_-3px_8px_rgba(255,255,255,0.14)]"
            }`}
            data-tippy-content={
              isEditMode
                ? "Termina de editar el registro actual antes de crear uno nuevo"
                : "Agregar paciente"
            }
          >
            Agregar paciente
          </button>
        )}

        {/* Filtro por Mes */}
        <select
          value={filterMonth}
          onChange={(e) => setFilterMonth(e.target.value)}
          disabled={isEditMode}
          className="h-[44px] w-[170px] shrink-0 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-3 outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">Todos los meses</option>
          <option value="1">Enero</option>
          <option value="2">Febrero</option>
          <option value="3">Marzo</option>
          <option value="4">Abril</option>
          <option value="5">Mayo</option>
          <option value="6">Junio</option>
          <option value="7">Julio</option>
          <option value="8">Agosto</option>
          <option value="9">Septiembre</option>
          <option value="10">Octubre</option>
          <option value="11">Noviembre</option>
          <option value="12">Diciembre</option>
        </select>

        {/* Filtro por Año */}
        <select
          value={filterYear}
          onChange={(e) => setFilterYear(e.target.value)}
          disabled={isEditMode}
          className="h-[44px] w-[160px] shrink-0 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-3 outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">Todos los años</option>
          {Array.from({ length: new Date().getFullYear() - 1979 }, (_, i) => {
            const year = new Date().getFullYear() - i;
            return (
              <option key={year} value={year}>
                {year}
              </option>
            );
          })}
        </select>

        {/* Botón toggle Registro Histórico */}
        <button
          type="button"
          onClick={() => setFilterComplete((prev) => !prev)}
          disabled={isEditMode}
          aria-pressed={filterComplete}
          data-tippy-content={
            isEditMode
              ? "No puedes cambiar filtros mientras editas"
              : filterComplete
                ? "Mostrando Registro Histórico"
                : "Mostrar Registro Histórico"
          }
          className={`h-[44px] px-3 shrink-0 rounded-md border flex items-center gap-2 font-medium transition-colors ${
            filterComplete
              ? "bg-emerald-500 hover:bg-emerald-400 text-white border-emerald-300"
              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:bg-slate-200 dark:hover:bg-slate-700"
          } ${isEditMode ? "opacity-60 cursor-not-allowed" : ""}`}
        >
          <span className="material-symbols-outlined text-[18px] leading-none">
            check
          </span>
          <span className="text-sm whitespace-nowrap">Registro Histórico</span>
        </button>

        {/* Botones de Acción */}
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            data-tippy-content="Exportar"
            onClick={handleExport}
            className="h-[44px] w-[44px] bg-emerald-500 hover:bg-emerald-400 text-white font-medium flex items-center justify-center rounded cursor-pointer transition-colors"
          >
            <span className="material-symbols-outlined transition-all duration-500 text-white cursor-pointer text-[20px]">
              file_export
            </span>
          </button>

          <button
            type="button"
            data-tippy-content="Ayuda"
            onClick={() =>
              window.dispatchEvent(new CustomEvent("partos:toggle-help"))
            }
            className="h-[44px] w-[44px] bg-blue-500 hover:bg-blue-400 text-white font-medium flex items-center justify-center rounded cursor-pointer transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">help</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default ToolbarPartos;
