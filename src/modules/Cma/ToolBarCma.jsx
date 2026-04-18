import React, { useState, useEffect } from "react";
import InputGenerico from "./partials/InputGenerico";
import LabelGenerico from "./partials/LabelGenerico";
import SeleccionOptions from "./partials/SeleccionOptions.jsx";
import { getAppPrefix } from "../../utils/utilidades.js";
const prefix = getAppPrefix();

const STORAGE_KEY_ASIGNADOS = "cma.filter.asignados";

function ToolbarCma({ canCreate, isCoder, coders = [] }) {
  const isCreateAllowed =
    canCreate === true || canCreate === "1" || canCreate === "true";
  const isCoderRole = isCoder === true || isCoder === "1" || isCoder === "true";
  const canSeeOnlyCma = isCoderRole || isCreateAllowed;

  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterAsignados, setFilterAsignados] = useState(false);
  const [onlyCma, setOnlyCma] = useState(false);
  const [filterDisabled, setFilterDisabled] = useState(false);
  const [filterDone, setFilterDone] = useState(false);
  const [selectedCoderId, setSelectedCoderId] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Acciones masivas (se controlan por selección desde ListCma)
  const [selection, setSelection] = useState({ count: 0, ids: [] });
  const [bulkCoderId, setBulkCoderId] = useState(null);
  const [bulkWorking, setBulkWorking] = useState(false);
  const [bulkDone, setBulkDone] = useState(false);
  const [showBulkBar, setShowBulkBar] = useState(false);

  useEffect(() => {
    const handleSelectionChanged = (event) => {
      const ids = Array.isArray(event?.detail?.ids) ? event.detail.ids : [];
      const count = Number.isFinite(event?.detail?.count)
        ? event.detail.count
        : ids.length;
      setSelection({ ids, count });
      if (count === 0) {
        setBulkCoderId(null);
        setBulkDone(false);
      }
    };

    window.addEventListener("cma:selection-changed", handleSelectionChanged);
    return () =>
      window.removeEventListener(
        "cma:selection-changed",
        handleSelectionChanged,
      );
  }, []);

  // Animación para el panel de selección múltiple
  useEffect(() => {
    setShowBulkBar((selection?.count ?? 0) > 0);
  }, [selection?.count]);

  useEffect(() => {
    const handleBulkWorking = (event) => {
      setBulkWorking(!!event?.detail);
    };

    window.addEventListener("cma:bulk-working", handleBulkWorking);
    return () =>
      window.removeEventListener("cma:bulk-working", handleBulkWorking);
  }, []);

  // Mantener el botón "pegado" (persistencia) para Coder
  useEffect(() => {
    if (!isCoderRole) {
      return;
    }

    const saved = window.localStorage.getItem(STORAGE_KEY_ASIGNADOS);
    const enabled = saved === null ? true : saved === "1" || saved === "true";
    if (saved === null) {
      window.localStorage.setItem(STORAGE_KEY_ASIGNADOS, "1");
    }
    setFilterAsignados(enabled);
    window.dispatchEvent(
      new CustomEvent("cma:filter-asignados", { detail: enabled }),
    );
  }, [isCoderRole]);

  const togglePanel = () => {
    window.dispatchEvent(new CustomEvent("cma:toggle-create"));
  };

  // Debounce search to avoid too many requests
  useEffect(() => {
    const timer = setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("cma:search", { detail: searchTerm }),
      );
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    // Solo para Admin/Sa (mismo criterio usado para creación)
    if (!isCreateAllowed) {
      return;
    }
    window.dispatchEvent(
      new CustomEvent("cma:filter-coder", { detail: selectedCoderId }),
    );
  }, [selectedCoderId, isCreateAllowed]);

  // Debounce filtro de fechas (por fecha de intervención)
  useEffect(() => {
    const timer = setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("cma:filter-dates", {
          detail: { from: dateFrom, to: dateTo },
        }),
      );
    }, 300);
    return () => clearTimeout(timer);
  }, [dateFrom, dateTo]);

  const handleExport = () => {
    const url = new URL(window.location.origin + `${prefix}/backnd/cma/export`);
    if (searchTerm) {
      url.searchParams.set("srch", searchTerm);
    }
    if (isCreateAllowed && selectedCoderId) {
      url.searchParams.set("coder_id", selectedCoderId);
    }
    if (filterAsignados) {
      url.searchParams.set("assigned_only", "1");
    }
    if (dateFrom) {
      url.searchParams.set("fch_ini", dateFrom);
    }
    if (dateTo) {
      url.searchParams.set("fch_fin", dateTo);
    }
    if (onlyCma) {
      url.searchParams.set("only_cma", "1");
    }

    window.location.href = url.toString();
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="dark:bg-slate-700 bg-white flex items-center gap-2 [&>*]:transition ease-out rounded shadow-md p-2">
        <input
          type="text"
          placeholder="Buscar por (nombre/RUT/N°HC)"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="h-[44px] w-[260px] shrink-0 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-3 outline-none"
        />

        {isCreateAllowed && (
          <button
            type="button"
            onClick={togglePanel}
            className="bg-emerald-500 hover:bg-emerald-400 text-white font-medium flex items-center gap-2 p-2 rounded cursor-pointer"
          >
            Añadir nuevo Registro Individual/Masivo
          </button>
        )}

        {isCreateAllowed && (
          <select
            value={selectedCoderId}
            onChange={(e) => setSelectedCoderId(e.target.value)}
            className="h-[44px] rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 pl-2 pr-8 py-1 outline-none"
            title="Filtrar por coder"
          >
            <option value="">Todos los coders</option>
            {Array.isArray(coders) &&
              coders.map((coder) => (
                <option key={coder.id} value={String(coder.id)}>
                  {coder.full_name}
                </option>
              ))}
          </select>
        )}

        {canSeeOnlyCma && (
          <div className="flex items-center gap-2">
            {isCoderRole && (
              <button
                type="button"
                onClick={() => {
                  const newState = !filterAsignados;
                  setFilterAsignados(newState);
                  window.localStorage.setItem(
                    STORAGE_KEY_ASIGNADOS,
                    newState ? "1" : "0",
                  );
                  window.dispatchEvent(
                    new CustomEvent("cma:filter-asignados", {
                      detail: newState,
                    }),
                  );
                }}
                className={`font-medium flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${
                  filterAsignados
                    ? "bg-emerald-500 hover:bg-emerald-400 text-white"
                    : "bg-slate-200 hover:bg-slate-300 dark:bg-slate-600 dark:hover:bg-slate-500 text-slate-600 dark:text-slate-200"
                }`}
              >
                <span className="material-symbols-outlined">
                  {filterAsignados ? "check_box" : "check_box_outline_blank"}
                </span>
                Mis asignados
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                const next = !onlyCma;
                setOnlyCma(next);
                window.dispatchEvent(
                  new CustomEvent("cma:filter-only-cma", { detail: next }),
                );
              }}
              title={
                onlyCma
                  ? "Mostrando solo CMA (Electiva + Urgencia)"
                  : "Mostrar solo CMA (Electiva + Urgencia)"
              }
              className={`font-medium flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${
                onlyCma
                  ? "bg-emerald-500 hover:bg-emerald-400 text-white"
                  : "bg-slate-200 hover:bg-slate-300 dark:bg-slate-600 dark:hover:bg-slate-500 text-slate-600 dark:text-slate-200"
              }`}
              data-tippy-content={onlyCma ? "Solo CMA: ON" : "Solo CMA: OFF"}
            >
              <span className="material-symbols-outlined">
                {onlyCma ? "check_box" : "check_box_outline_blank"}
              </span>
              Solo CMA
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !filterDisabled;
                setFilterDisabled(next);
                window.dispatchEvent(
                  new CustomEvent("cma:filter-disabled", { detail: next }),
                );
              }}
              title={
                filterDisabled
                  ? "Mostrando solo registros desabilitados"
                  : "Filtrar registros desabilitados"
              }
              data-tippy-content={
                filterDisabled ? "Desabilitados: ON" : "Desabilitados: OFF"
              }
              className={`font-medium flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${
                filterDisabled
                  ? "bg-rose-600 hover:bg-rose-500 text-white"
                  : "bg-slate-200 hover:bg-slate-300 dark:bg-slate-600 dark:hover:bg-slate-500 text-slate-600 dark:text-slate-200"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">
                mode_off_on
              </span>
              Desabilitados
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !filterDone;
                setFilterDone(next);
                window.dispatchEvent(
                  new CustomEvent("cma:filter-done", { detail: next }),
                );
              }}
              title={
                filterDone
                  ? "Mostrando solo registros listos"
                  : "Filtrar registros listos"
              }
              data-tippy-content={filterDone ? "Listos: ON" : "Listos: OFF"}
              className={`font-medium flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${
                filterDone
                  ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                  : "bg-slate-200 hover:bg-slate-300 dark:bg-slate-600 dark:hover:bg-slate-500 text-slate-600 dark:text-slate-200"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">
                check_circle
              </span>
              Listos
            </button>
          </div>
        )}

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-2 rounded-md bg-slate-100 dark:bg-slate-800 h-[44px] w-[195px]">
            <LabelGenerico className="w-[44px] mb-0 h-full flex items-center justify-center text-center text-gray-400 shrink-0">
              Desde:
            </LabelGenerico>
            <InputGenerico
              type="date"
              name="fch_ini"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="border-none shadow-none bg-transparent flex-1 min-w-0"
            />
          </div>

          <div className="flex items-center gap-1 px-2 rounded-md bg-slate-100 dark:bg-slate-800 h-[44px] w-[195px]">
            <LabelGenerico className="w-[44px] mb-0 h-full flex items-center justify-center text-center text-gray-400 shrink-0">
              Hasta:
            </LabelGenerico>
            <InputGenerico
              type="date"
              name="fch_fin"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="border-none shadow-none bg-transparent flex-1 min-w-0"
            />
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <a
            href={`${prefix}/backnd/cma/template`}
            title="Descargar plantilla"
            className="bg-slate-600 hover:bg-slate-500 text-white font-medium flex items-center justify-center p-2 rounded cursor-pointer"
            data-tippy-content="Descargar plantilla"
          >
            <span className="material-symbols-outlined">download</span>
          </a>

          <button
            type="button"
            title="Exportar"
            onClick={handleExport}
            className="bg-emerald-500 hover:bg-emerald-400 text-white font-medium flex items-center justify-center p-2 rounded cursor-pointer"
            data-tippy-content="Exportar"
          >
            <span className="material-symbols-outlined transition-all duration-500 text-white cursor-pointer">
              file_export
            </span>
          </button>
        </div>
      </div>

      <div
        className={`transition-all duration-200 ease-out overflow-hidden will-change-[max-height,opacity,transform] ${
          showBulkBar
            ? "max-h-[120px] opacity-100 translate-y-0"
            : "max-h-0 opacity-0 -translate-y-1 pointer-events-none"
        }`}
        aria-hidden={!showBulkBar}
      >
        <div className="bg-white dark:bg-slate-700 rounded shadow-md border border-slate-200 dark:border-slate-700 px-3 py-2 flex items-center justify-between">
          <SeleccionOptions
            coders={coders}
            showCoderSelect={isCreateAllowed}
            showDeleteButton={isCreateAllowed}
            selectedCoderId={bulkCoderId ?? ""}
            showDoneToggle={isCoderRole}
            bulkDone={bulkDone}
            onChangeDone={(nextDone) => {
              if (!selection?.ids?.length) return;
              if (bulkWorking) return;

              const prev = bulkDone;
              setBulkDone(!!nextDone);

              const actionLabel = nextDone
                ? 'marcar como "Listo"'
                : 'marcar como "No listo"';
              const ok = confirm(
                `¿Confirmas ${actionLabel} a ${selection.count} registro(s) seleccionado(s)?`,
              );
              if (!ok) {
                setBulkDone(prev);
                return;
              }

              window.dispatchEvent(
                new CustomEvent("cma:bulk-toggle-done", {
                  detail: { ids: selection.ids, done: !!nextDone },
                }),
              );
            }}
            onChangeCoder={(id) => {
              setBulkCoderId(id);
              if (id === null) return;
              if (!selection?.ids?.length) return;
              if (bulkWorking) return;

              const isClear = parseInt(id) === 0;
              const actionLabel = isClear ? "quitar el coder" : "asignar coder";

              const ok = confirm(
                `¿Confirmas ${actionLabel} a ${selection.count} registro(s) seleccionado(s)?`,
              );
              if (!ok) {
                setBulkCoderId(null);
                return;
              }

              window.dispatchEvent(
                new CustomEvent("cma:bulk-assign-coder", {
                  detail: { ids: selection.ids, coder_id: isClear ? null : id },
                }),
              );
            }}
            onDelete={() => {
              window.dispatchEvent(
                new CustomEvent("cma:bulk-delete", {
                  detail: { ids: selection.ids },
                }),
              );
            }}
            disabled={bulkWorking}
          />

          <div className="text-xs font-semibold text-slate-600 dark:text-slate-200">
            Seleccionados: <span className="font-bold">{selection.count}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ToolbarCma;
