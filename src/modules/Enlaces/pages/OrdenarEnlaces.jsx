import React, { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { useNavigate } from "react-router-dom";
import { enlacesApi } from "../services/enlacesApi";
import PageTitle from "../../../components/ui/PageTitle";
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

const OrdenarEnlaces = () => {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(new Set()); // todas cerradas por defecto
  const navigate = useNavigate();

  const toggleExpanded = (cenId) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(cenId) ? next.delete(cenId) : next.add(cenId);
      return next;
    });
  };

  useEffect(() => {
    const fetch = async () => {
      try {
        const response = await enlacesApi.getOrden();
        setCategorias(response);
      } catch (err) {
        Swal.fire("Error", "No se pudieron cargar los datos", "error");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const onDragEnd = (result) => {
    const { source, destination, type } = result;
    if (!destination) return;
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    )
      return;

    if (type === "CATEGORY") {
      const items = Array.from(categorias);
      const [moved] = items.splice(source.index, 1);
      items.splice(destination.index, 0, moved);
      setCategorias(items);
    } else if (type === "LINK") {
      const cenId = parseInt(source.droppableId.replace("links-", ""));
      if (source.droppableId !== destination.droppableId) return; // no mover entre categorías
      const newCats = categorias.map((cat) => {
        if (cat.cen_id !== cenId) return cat;
        const links = Array.from(cat.enlaces);
        const [moved] = links.splice(source.index, 1);
        links.splice(destination.index, 0, moved);
        return { ...cat, enlaces: links };
      });
      setCategorias(newCats);
    }
  };

  const saveOrder = async () => {
    setSaving(true);
    try {
      const categoriasOrden = {};
      const enlacesOrden = {};
      categorias.forEach((cat, catIdx) => {
        categoriasOrden[cat.cen_id] = (catIdx + 1) * 10;
        cat.enlaces.forEach((enl, enlIdx) => {
          enlacesOrden[enl.enl_id] = (enlIdx + 1) * 10;
        });
      });
      await enlacesApi.actualizarOrden({
        categorias: categoriasOrden,
        enlaces: enlacesOrden,
      });
      Swal.fire({
        title: "¡Orden guardado!",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire("Error", "No se pudo guardar el orden", "error");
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
    <div className="grid grid-cols-1 gap-3">
      {/* Encabezado */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate("/")}
          className="bg-slate-300 hover:bg-slate-200 dark:bg-slate-500 dark:hover:bg-slate-300 rounded-full transition-colors flex p-2"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <div className="text-slate-600 dark:text-slate-300">
          <PageTitle>Ordenar Enlaces</PageTitle>
          <p className="text-sm">
            Arrastra las categorías para cambiar su orden. Ábrelas para
            reordenar los enlaces dentro.
          </p>
        </div>
      </div>

      {/* Tabla con DnD — misma apariencia que TableDiv */}
      <div className="bg-white dark:bg-slate-800 rounded-md shadow-sm overflow-hidden">
        {/* Header — igual al de TableDiv */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-700 border-b border-slate-200 dark:border-slate-600 text-xs font-semibold text-slate-500 dark:text-slate-300 uppercase tracking-wider">
          <div className="w-10 px-2 py-3 shrink-0"></div>
          <div className="w-8 px-2 py-3 shrink-0">#</div>
          <div className="flex-1 px-3 py-3">Categoría / Enlace</div>
          <div className="w-24 px-3 py-3 text-center shrink-0">Elementos</div>
          <div className="w-12 px-2 py-3 shrink-0 sticky right-0 bg-slate-100 dark:bg-slate-700 text-center">
            Ver
          </div>
        </div>

        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="categorias" type="CATEGORY">
            {(provided) => (
              <div {...provided.droppableProps} ref={provided.innerRef}>
                {categorias.map((cat, catIndex) => {
                  const isOpen = expanded.has(cat.cen_id);
                  return (
                    <Draggable
                      key={cat.cen_id.toString()}
                      draggableId={`cat-${cat.cen_id}`}
                      index={catIndex}
                    >
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className={`border-b border-slate-200 dark:border-slate-700 ${snapshot.isDragging ? "shadow-lg" : ""}`}
                        >
                          {/* Fila de categoría */}
                          <div
                            className={`flex items-center ${snapshot.isDragging ? "bg-amber-50 dark:bg-amber-900/30" : "bg-slate-50 dark:bg-slate-700/40 hover:bg-amber-50/60 dark:hover:bg-amber-900/10"} transition-colors`}
                          >
                            {/* Handle */}
                            <div
                              {...provided.dragHandleProps}
                              className="w-10 px-2 py-3 flex justify-center shrink-0 cursor-grab active:cursor-grabbing text-slate-400 hover:text-amber-500"
                              title="Arrastra para reordenar"
                            >
                              <span className="material-symbols-outlined text-[18px]">
                                drag_indicator
                              </span>
                            </div>
                            {/* Índice */}
                            <div className="w-8 px-2 py-3 text-xs font-bold text-slate-400 shrink-0">
                              {(catIndex + 1) * 10}
                            </div>
                            {/* Nombre */}
                            <div className="flex-1 px-3 py-3 flex items-center gap-2 min-w-0">
                              <span className="material-symbols-outlined text-amber-500 text-[18px]">
                                folder
                              </span>
                              <span className="font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wide text-sm truncate">
                                {cat.cen_nombre}
                              </span>
                            </div>
                            {/* Cantidad */}
                            <div className="w-24 px-3 py-3 text-center text-xs text-slate-500 dark:text-slate-400 shrink-0">
                              {cat.enlaces.length} enlace
                              {cat.enlaces.length !== 1 ? "s" : ""}
                            </div>
                            {/* Botón expand — sticky right */}
                            <div className="w-12 px-2 py-3 shrink-0 sticky right-0 bg-slate-50 dark:bg-slate-700/40 flex justify-center">
                              <button
                                onClick={() => toggleExpanded(cat.cen_id)}
                                className="text-slate-400 hover:text-amber-500 transition-colors"
                                title={isOpen ? "Colapsar" : "Expandir"}
                              >
                                <span
                                  className="material-symbols-outlined transition-transform duration-200"
                                  style={{
                                    transform: isOpen
                                      ? "rotate(180deg)"
                                      : "rotate(0deg)",
                                  }}
                                >
                                  expand_more
                                </span>
                              </button>
                            </div>
                          </div>

                          {/* Filas de enlaces — visibles solo cuando está abierta */}
                          {isOpen && (
                            <Droppable
                              droppableId={`links-${cat.cen_id}`}
                              type="LINK"
                            >
                              {(provided, snapshot) => (
                                <div
                                  {...provided.droppableProps}
                                  ref={provided.innerRef}
                                  className={`min-h-[48px] transition-colors ${snapshot.isDraggingOver ? "bg-sky-50 dark:bg-sky-900/10" : "bg-white dark:bg-slate-800"}`}
                                >
                                  {cat.enlaces.length === 0 ? (
                                    <div className="py-4 text-center text-xs text-slate-400 italic pl-10">
                                      Sin enlaces en esta categoría
                                    </div>
                                  ) : (
                                    cat.enlaces.map((enl, enlIndex) => (
                                      <Draggable
                                        key={enl.enl_id.toString()}
                                        draggableId={`enl-${enl.enl_id}`}
                                        index={enlIndex}
                                      >
                                        {(provided, snapshot) => (
                                          <div
                                            ref={provided.innerRef}
                                            {...provided.draggableProps}
                                            {...provided.dragHandleProps}
                                            className={`flex items-center border-b border-slate-100 dark:border-slate-700/50 cursor-grab active:cursor-grabbing select-none transition-colors ${
                                              snapshot.isDragging
                                                ? "bg-sky-100 dark:bg-sky-900/40 shadow-md"
                                                : "hover:bg-slate-50 dark:hover:bg-slate-700/30"
                                            }`}
                                          >
                                            {/* Handle (indentado) */}
                                            <div className="w-10 px-2 py-2 flex justify-center shrink-0 text-slate-300 hover:text-sky-400">
                                              <span className="material-symbols-outlined text-[18px]">
                                                drag_indicator
                                              </span>
                                            </div>
                                            {/* Índice */}
                                            <div className="w-8 px-2 py-2 text-xs font-bold text-slate-300 shrink-0">
                                              {(enlIndex + 1) * 10}
                                            </div>
                                            {/* Icono + nombre */}
                                            <div className="flex-1 px-3 py-2 flex items-center gap-2 min-w-0">
                                              <div className="w-6 h-6 shrink-0">
                                                {enl.enl_icon ? (
                                                  <img
                                                    src={`${window.APMUS.urlbase}/images/img_enlace/${parseIconFilename(enl.enl_icon)}`}
                                                    alt={enl.enl_nombre}
                                                    className="w-6 h-6 object-contain rounded"
                                                  />
                                                ) : (
                                                  <div className="w-6 h-6 rounded bg-slate-200 dark:bg-slate-600 flex items-center justify-center">
                                                    <span
                                                      className="material-symbols-outlined text-slate-400"
                                                      style={{
                                                        fontSize: "12px",
                                                      }}
                                                    >
                                                      link
                                                    </span>
                                                  </div>
                                                )}
                                              </div>
                                              <span className="text-sm text-slate-700 dark:text-slate-200 truncate">
                                                {enl.enl_nombre}
                                              </span>
                                              <span className="text-xs text-slate-400 truncate hidden md:block">
                                                {enl.enl_url}
                                              </span>
                                            </div>
                                            {/* Espaciador para la columna sticky */}
                                            <div className="w-24 shrink-0"></div>
                                            <div className="w-12 shrink-0 sticky right-0 bg-white dark:bg-slate-800"></div>
                                          </div>
                                        )}
                                      </Draggable>
                                    ))
                                  )}
                                  {provided.placeholder}
                                </div>
                              )}
                            </Droppable>
                          )}
                        </div>
                      )}
                    </Draggable>
                  );
                })}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>

      {/* Botón guardar */}
      <div className="flex justify-end pt-2">
        <button
          onClick={saveOrder}
          disabled={saving || categorias.length === 0}
          className={`px-8 py-2 bg-emerald-600 text-white rounded-lg font-medium shadow-sm hover:bg-emerald-700 transition-all flex items-center gap-2 ${saving ? "opacity-70 cursor-not-allowed" : ""}`}
        >
          {saving && (
            <span className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
          )}
          <span className="material-symbols-outlined">save</span>
          Guardar Orden
        </button>
      </div>
    </div>
  );
};

export default OrdenarEnlaces;
