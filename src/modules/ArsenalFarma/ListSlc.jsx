// componente ListSlc.jsx

import React from "react";
import TableDiv from "../../components/ui/TableDiv.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import { apiCall } from "../../api/api.js";
import Swal from "sweetalert2";
import { useArsenalFarma } from "./ArsenalFarmaApp.jsx";
import { getAppPrefix } from "../../utils/utilidades.js";
import ApprovalBadges from "./components/ApprovalBadges.jsx";

const ListSlc = () => {
  // Usar estado compartido del Context
  const { solicitudes, loading, pagination, fetchSolicitudes } =
    useArsenalFarma();

  const handlePageChange = (newPage) => {
    fetchSolicitudes(newPage);
  };

  const handleDelete = async (row) => {
    const result = await Swal.fire({
      title: "¿Cancelar solicitud?",
      html: `Se cancelará la solicitud y desaparecerá de la lista.<br><span class="text-sm text-red-500 font-semibold mt-2">Esta acción no se puede deshacer.</span>`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, cancelar",
      cancelButtonText: "Volver",
      confirmButtonColor: "#ef4444",
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      try {
        await apiCall(`/backnd/af/${row.id}/soft-delete`, "POST");
        Swal.fire({
          title: "¡Cancelada!",
          text: "La solicitud ha sido cancelada correctamente",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        });
        fetchSolicitudes(pagination.current_page);
      } catch (error) {
        Swal.fire("Error", error.message || "No se pudo cancelar", "error");
      }
    }
  };

  const columns = [
    {
      key: "id",
      label: "N°",
      className: "w-16 text-center",
      render: (value) => (
        <span className="font-bold text-slate-700 dark:text-slate-300">
          #{value}
        </span>
      ),
    },
    {
      key: "tipo",
      label: "Tipo",
      className: "w-24 text-center",
      render: (value) => {
        const isInc =
          value == 1 ||
          value === "Incorporación" ||
          (typeof value === "boolean" && value);
        const texto = isInc ? "INC" : "ELIM";
        const estilos = isInc
          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
          : "bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300 border border-rose-200 dark:border-rose-800";
        return (
          <span
            className={`px-2 py-0.5 rounded font-size-10 font-bold tracking-wide ${estilos}`}
          >
            {texto}
          </span>
        );
      },
    },
    {
      key: "medicamento",
      label: "Fármaco / Detalle",
      className: "min-w-[200px]",
      render: (value, row) => {
        const nombre =
          row.medicamento?.nombre_generico ?? row.medicamento_nombre ?? "—";
        return (
          <div>
            <div className="font-semibold text-slate-700 dark:text-slate-200 text-sm">
              {nombre.length > 50 ? nombre.substring(0, 50) + "…" : nombre}
            </div>
            {row.user && (
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                <span className="material-symbols-outlined font-size-14">
                  person
                </span>
                {row.user?.name} · {row.unidad?.uni_nombre}
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: "aprobaciones",
      label: "Aprobaciones",
      className: "w-28",
      render: (value) => (
        <ApprovalBadges aprobaciones={value ?? {}} titulo={false} />
      ),
    },
    {
      key: "created_at",
      label: "Fecha",
      className: "w-24 text-center",
      render: (value) => {
        if (!value) return "-";
        const date = new Date(value);
        return (
          <div className="flex flex-col items-center">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {date.toLocaleDateString("es-Cl")}
            </span>
            <span className="font-size-10 text-slate-400">
              {date.toLocaleTimeString("es-Cl", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        );
      },
    },
    {
      key: "estado",
      label: "Estado",
      className: "w-28 text-center",
      render: (value, row) => {
        const color = row.estado?.color_tw || "slate";
        return (
          <span
            className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-${color}-100 text-${color}-800 dark:bg-${color}-900/30 dark:text-${color}-300`}
          >
            {row.estado?.nombre || "Pendiente"}
          </span>
        );
      },
    },
    {
      key: "actions",
      label: "Acciones",
      className: "w-32 text-center",
      sticky: "right",
      render: (_, row) => {
        const prefix = getAppPrefix();
        const permisos = row.permisos ?? {};
        return (
          <div className="flex items-center justify-center gap-1">
            {/* Ver: para todos los involucrados (prescriptor, jefe, pre-comité, comité) */}
            {permisos.puede_ver && (
              <a
                href={`${prefix}/backnd/af/${row.id}/edit`}
                className="p-1 rounded bg-indigo-500 hover:bg-indigo-600 text-white flex transition-colors shadow-sm"
                title="Ver y revisar solicitud"
              >
                <span className="material-symbols-outlined">visibility</span>
              </a>
            )}

            {/* Editar: solo si el backend lo permite */}
            {permisos.puede_editar && (
              <a
                href={`${prefix}/backnd/af/${row.id}/edit`}
                className="p-1 rounded bg-sky-400 hover:bg-sky-500 text-white flex transition-colors shadow-sm"
                title="Editar"
              >
                <span className="material-symbols-outlined">edit_note</span>
              </a>
            )}

            {/* Cancelar: solo si el backend lo permite */}
            {permisos.puede_eliminar && (
              <button
                onClick={() => handleDelete(row)}
                className="p-1 rounded bg-red-400 hover:bg-red-500 text-white flex transition-colors shadow-sm"
                title="Cancelar solicitud"
              >
                <span className="material-symbols-outlined">delete</span>
              </button>
            )}
          </div>
        );
      },
    },
  ];

  if (!solicitudes && !loading) {
    return (
      <div className="p-8 text-center">
        <p className="text-slate-600 dark:text-slate-400">
          No hay datos para mostrar.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="bg-white dark:bg-slate-800 rounded-md shadow-sm overflow-hidden">
        <TableDiv
          columns={columns}
          data={solicitudes}
          keyField="id"
          loading={loading}
          emptyMessage="No se encontraron solicitudes."
        />
      </div>

      <Pagination pagination={pagination} onPageChange={handlePageChange} />
    </div>
  );
};

export default ListSlc;
