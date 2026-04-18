import React, { useEffect, useState } from "react";
import { getAppPrefix } from "../../utils/utilidades.js";

const prefix = getAppPrefix();

function ListTurnos() {
  const [turnos, setTurnos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isCreatingTurno, setIsCreatingTurno] = useState(false);
  const [isEditingTurno, setIsEditingTurno] = useState(false);

  useEffect(() => {
    loadTurnos();

    const handleRecordCreated = () => {
      loadTurnos();
    };

    const handleRecordUpdated = () => {
      loadTurnos();
    };

    window.addEventListener("turnos:record-created", handleRecordCreated);
    window.addEventListener("turnos:record-updated", handleRecordUpdated);

    return () => {
      window.removeEventListener("turnos:record-created", handleRecordCreated);
      window.removeEventListener("turnos:record-updated", handleRecordUpdated);
    };
  }, []);

  useEffect(() => {
    const handleCreateStateChanged = (event) => {
      setIsCreatingTurno(Boolean(event?.detail?.isOpen));
    };
    const handleEditingStart = () => setIsEditingTurno(true);
    const handleEditingEnd = () => setIsEditingTurno(false);

    window.addEventListener(
      "turnos:create-state-changed",
      handleCreateStateChanged,
    );
    window.addEventListener("turnos:editing-start", handleEditingStart);
    window.addEventListener("turnos:editing-end", handleEditingEnd);

    return () => {
      window.removeEventListener(
        "turnos:create-state-changed",
        handleCreateStateChanged,
      );
      window.removeEventListener("turnos:editing-start", handleEditingStart);
      window.removeEventListener("turnos:editing-end", handleEditingEnd);
    };
  }, []);

  const loadTurnos = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(`${prefix}/backnd/turnos/data`, {
        headers: {
          Accept: "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok || payload?.success === false) {
        throw new Error(
          payload?.message || "No se pudo cargar el listado de turnos.",
        );
      }

      setTurnos(Array.isArray(payload?.data) ? payload.data : []);
    } catch (fetchError) {
      setError(fetchError?.message || "Error al cargar los turnos.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewTurno = (ptId) => {
    window.dispatchEvent(
      new CustomEvent("turnos:toggle-view", { detail: { ptId } }),
    );
  };

  const handleAdvanceTurno = (ptId) => {
    window.dispatchEvent(
      new CustomEvent("turnos:mark-complete", { detail: { ptId } }),
    );
  };

  const handleEditTurno = (ptId) => {
    window.dispatchEvent(
      new CustomEvent("turnos:toggle-edit", { detail: { ptId } }),
    );
  };

  const handleDeleteTurno = async (ptId) => {
    if (!ptId) return;
    if (!confirm("¿Eliminar este turno? Esta acción no se puede deshacer."))
      return;

    try {
      setIsLoading(true);
      setError(null);
      const token = document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute("content");
      const response = await fetch(`${prefix}/backnd/turnos/delete/${ptId}`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          "X-CSRF-TOKEN": token,
          "X-Requested-With": "XMLHttpRequest",
        },
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok || payload?.success === false) {
        throw new Error(payload?.message || "No se pudo eliminar el turno.");
      }

      await loadTurnos();
    } catch (deleteError) {
      setError(deleteError?.message || "Error al eliminar el turno.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isCreatingTurno || isEditingTurno) return null;

  return (
    <div className="mt-2 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
      <div className="grid grid-cols-5 gap-2 bg-slate-100 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-700 dark:bg-slate-800 dark:text-slate-200">
        <div>Entrega turno</div>
        <div>Recibe turno</div>
        <div>Entrega de turno</div>
        <div>Recibe turno</div>
        <div className="text-center">Opciones Avanzadas</div>
      </div>

      {isLoading && (
        <div className="bg-white px-4 py-6 text-sm text-slate-500 dark:bg-slate-900 dark:text-slate-400">
          Cargando turnos...
        </div>
      )}

      {!isLoading && error && (
        <div className="bg-red-50 px-4 py-6 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-300">
          {error}
        </div>
      )}

      {!isLoading && !error && turnos.length === 0 && (
        <div className="bg-white px-4 py-6 text-sm text-slate-500 dark:bg-slate-900 dark:text-slate-400">
          Sin registros de turnos por mostrar.
        </div>
      )}

      {!isLoading && !error && turnos.length > 0 && (
        <div className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-900">
          {turnos.map((turno) => (
            <div
              key={turno.pt_id}
              className="grid grid-cols-5 gap-2 px-4 py-3 text-sm text-slate-700 dark:text-slate-200"
            >
              <div>{turno.pt_entrega_date || "-"}</div>
              <div>{turno.pt_recibe_date || "-"}</div>
              <div>{turno.pt_entrega || "-"}</div>
              <div>{turno.pt_recibe || "-"}</div>
              <div className="flex items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleViewTurno(turno.pt_id)}
                  title="Ver turno"
                  className="size-8 flex items-center justify-center bg-purple-400 hover:bg-purple-300 rounded transition-colors shadow"
                >
                  <span className="material-symbols-outlined text-white text-[18px] leading-none">
                    visibility
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleEditTurno(turno.pt_id)}
                  title="Editar turno"
                  className="size-8 flex items-center justify-center bg-sky-400 hover:bg-sky-300 rounded transition-colors shadow"
                >
                  <span className="material-symbols-outlined text-white text-[18px] leading-none">
                    edit_note
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteTurno(turno.pt_id)}
                  title="Eliminar turno"
                  className="size-8 flex items-center justify-center bg-red-400 hover:bg-red-300 rounded transition-colors shadow"
                >
                  <span className="material-symbols-outlined text-white text-[18px] leading-none">
                    delete
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ListTurnos;
