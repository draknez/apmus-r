import React, { useState, useEffect, useRef } from "react";
import EditInLine from "./partials/EditInLine.jsx";
import Observaciones from "./partials/ObsContenedor.jsx";
import PaginationCma from "./partials/PaginationCma.jsx";
import NotifyContent from "./partials/NotifyContent.jsx";
// import { getAppPrefix } from '../../../../modules/shared/utilidades.js';
import { getAppPrefix } from "../../utils/utilidades.js";
const prefix = getAppPrefix();

const STORAGE_KEY_ASIGNADOS = "cma.filter.asignados";
const STORAGE_KEY_PER_PAGE = "cma.per_page";

function ListCma({
  rows,
  procedures = [],
  coders = [],
  canDelete = "false",
  canAssignCoder = "false",
  isCoder = "false",
}) {
  // Convertir canDelete de string a boolean
  // Blade convierte true a "1" y false a "" (vacío)
  const isDeleteAllowed =
    canDelete === true || canDelete === "1" || canDelete === "true";
  const isAssignCoderAllowed =
    canAssignCoder === true ||
    canAssignCoder === "1" ||
    canAssignCoder === "true";
  const isCoderRole = isCoder === true || isCoder === "1" || isCoder === "true";

  // Verificar si debe iniciar con filtro de asignados
  const shouldStartWithFilter = () => {
    if (!isCoderRole) return false;
    const saved = window.localStorage.getItem(STORAGE_KEY_ASIGNADOS);
    return saved === null || saved === "1" || saved === "true";
  };

  const startWithFilter = shouldStartWithFilter();

  // Inicializar estado con los datos recibidos del servidor (vacío si debe filtrar)
  const [data, setData] = useState(startWithFilter ? [] : rows?.data || []);
  const [loading, setLoading] = useState(startWithFilter);
  const [pagination, setPagination] = useState({
    current_page: rows?.current_page || 1,
    last_page: rows?.last_page || 1,
    per_page: rows?.per_page || 10,
    total: rows?.total || 0,
  });
  // Estado para controlar qué fila está en modo edición
  const [editingId, setEditingId] = useState(null);
  const editingIdRef = useRef(null);
  const [loadingEdit, setLoadingEdit] = useState(null);
  const [deletingIds, setDeletingIds] = useState([]);
  const [editLocks, setEditLocks] = useState({});
  // Estado para controlar qué fila tiene observaciones expandidas
  const [expandedObsId, setExpandedObsId] = useState(null);
  const expandedObsIdRef = useRef(null);
  const [obsAnimating, setObsAnimating] = useState({});
  // Usuario actual (para canal privado de notificaciones)
  const [currentUserId, setCurrentUserId] = useState(null);
  // Mensaje temporal (toast) para feedback rápido sin alert()
  const [toastMessage, setToastMessage] = useState("");
  const toastTimerRef = useRef(null);
  // Estado para los selects de tipo por fila
  const [rowTypes, setRowTypes] = useState({});
  // Selección múltiple (tipo YouTube) por fila (NO afecta "listo")
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [bulkWorking, setBulkWorking] = useState(false);
  // Conteo de observaciones NO LEÍDAS por fila (desde cma_notify)
  const [unreadObsCounts, setUnreadObsCounts] = useState({});
  // Estado para animar badges cuando llegan nuevas obs
  const [animatingBadges, setAnimatingBadges] = useState({});
  const animationTimersRef = useRef({});
  // Filtros de listado
  const [currentSearch, setCurrentSearch] = useState("");
  const [currentCoderId, setCurrentCoderId] = useState("");
  const [currentDateFrom, setCurrentDateFrom] = useState("");
  const [currentDateTo, setCurrentDateTo] = useState("");
  const [assignedOnly, setAssignedOnly] = useState(startWithFilter);
  const [currentOnlyCma, setCurrentOnlyCma] = useState(false);
  const [filterDisabled, setFilterDisabled] = useState(false);
  const [filterDone, setFilterDone] = useState(false);
  const [currentPerPage, setCurrentPerPage] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_PER_PAGE);
      if (saved === "all") return "all";
      const fromRows = rows?.per_page;
      const raw = saved ?? (fromRows !== undefined ? String(fromRows) : "10");
      const n = parseInt(raw);
      if (!Number.isNaN(n) && n > 0) return n;
      return 10;
    } catch (e) {
      return rows?.per_page || 10;
    }
  });

  // Mantener refs de filtros/paginación para usar en handlers de WebSocket (evitar closures viejos)
  const listQueryRef = useRef({
    srch: "",
    page: 1,
    assignedOnly: startWithFilter,
    coderId: "",
    dateFrom: "",
    dateTo: "",
    onlyCma: false,
    perPage: 10,
  });
  const refreshTimerRef = useRef(null);

  useEffect(() => {
    listQueryRef.current = {
      srch: currentSearch || "",
      page: pagination?.current_page || 1,
      assignedOnly: !!assignedOnly,
      coderId: currentCoderId || "",
      dateFrom: currentDateFrom || "",
      dateTo: currentDateTo || "",
      onlyCma: !!currentOnlyCma,
      perPage: currentPerPage,
      filterDisabled: !!filterDisabled,
      filterDone: !!filterDone,
    };
  }, [
    currentSearch,
    assignedOnly,
    currentCoderId,
    currentDateFrom,
    currentDateTo,
    currentOnlyCma,
    pagination,
    currentPerPage,
    filterDisabled,
    filterDone,
  ]);

  const scheduleRefresh = () => {
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
    }
    refreshTimerRef.current = setTimeout(() => {
      const q = listQueryRef.current;
      fetchData(
        q.srch,
        q.page,
        q.assignedOnly,
        q.coderId,
        q.dateFrom,
        q.dateTo,
        q.perPage,
        q.onlyCma,
      );
    }, 250);
  };

  useEffect(() => {
    expandedObsIdRef.current = expandedObsId;
  }, [expandedObsId]);

  useEffect(() => {
    editingIdRef.current = editingId;
  }, [editingId]);

  const showToast = (message) => {
    if (!message) return;
    setToastMessage(String(message));
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage("");
    }, 2000);
  };

  const toggleSelected = (cmaId) => {
    const id = parseInt(cmaId);
    if (Number.isNaN(id)) return;

    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const setSelectedForCurrentPage = (checked) => {
    const ids = Array.isArray(data)
      ? data.map((r) => parseInt(r.cma_id)).filter((v) => !Number.isNaN(v))
      : [];
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) {
        ids.forEach((id) => next.add(id));
      } else {
        ids.forEach((id) => next.delete(id));
      }
      return next;
    });
  };

  // Notificar a la toolbar cuando cambia la selección (para mostrar acciones masivas)
  useEffect(() => {
    const ids = Array.from(selectedIds || [])
      .map((v) => parseInt(v))
      .filter((v) => !Number.isNaN(v));
    window.dispatchEvent(
      new CustomEvent("cma:selection-changed", {
        detail: {
          ids,
          count: ids.length,
        },
      }),
    );
  }, [selectedIds]);

  const setBulkBusy = (busy) => {
    const next = !!busy;
    setBulkWorking(next);
    window.dispatchEvent(new CustomEvent("cma:bulk-working", { detail: next }));
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }

      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current);
      }
      // Limpiar timers de animación de badges
      Object.values(animationTimersRef.current).forEach((timer) =>
        clearTimeout(timer),
      );
    };
  }, []);

  // Obtener ID del usuario actual desde meta tag
  useEffect(() => {
    const userIdMeta = document.querySelector('meta[name="user-id"]');
    if (userIdMeta) {
      const value = parseInt(userIdMeta.getAttribute("content"));
      if (!Number.isNaN(value)) {
        setCurrentUserId(value);
      }
    }
  }, []);

  // WebSocket (privado): notificación de nuevas observaciones para badge por fila
  useEffect(() => {
    if (!currentUserId) return;
    if (!window.Echo) {
      console.warn("Laravel Echo no está disponible (notificaciones obs)");
      return;
    }

    const channel = window.Echo.private(`cma.obs.${currentUserId}`);

    const handler = (event) => {
      const payload = event?.data ?? event;
      if (!payload || !payload.cma_id) return;

      const cmaId = parseInt(payload.cma_id);
      if (Number.isNaN(cmaId)) return;

      // Si la fila está abierta, mantener 0 (el usuario ya está viendo)
      if (parseInt(expandedObsIdRef.current) === cmaId) {
        setUnreadObsCounts((prev) => ({ ...prev, [cmaId]: 0 }));
        return;
      }

      // En vez de sumar "a ojo", refrescar el conteo real desde BD (evita duplicados y demoras)
      refreshUnreadCountForCma(cmaId);
    };

    channel.listen(".cma.obs.notify", handler);

    return () => {
      try {
        channel.stopListening(".cma.obs.notify", handler);
        channel.stopListening("cma.obs.notify", handler);
      } catch (e) {
        // noop
      }
    };
  }, [currentUserId]);

  // Refrescar contador en cuanto llega una observación por el canal público
  // (fallback robusto: si el canal privado tarda en autorizar, igual el badge se actualiza)
  const refreshUnreadCountForCma = async (cmaId) => {
    try {
      const response = await fetch(
        `${prefix}/backnd/cma/observations/batch-unread-count`,
        {
          method: "POST",
          headers: {
            "X-Requested-With": "XMLHttpRequest",
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-CSRF-TOKEN": document
              .querySelector('meta[name="csrf-token"]')
              .getAttribute("content"),
          },
          body: JSON.stringify({ cma_ids: [cmaId] }),
        },
      );

      if (!response.ok) return;
      const result = await response.json();
      if (!result?.success) return;

      const count = result?.counts?.[cmaId]
        ? parseInt(result.counts[cmaId])
        : 0;
      setUnreadObsCounts((prev) => {
        const prevCount = prev[cmaId] ? parseInt(prev[cmaId]) : 0;
        const newCount = Number.isNaN(count) ? 0 : count;

        // Si el contador aumentó, activar animación
        if (newCount > prevCount && newCount > 0) {
          triggerBadgeAnimation(cmaId);
        }

        return { ...prev, [cmaId]: newCount };
      });
    } catch (e) {
      // noop
    }
  };

  // Activar animación bounce del badge (se repite hasta abrir observaciones)
  const triggerBadgeAnimation = (cmaId) => {
    // Activar animación (se mantendrá hasta que se abra el contenedor)
    setAnimatingBadges((prev) => ({ ...prev, [cmaId]: true }));
  };

  // Detener animación del badge
  const stopBadgeAnimation = (cmaId) => {
    setAnimatingBadges((prev) => {
      const next = { ...prev };
      delete next[cmaId];
      return next;
    });
  };

  // Función para hacer la búsqueda AJAX
  const fetchData = async (
    searchTerm = currentSearch,
    page = 1,
    assigned = assignedOnly,
    coderId = currentCoderId,
    dateFrom = currentDateFrom,
    dateTo = currentDateTo,
    perPage = currentPerPage,
    onlyCma = currentOnlyCma,
    fDisabled = filterDisabled,
    fDone = filterDone,
  ) => {
    setLoading(true);
    try {
      const url = new URL(window.location.origin + `${prefix}/backnd/cma`);
      if (searchTerm) {
        url.searchParams.append("srch", searchTerm);
      }
      url.searchParams.append("page", page);

      if (perPage === "all") {
        url.searchParams.append("per_page", "all");
      } else if (perPage) {
        url.searchParams.append("per_page", String(perPage));
      }
      if (assigned) {
        url.searchParams.append("assigned_only", "1");
      }
      if (coderId) {
        url.searchParams.append("coder_id", coderId);
      }
      if (dateFrom) {
        url.searchParams.append("fch_ini", dateFrom);
      }
      if (dateTo) {
        url.searchParams.append("fch_fin", dateTo);
      }
      if (onlyCma) {
        url.searchParams.append("only_cma", "1");
      }
      if (fDisabled) {
        url.searchParams.append("filter_disabled", "1");
      }
      if (fDone) {
        url.searchParams.append("filter_done", "1");
      }

      const response = await fetch(url, {
        headers: {
          "X-Requested-With": "XMLHttpRequest",
          Accept: "application/json",
        },
      });

      if (response.ok) {
        const result = await response.json();
        setData(result.data || []);
        setPagination(result.pagination || {});
      }
      setLoading(false);
    } catch (error) {
      console.error("Error fetching CMA data:", error);
      setLoading(false);
    }
  };

  // Escuchar evento de registro creado
  useEffect(() => {
    const handleRecordCreated = () => {
      fetchData();
    };
    window.addEventListener("cma:record-created", handleRecordCreated);
    return () =>
      window.removeEventListener("cma:record-created", handleRecordCreated);
  }, []);

  // Escuchar eventos WebSocket de cambios en tiempo real
  useEffect(() => {
    // Verificar que Echo esté disponible
    if (!window.Echo) {
      console.warn("Laravel Echo no está disponible");
      return;
    }

    console.log('🔌 Conectando al canal WebSocket "cma"...');

    // Suscribirse al canal 'cma' para escuchar eventos en tiempo real
    const channel = window.Echo.channel("cma");

    const pushHistory = (payload) => {
      try {
        window.dispatchEvent(
          new CustomEvent("cma:history-push", { detail: payload }),
        );
      } catch (e) {
        // noop
      }
    };

    channel.listen(".cma.update", (event) => {
      console.log("📡 Evento WebSocket recibido:", event);
      console.log("📋 Datos del evento:", {
        type: event.type,
        action: event.action,
        data: event.data,
      });
      console.log(
        "📊 Estado actual de data:",
        data.map((item) => ({ id: item.cma_id, done: item.cma_done })),
      );

      // Enviar al historial (drawer). Ahora que persistimos en BD, pedimos refresh para obtener IDs reales.
      try {
        if (
          [
            "create",
            "update",
            "delete",
            "assign-coder",
            "toggle-done",
            "toggle-disable",
          ].includes(event?.action)
        ) {
          pushHistory({ refresh: true });
        }
      } catch (e) {
        // noop
      }

      // Actualizar el estado local cuando se recibe un evento toggle-done
      if (event.action === "toggle-done" && event.data) {
        const cmaId = parseInt(event.data.cma_id);
        const newDoneStatus = parseInt(event.data.cma_done);

        console.log(
          `🔄 Actualizando registro CMA #${cmaId} con done=${newDoneStatus}`,
        );

        setData((prevData) => {
          console.log(
            "🔍 Datos previos:",
            prevData.map((item) => ({ id: item.cma_id, done: item.cma_done })),
          );

          // Crear un nuevo array para forzar re-render
          const updated = prevData.map((item) => {
            if (parseInt(item.cma_id) === cmaId) {
              console.log(
                `✅ Registro encontrado y actualizado: CMA #${cmaId}`,
                {
                  antes: item.cma_done,
                  despues: newDoneStatus,
                },
              );
              // Crear un nuevo objeto con spread operator para asegurar inmutabilidad
              return {
                ...item,
                cma_done: newDoneStatus,
                // Agregar timestamp para forzar cambio
                _updated_at: Date.now(),
              };
            }
            return item;
          });

          console.log(
            "🔍 Datos actualizados:",
            updated.map((item) => ({ id: item.cma_id, done: item.cma_done })),
          );

          // Verificar si hubo cambios
          const hasChanges = updated.some(
            (item, index) => item !== prevData[index],
          );
          console.log("🔄 ¿Hay cambios?:", hasChanges);

          return [...updated]; // Retornar nuevo array para forzar re-render
        });

        // Mostrar notificación visual
        console.log(
          `✅ Registro CMA #${cmaId} actualizado por ${event.data.updated_by_name || "Usuario"}`,
        );
      }

      // Actualizar el estado local cuando se recibe un evento toggle-disable
      if (event.action === "toggle-disable" && event.data) {
        const cmaId = parseInt(event.data.cma_id);
        const newDisableStatus = parseInt(event.data.cma_disable);

        setData((prevData) => {
          const updated = prevData.map((item) => {
            if (parseInt(item.cma_id) === cmaId) {
              return {
                ...item,
                cma_disable: newDisableStatus,
                _updated_at: Date.now(),
              };
            }
            return item;
          });

          return [...updated];
        });
      }

      // Actualización de un registro (edición inline / update)
      if (event.action === "update" && event.data) {
        const cmaId = parseInt(event.data.cma_id);
        const patch = event.data.data || {};

        setData((prevData) => {
          const exists = prevData.some(
            (item) => parseInt(item.cma_id) === cmaId,
          );
          if (!exists) {
            // Si el registro no está en la página actual, no hacemos nada.
            return prevData;
          }

          const updated = prevData.map((item) => {
            if (parseInt(item.cma_id) === cmaId) {
              return {
                ...item,
                ...patch,
                _updated_at: Date.now(),
              };
            }
            return item;
          });

          return [...updated];
        });
      }

      // Eliminar registro cuando se recibe un evento delete
      if (event.action === "delete" && event.data) {
        const cmaId = parseInt(event.data.cma_id);
        console.log(`🗑️ Eliminando registro CMA #${cmaId}`);

        setData((prevData) => {
          const filtered = prevData.filter(
            (item) => parseInt(item.cma_id) !== cmaId,
          );
          console.log(`✅ Registro CMA #${cmaId} eliminado del listado`);
          return filtered;
        });

        // Mostrar notificación visual
        console.log(
          `✅ Registro CMA #${cmaId} eliminado por ${event.data.deleted_by_name || "Usuario"}`,
        );
      }

      // Registro creado (por otro usuario): refrescar listado con los filtros actuales
      if (event.action === "create") {
        scheduleRefresh();
      }

      // Asignación de coder - agregar o actualizar registro en el listado
      if (event.action === "assign-coder" && event.data) {
        const cmaId = parseInt(event.data.cma_id);
        const coderId = event.data.cma_coder_id;

        console.log(`👤 Asignación de coder recibida para CMA #${cmaId}`);

        setData((prevData) => {
          // Verificar si el registro ya existe en el listado
          const existingIndex = prevData.findIndex(
            (item) => parseInt(item.cma_id) === cmaId,
          );

          if (existingIndex !== -1) {
            // Si existe, actualizar el coder asignado
            const updated = [...prevData];
            updated[existingIndex] = {
              ...updated[existingIndex],
              cma_coder_id: coderId,
              cma_coder_name: event.data.cma_data?.cma_coder_name || null,
              _updated_at: Date.now(),
            };
            console.log(
              `✅ Registro CMA #${cmaId} actualizado con nuevo coder`,
            );
            return updated;
          } else {
            // Si no existe, agregarlo al inicio del listado (solo si tiene datos completos)
            if (event.data.cma_data) {
              console.log(
                `✅ Nuevo registro CMA #${cmaId} agregado al listado`,
              );
              return [event.data.cma_data, ...prevData];
            }
            return prevData;
          }
        });

        // Mostrar notificación visual
        console.log(
          `✅ Coder asignado al registro CMA #${cmaId} por ${event.data.assigned_by_name || "Usuario"}`,
        );
      }

      // Observación creada: refrescar inmediatamente el badge "no leídas" (fallback sin depender del canal privado)
      if (event.action === "obs-created" && event.data) {
        const cmaId = parseInt(event.data.cma_id);
        if (!Number.isNaN(cmaId)) {
          if (parseInt(expandedObsIdRef.current) === cmaId) {
            setUnreadObsCounts((prev) => ({ ...prev, [cmaId]: 0 }));
          } else {
            refreshUnreadCountForCma(cmaId);
          }
        }
      }

      // Lock de edición: bloquear/desbloquear edición concurrente
      if (event.action === "edit-lock" && event.data) {
        const cmaId = parseInt(event.data.cma_id);
        if (Number.isNaN(cmaId)) return;

        const locked = !!event.data.locked;
        if (locked) {
          setEditLocks((prev) => ({
            ...prev,
            [cmaId]: {
              cma_id: cmaId,
              user_id: event.data.user_id,
              user_name: event.data.user_name,
              expires_at: event.data.expires_at,
            },
          }));
        } else {
          setEditLocks((prev) => {
            const next = { ...prev };
            delete next[cmaId];
            return next;
          });

          // Si estábamos editando esa fila, salir de edición
          if (parseInt(editingIdRef.current) === cmaId) {
            setEditingId(null);
          }
        }
      }
    });

    // Cleanup: desuscribirse al desmontar el componente
    return () => {
      console.log('🔌 Desconectando del canal WebSocket "cma"');
      window.Echo.leave("cma");
    };
  }, []);

  const deleteCmaRecord = async (cmaId) => {
    const id = parseInt(cmaId);
    if (Number.isNaN(id)) return false;

    setDeletingIds((prev) => (prev.includes(id) ? prev : [...prev, id]));

    try {
      const response = await fetch(`${prefix}/backnd/cma/${id}`, {
        method: "DELETE",
        headers: {
          "X-Requested-With": "XMLHttpRequest",
          Accept: "application/json",
          "X-CSRF-TOKEN": document
            .querySelector('meta[name="csrf-token"]')
            .getAttribute("content"),
        },
      });

      if (!response.ok) {
        setDeletingIds((prev) => prev.filter((x) => x !== id));
        return false;
      }

      // Dejar un pequeño delay para que se vea la animación
      setTimeout(() => {
        setData((prevData) =>
          prevData.filter((item) => parseInt(item.cma_id) !== id),
        );
        setDeletingIds((prev) => prev.filter((x) => x !== id));
        window.dispatchEvent(
          new CustomEvent("cma:record-deleted", { detail: { cmaId: id } }),
        );
      }, 350);

      return true;
    } catch (error) {
      setDeletingIds((prev) => prev.filter((x) => x !== id));
      console.error("Error deleting CMA record:", error);
      return false;
    }
  };

  // Función para eliminar un registro usando cma_id
  const handleDelete = async (cmaId) => {
    if (!confirm("¿Está seguro de eliminar este registro?")) {
      return;
    }

    const ok = await deleteCmaRecord(cmaId);
    if (!ok) {
      showToast("Error al eliminar el registro");
    }
  };

  // Acciones masivas desde la toolbar
  useEffect(() => {
    const handleBulkDelete = async (event) => {
      const ids = Array.isArray(event?.detail?.ids) ? event.detail.ids : [];
      const uniqueIds = [
        ...new Set(ids.map((v) => parseInt(v)).filter((v) => !Number.isNaN(v))),
      ];
      if (uniqueIds.length === 0) return;
      if (bulkWorking) return;

      if (
        !confirm(`¿Eliminar ${uniqueIds.length} registro(s) seleccionado(s)?`)
      ) {
        return;
      }

      setBulkBusy(true);
      try {
        // Animación de salida inmediata
        setDeletingIds((prev) => {
          const next = new Set(prev);
          uniqueIds.forEach((id) => next.add(id));
          return Array.from(next);
        });

        const response = await fetch(`${prefix}/backnd/cma/bulk-delete`, {
          method: "POST",
          headers: {
            "X-Requested-With": "XMLHttpRequest",
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-CSRF-TOKEN": document
              .querySelector('meta[name="csrf-token"]')
              .getAttribute("content"),
          },
          body: JSON.stringify({ ids: uniqueIds }),
        });

        const result = await response.json().catch(() => null);

        if (!response.ok || !result?.success) {
          setDeletingIds((prev) =>
            prev.filter((id) => !uniqueIds.includes(parseInt(id))),
          );
          showToast(result?.message || "Error al eliminar registros");
          return;
        }

        const deletedIds = Array.isArray(result?.deleted_ids)
          ? result.deleted_ids
              .map((v) => parseInt(v))
              .filter((v) => !Number.isNaN(v))
          : [];

        setTimeout(() => {
          setData((prevData) =>
            prevData.filter(
              (item) => !deletedIds.includes(parseInt(item.cma_id)),
            ),
          );
          setDeletingIds((prev) =>
            prev.filter((id) => !deletedIds.includes(parseInt(id))),
          );
        }, 350);

        setSelectedIds((prev) => {
          const next = new Set(prev);
          deletedIds.forEach((id) => next.delete(id));
          return next;
        });

        showToast(`Eliminados: ${deletedIds.length}/${uniqueIds.length}`);
        fetchData(
          currentSearch || "",
          pagination?.current_page || 1,
          assignedOnly,
          currentCoderId,
          currentDateFrom,
          currentDateTo,
        );
      } finally {
        setBulkBusy(false);
      }
    };

    const handleBulkAssignCoder = async (event) => {
      const ids = Array.isArray(event?.detail?.ids) ? event.detail.ids : [];
      const coderId = event?.detail?.coder_id ?? null;
      const uniqueIds = [
        ...new Set(ids.map((v) => parseInt(v)).filter((v) => !Number.isNaN(v))),
      ];
      const normalizedCoderIdRaw =
        coderId === null || coderId === "" ? null : parseInt(coderId);
      const normalizedCoderId =
        normalizedCoderIdRaw === 0 ? null : normalizedCoderIdRaw;

      if (uniqueIds.length === 0) return;
      if (Number.isNaN(normalizedCoderId)) return;
      if (bulkWorking) return;

      setBulkBusy(true);
      try {
        const response = await fetch(`${prefix}/backnd/cma/bulk-assign-coder`, {
          method: "POST",
          headers: {
            "X-Requested-With": "XMLHttpRequest",
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-CSRF-TOKEN": document
              .querySelector('meta[name="csrf-token"]')
              .getAttribute("content"),
          },
          body: JSON.stringify({ ids: uniqueIds, coder_id: normalizedCoderId }),
        });

        const result = await response.json().catch(() => null);

        if (!response.ok || !result?.success) {
          showToast(result?.message || "Error al asignar codificador");
          return;
        }

        const updatedIds = Array.isArray(result?.updated_ids)
          ? result.updated_ids
              .map((v) => parseInt(v))
              .filter((v) => !Number.isNaN(v))
          : [];

        const coderName =
          normalizedCoderId && Array.isArray(coders)
            ? (coders.find((c) => parseInt(c?.id) === normalizedCoderId)
                ?.full_name ?? null)
            : null;

        // Optimista: reflejar altiro en UI
        setData((prev) =>
          prev.map((item) => {
            const id = parseInt(item?.cma_id);
            if (!updatedIds.includes(id)) return item;
            return {
              ...item,
              cma_coder_id: normalizedCoderId,
              cma_coder_name: coderName,
              _updated_at: Date.now(),
            };
          }),
        );

        showToast(`Asignados: ${updatedIds.length}/${uniqueIds.length}`);
        fetchData(
          currentSearch || "",
          pagination?.current_page || 1,
          assignedOnly,
          currentCoderId,
          currentDateFrom,
          currentDateTo,
        );
      } finally {
        setBulkBusy(false);
      }
    };

    const handleBulkToggleDone = async (event) => {
      const ids = Array.isArray(event?.detail?.ids) ? event.detail.ids : [];
      const done = !!event?.detail?.done;
      const uniqueIds = [
        ...new Set(ids.map((v) => parseInt(v)).filter((v) => !Number.isNaN(v))),
      ];

      if (uniqueIds.length === 0) return;
      if (bulkWorking) return;

      setBulkBusy(true);
      try {
        const csrf = document
          .querySelector('meta[name="csrf-token"]')
          .getAttribute("content");
        const response = await fetch(`${prefix}/backnd/cma/bulk-toggle-done`, {
          method: "POST",
          headers: {
            "X-Requested-With": "XMLHttpRequest",
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-CSRF-TOKEN": csrf,
          },
          body: JSON.stringify({ ids: uniqueIds, done }),
        });

        const result = await response.json().catch(() => null);
        const updatedIds = Array.isArray(result?.updated_ids)
          ? result.updated_ids
              .map((v) => parseInt(v))
              .filter((v) => !Number.isNaN(v))
          : [];

        if (!response.ok || !result?.success || updatedIds.length === 0) {
          showToast(
            result?.message || 'No se pudo actualizar el estado "Listo"',
          );
          return;
        }

        // Reflejar altiro en UI (solo los que están en la vista actual)
        setData((prev) =>
          prev.map((item) => {
            const id = parseInt(item?.cma_id);
            if (!updatedIds.includes(id)) return item;
            return {
              ...item,
              cma_done: done ? 1 : 0,
              _updated_at: Date.now(),
            };
          }),
        );

        showToast(
          `Estado "Listo" actualizado: ${updatedIds.length}/${uniqueIds.length}`,
        );
        fetchData(
          currentSearch || "",
          pagination?.current_page || 1,
          assignedOnly,
          currentCoderId,
          currentDateFrom,
          currentDateTo,
        );
      } finally {
        setBulkBusy(false);
      }
    };

    window.addEventListener("cma:bulk-delete", handleBulkDelete);
    window.addEventListener("cma:bulk-assign-coder", handleBulkAssignCoder);
    window.addEventListener("cma:bulk-toggle-done", handleBulkToggleDone);
    return () => {
      window.removeEventListener("cma:bulk-delete", handleBulkDelete);
      window.removeEventListener(
        "cma:bulk-assign-coder",
        handleBulkAssignCoder,
      );
      window.removeEventListener("cma:bulk-toggle-done", handleBulkToggleDone);
    };
  }, [
    bulkWorking,
    assignedOnly,
    currentCoderId,
    currentDateFrom,
    currentDateTo,
    currentSearch,
    pagination,
  ]);

  // Función para activar el modo edición
  const handleEdit = async (cmaId) => {
    const currentRow = data?.find(
      (r) => parseInt(r?.cma_id) === parseInt(cmaId),
    );
    const isDone = currentRow ? parseInt(currentRow.cma_done) === 1 : false;
    if (isDone) {
      showToast(
        'Este registro está marcado como listo. Debes desbloquear o dejar en estado "No listo" para poder editar.',
      );
      return;
    }

    const lock = editLocks?.[cmaId];
    if (
      lock &&
      currentUserId &&
      parseInt(lock.user_id) !== parseInt(currentUserId)
    ) {
      showToast(
        `Este registro está siendo editado por ${lock.user_name || "otro usuario"}.`,
      );
      return;
    }

    setLoadingEdit(cmaId);
    try {
      const response = await fetch(`${prefix}/backnd/cma/${cmaId}/edit-lock`, {
        method: "POST",
        headers: {
          "X-Requested-With": "XMLHttpRequest",
          Accept: "application/json",
          "Content-Type": "application/json",
          "X-CSRF-TOKEN": document
            .querySelector('meta[name="csrf-token"]')
            .getAttribute("content"),
        },
        body: JSON.stringify({}),
      });

      if (response.ok) {
        setLoadingEdit(null);
        setEditingId(cmaId);
        return;
      }

      if (response.status === 409) {
        const result = await response.json().catch(() => null);
        const lockName = result?.lock?.user_name;
        showToast(
          lockName
            ? `Registro en edición por ${lockName}.`
            : result?.message || "Registro en edición por otro usuario.",
        );
        setLoadingEdit(null);
        return;
      }

      showToast("No se pudo iniciar la edición del registro.");
      setLoadingEdit(null);
    } catch (error) {
      console.error("Error acquiring edit lock:", error);
      showToast("Error al iniciar edición");
      setLoadingEdit(null);
    }
  };

  // Función para guardar los cambios
  const handleSave = async (cmaId, formData) => {
    try {
      console.log("Datos a enviar:", formData); // DEBUG
      const response = await fetch(`${prefix}/backnd/cma/update/${cmaId}`, {
        method: "POST",
        headers: {
          "X-Requested-With": "XMLHttpRequest",
          Accept: "application/json",
          "Content-Type": "application/json",
          "X-CSRF-TOKEN": document
            .querySelector('meta[name="csrf-token"]')
            .getAttribute("content"),
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok) {
        // Actualizar el registro en el estado local
        setData((prevData) =>
          prevData.map((item) =>
            item.cma_id === cmaId ? { ...item, ...result.data } : item,
          ),
        );
        setEditingId(null);
        // Disparar evento para actualizar notificaciones
        window.dispatchEvent(
          new CustomEvent("cma:record-updated", { detail: { cmaId } }),
        );
        // Best-effort: liberar lock (backend también lo libera)
        try {
          await fetch(`${prefix}/backnd/cma/${cmaId}/edit-unlock`, {
            method: "POST",
            headers: {
              "X-Requested-With": "XMLHttpRequest",
              Accept: "application/json",
              "Content-Type": "application/json",
              "X-CSRF-TOKEN": document
                .querySelector('meta[name="csrf-token"]')
                .getAttribute("content"),
            },
            body: JSON.stringify({}),
          });
        } catch (e) {
          // noop
        }
      } else {
        if (response.status === 409) {
          showToast(
            result?.message ||
              "No puedes guardar: el registro está en edición por otro usuario.",
          );
          return;
        }
        console.error("Error al actualizar:", result);
      }
    } catch (error) {
      console.error("Error updating CMA record:", error);
    }
  };

  const Toast = () => {
    if (!toastMessage) return null;
    return (
      <div className="fixed top-4 right-4 z-50">
        <div className="bg-sky-600 text-white text-sm px-3 py-2 rounded-md shadow">
          {toastMessage}
        </div>
      </div>
    );
  };

  // Función para cancelar la edición
  const handleCancelEdit = async () => {
    const cmaId = editingId;
    setEditingId(null);

    if (!cmaId) return;
    try {
      await fetch(`${prefix}/backnd/cma/${cmaId}/edit-unlock`, {
        method: "POST",
        headers: {
          "X-Requested-With": "XMLHttpRequest",
          Accept: "application/json",
          "Content-Type": "application/json",
          "X-CSRF-TOKEN": document
            .querySelector('meta[name="csrf-token"]')
            .getAttribute("content"),
        },
        body: JSON.stringify({}),
      });
    } catch (error) {
      console.error("Error releasing edit lock:", error);
    }
  };

  // Cargar locks iniciales para la página visible (sin polling)
  const fetchEditLocks = async () => {
    if (!data || data.length === 0) return;

    const cmaIds = data.map((r) => r.cma_id);

    try {
      const response = await fetch(`${prefix}/backnd/cma/edit-locks`, {
        method: "POST",
        headers: {
          "X-Requested-With": "XMLHttpRequest",
          Accept: "application/json",
          "Content-Type": "application/json",
          "X-CSRF-TOKEN": document
            .querySelector('meta[name="csrf-token"]')
            .getAttribute("content"),
        },
        body: JSON.stringify({ cma_ids: cmaIds }),
      });

      if (response.ok) {
        const result = await response.json();
        if (result?.success && result?.locks) {
          setEditLocks(result.locks);
        }
      }
    } catch (error) {
      console.error("Error fetching edit locks:", error);
    }
  };

  useEffect(() => {
    fetchEditLocks();
  }, [data]);

  // Función para mostrar/ocultar observaciones por fila
  const toggleObservaciones = async (cmaId) => {
    const isOpening = expandedObsId !== cmaId;

    if (isOpening) {
      // Abrir: activar animación y expandir
      setObsAnimating((prev) => ({ ...prev, [cmaId]: "opening" }));
      setExpandedObsId(cmaId);
      stopBadgeAnimation(cmaId);
    } else {
      // Cerrar: activar animación de cierre
      setObsAnimating((prev) => ({ ...prev, [cmaId]: "closing" }));
      // Esperar animación antes de colapsar
      setTimeout(() => {
        setExpandedObsId(null);
        setObsAnimating((prev) => {
          const next = { ...prev };
          delete next[cmaId];
          return next;
        });
      }, 300);
    }

    // Si estamos abriendo y hay observaciones no leídas, marcarlas como leídas
    if (isOpening && unreadObsCounts[cmaId] > 0) {
      try {
        await fetch(`${prefix}/backnd/cma/${cmaId}/observations/mark-read`, {
          method: "POST",
          headers: {
            "X-Requested-With": "XMLHttpRequest",
            Accept: "application/json",
            "X-CSRF-TOKEN": document
              .querySelector('meta[name="csrf-token"]')
              .getAttribute("content"),
          },
        });
        // Quitar el número de NO LEÍDAS
        setUnreadObsCounts((prev) => ({ ...prev, [cmaId]: 0 }));
      } catch (error) {
        console.error("Error marking observations as read:", error);
      }
    }
  };

  // Función para obtener conteo masivo de observaciones no leídas
  const fetchBatchUnreadCounts = async () => {
    if (data.length === 0) return;

    const cmaIds = data.map((r) => r.cma_id);

    try {
      const response = await fetch(
        `${prefix}/backnd/cma/observations/batch-unread-count`,
        {
          method: "POST",
          headers: {
            "X-Requested-With": "XMLHttpRequest",
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-CSRF-TOKEN": document
              .querySelector('meta[name="csrf-token"]')
              .getAttribute("content"),
          },
          body: JSON.stringify({ cma_ids: cmaIds }),
        },
      );

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          // Actualizar solo los IDs que están en la vista actual
          setUnreadObsCounts((prev) => {
            const newCounts = { ...prev };
            // Asegurarse de poner 0 si no viene nada para ese ID (pero estaba en la lista)
            cmaIds.forEach((id) => {
              newCounts[id] = result.counts[id] || 0;
            });
            return newCounts;
          });
        }
      }
    } catch (error) {
      console.error("Error fetching batch obs counts:", error);
    }
  };

  // Cargar/Refrescar conteos masivos cuando cambian los datos o por intervalo
  useEffect(() => {
    // 1. Cargar inmediatamente si hay datos
    if (data.length > 0) {
      fetchBatchUnreadCounts();
    }
  }, [data]);

  // Función para marcar/desmarcar como listo
  const handleToggleDone = async (cmaId, currentDone) => {
    try {
      const response = await fetch(
        `${prefix}/backnd/cma/${cmaId}/toggle-done`,
        {
          method: "POST",
          headers: {
            "X-Requested-With": "XMLHttpRequest",
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-CSRF-TOKEN": document
              .querySelector('meta[name="csrf-token"]')
              .getAttribute("content"),
          },
          body: JSON.stringify({ done: !currentDone }),
        },
      );

      const result = await response.json();

      if (response.ok) {
        // Actualizar el registro en el estado local
        setData((prevData) =>
          prevData.map((item) =>
            item.cma_id === cmaId
              ? { ...item, cma_done: result.data.cma_done }
              : item,
          ),
        );
      } else {
        console.error("Error al actualizar estado:", result);
        showToast(
          "Error al actualizar estado: " +
            (result.message || "Error desconocido"),
        );
      }
    } catch (error) {
      console.error("Error toggling done status:", error);
      showToast("Error al actualizar estado");
    }
  };

  // Función para activar/desactivar registro
  const handleToggleDisable = async (cmaId, currentDisable) => {
    try {
      const response = await fetch(
        `${prefix}/backnd/cma/${cmaId}/toggle-disable`,
        {
          method: "POST",
          headers: {
            "X-Requested-With": "XMLHttpRequest",
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-CSRF-TOKEN": document
              .querySelector('meta[name="csrf-token"]')
              .getAttribute("content"),
          },
          body: JSON.stringify({ disable: !currentDisable }),
        },
      );

      const result = await response.json();

      if (response.ok) {
        setData((prevData) =>
          prevData.map((item) =>
            item.cma_id === cmaId
              ? { ...item, cma_disable: result.data.cma_disable }
              : item,
          ),
        );
      } else {
        console.error("Error al activar/desactivar registro:", result);
        showToast(
          "Error al activar/desactivar registro: " +
            (result.message || "Error desconocido"),
        );
      }
    } catch (error) {
      console.error("Error toggling disable status:", error);
      showToast("Error al activar/desactivar registro");
    }
  };

  // Función para asignar un codificador
  const handleAssignCoder = async (cmaId, coderId) => {
    try {
      const response = await fetch(
        `${prefix}/backnd/cma/${cmaId}/assign-coder`,
        {
          method: "POST",
          headers: {
            "X-Requested-With": "XMLHttpRequest",
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-CSRF-TOKEN": document
              .querySelector('meta[name="csrf-token"]')
              .getAttribute("content"),
          },
          body: JSON.stringify({ coder_id: coderId || null }),
        },
      );

      const result = await response.json();

      if (response.ok) {
        // Actualizar el registro en el estado local
        setData((prevData) =>
          prevData.map((item) =>
            item.cma_id === cmaId ? { ...item, cma_coder_id: coderId } : item,
          ),
        );
        console.log("Codificador asignado correctamente");
      } else {
        console.error("Error al asignar codificador:", result);
        showToast(
          "Error al asignar codificador: " +
            (result.message || "Error desconocido"),
        );
      }
    } catch (error) {
      console.error("Error assigning coder:", error);
      showToast("Error al asignar codificador");
    }
  };

  useEffect(() => {
    const handleNewRecord = (event) => {
      const newRecord = event.detail;
      // Agregar el nuevo registro al inicio de la lista
      setData((prevData) => [newRecord, ...prevData]);
    };

    const handleSearch = (event) => {
      const searchTerm = event.detail;
      setCurrentSearch(searchTerm || "");
      fetchData(
        searchTerm || "",
        1,
        assignedOnly,
        currentCoderId,
        currentDateFrom,
        currentDateTo,
        currentPerPage,
      );
    };
    const handleFilterAsignados = (event) => {
      const enabled = !!event.detail;
      const next = enabled;
      setAssignedOnly(next);
      if (isCoderRole) {
        window.localStorage.setItem(STORAGE_KEY_ASIGNADOS, next ? "1" : "0");
      }
      fetchData(
        currentSearch || "",
        1,
        next,
        currentCoderId,
        currentDateFrom,
        currentDateTo,
        currentPerPage,
      );
    };

    const handleFilterCoder = (event) => {
      const coderId = (event.detail ?? "").toString();
      setCurrentCoderId(coderId);
      fetchData(
        currentSearch || "",
        1,
        assignedOnly,
        coderId,
        currentDateFrom,
        currentDateTo,
        currentPerPage,
      );
    };

    const handleFilterDates = (event) => {
      const from = (event.detail?.from ?? "").toString();
      const to = (event.detail?.to ?? "").toString();
      setCurrentDateFrom(from);
      setCurrentDateTo(to);
      fetchData(
        currentSearch || "",
        1,
        assignedOnly,
        currentCoderId,
        from,
        to,
        currentPerPage,
      );
    };

    const handleFilterOnlyCma = (event) => {
      const enabled = !!event.detail;
      setCurrentOnlyCma(enabled);
      fetchData(
        currentSearch || "",
        1,
        assignedOnly,
        currentCoderId,
        currentDateFrom,
        currentDateTo,
        currentPerPage,
        enabled,
        filterDisabled,
        filterDone,
      );
    };

    const handleFilterDisabled = (event) => {
      const enabled = !!event.detail;
      setFilterDisabled(enabled);
      fetchData(
        currentSearch || "",
        1,
        assignedOnly,
        currentCoderId,
        currentDateFrom,
        currentDateTo,
        currentPerPage,
        currentOnlyCma,
        enabled,
        filterDone,
      );
    };

    const handleFilterDone = (event) => {
      const enabled = !!event.detail;
      setFilterDone(enabled);
      fetchData(
        currentSearch || "",
        1,
        assignedOnly,
        currentCoderId,
        currentDateFrom,
        currentDateTo,
        currentPerPage,
        currentOnlyCma,
        filterDisabled,
        enabled,
      );
    };

    window.addEventListener("cma:record-created", handleNewRecord);
    window.addEventListener("cma:search", handleSearch);
    window.addEventListener("cma:filter-asignados", handleFilterAsignados);
    window.addEventListener("cma:filter-coder", handleFilterCoder);
    window.addEventListener("cma:filter-dates", handleFilterDates);
    window.addEventListener("cma:filter-only-cma", handleFilterOnlyCma);
    window.addEventListener("cma:filter-disabled", handleFilterDisabled);
    window.addEventListener("cma:filter-done", handleFilterDone);

    return () => {
      window.removeEventListener("cma:record-created", handleNewRecord);
      window.removeEventListener("cma:search", handleSearch);
      window.removeEventListener("cma:filter-asignados", handleFilterAsignados);
      window.removeEventListener("cma:filter-coder", handleFilterCoder);
      window.removeEventListener("cma:filter-dates", handleFilterDates);
      window.removeEventListener("cma:filter-only-cma", handleFilterOnlyCma);
      window.removeEventListener("cma:filter-disabled", handleFilterDisabled);
      window.removeEventListener("cma:filter-done", handleFilterDone);
    };
  }, [
    assignedOnly,
    currentSearch,
    currentCoderId,
    currentDateFrom,
    currentDateTo,
    currentOnlyCma,
    isCoderRole,
    currentPerPage,
    filterDisabled,
    filterDone,
  ]);

  // Al montar, si está activo (por Coder/localStorage) aplicar filtro inmediatamente
  useEffect(() => {
    if (assignedOnly) {
      fetchData(
        currentSearch || "",
        1,
        true,
        currentCoderId,
        currentDateFrom,
        currentDateTo,
        currentPerPage,
      );
    }
  }, []);

  return (
    <div className="w-full relative overflow-x-auto">
      <Toast />
      <NotifyContent />
      <div className="min-w-full bg-white dark:bg-slate-900 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700">
        <table className="w-full border-collapse">
          <thead>
            <tr className="text-left bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-white border-b-2 border-slate-300 dark:border-slate-600">
              <th className="py-3 px-2 text-center w-[46px] rounded-tl-lg font-semibold text-xs uppercase tracking-wider">
                {(() => {
                  const ids = Array.isArray(data)
                    ? data
                        .map((r) => parseInt(r.cma_id))
                        .filter((v) => !Number.isNaN(v))
                    : [];
                  const some = ids.some((id) => selectedIds.has(id));
                  const all =
                    ids.length > 0 && ids.every((id) => selectedIds.has(id));
                  const icon = all ? "check_box" : "check_box_outline_blank";
                  return (
                    <button
                      type="button"
                      title={all ? "Deseleccionar todo" : "Seleccionar todo"}
                      className="bg-transparent border-0 p-0 cursor-pointer"
                      onClick={() => setSelectedForCurrentPage(!all)}
                      disabled={ids.length === 0}
                    >
                      <span
                        className={`material-symbols-outlined text-[20px] leading-none ${some ? "text-slate-700 dark:text-slate-200" : "text-slate-500 dark:text-slate-300"}`}
                      >
                        {icon}
                      </span>
                    </button>
                  );
                })()}
              </th>

              <th className="py-3 px-2 text-center w-[100px] font-semibold text-xs uppercase tracking-wider">
                <div className="flex flex-col items-center">
                  <span>N° Episodio</span>
                  <span>GRD</span>
                </div>
              </th>

              <th className="py-3 px-2 text-center w-[150px] font-semibold text-xs uppercase tracking-wider">
                Unidad / Especialidad
              </th>
              <th className="py-3 px-2 text-center w-[100px] font-semibold text-xs uppercase tracking-wider">
                RUT
              </th>
              <th className="py-3 px-2 text-center w-[150px] font-semibold text-xs uppercase tracking-wider">
                Nombre Paciente
              </th>
              <th className="py-3 px-2 text-center w-[150px] font-semibold text-xs uppercase tracking-wider">
                N° Historial
              </th>

              <th className="py-2 px-2 w-[230px] font-semibold text-xs uppercase tracking-wider">
                <div className="flex flex-col">
                  <span>Fecha Ingreso/</span>
                  <span>Fecha Intervencion/</span>
                  <span>Fecha Egreso</span>
                  <span className="text-[10px] opacity-75">(Fecha + Hora)</span>
                </div>
              </th>

              <th className="py-3 px-2 text-center w-[150px] font-semibold text-xs uppercase tracking-wider">
                Procedimientos
              </th>
              <th className="py-3 px-4 text-center w-[100px] font-semibold text-xs uppercase tracking-wider">
                Tipo CMA
              </th>
              <th className="py-3 px-3 text-center w-[220px] sticky right-0 rounded-tr-lg bg-slate-300 dark:bg-slate-800 font-semibold text-xs uppercase tracking-wider shadow-lg">
                Opciones Avanzadas
              </th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td className="px-4 py-8 text-center" colSpan="10">
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 mt-3 text-sm">
                    Cargando registros...
                  </p>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td
                  className="px-4 py-2 text-center bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-white"
                  colSpan="10"
                >
                  <div>
                    <span className="material-symbols-outlined bg-slate-300 dark:bg-slate-600 dark:text-slate-800 rounded-full p-6 text-slate-500 shadow-xl">
                      search_off
                    </span>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 mt-3">
                    Sin resultados
                  </p>
                </td>
              </tr>
            ) : (
              data.map((r) => (
                <React.Fragment key={r.cma_id}>
                  {(() => {
                    const rowId = parseInt(r.cma_id);
                    const isSelected =
                      !Number.isNaN(rowId) && selectedIds.has(rowId);
                    const isRowDisabled =
                      Number(r.cma_disable) === 1 || r.cma_disable === true;
                    const disableTippyText = isRowDisabled
                      ? "Activar registro"
                      : "Desactivar registro";
                    return (
                      <tr
                        className={`${isSelected ? "bg-amber-300/70 dark:bg-amber-900/35 text-slate-900 dark:text-slate-100" : isRowDisabled ? "bg-[#e9dde1] dark:bg-[#4b2b35] text-[#5b1f2e] dark:text-rose-100" : r.cma_done ? "bg-emerald-700 text-white" : "bg-white dark:bg-slate-700 dark:text-slate-300"} text-center border-b border-slate-200 dark:border-slate-600 transition-colors duration-150 ${
                          deletingIds.includes(r.cma_id)
                            ? "animate-fade-out"
                            : ""
                        }`}
                      >
                        {loadingEdit === r.cma_id ? (
                          <td colSpan="10" className="py-6">
                            <div className="flex items-center justify-center">
                              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-500"></div>
                            </div>
                          </td>
                        ) : editingId === r.cma_id ? (
                          // Modo edición: mostrar EditInLine
                          <EditInLine
                            record={r}
                            onSave={handleSave}
                            onCancel={handleCancelEdit}
                            procedures={procedures}
                          />
                        ) : (
                          // Modo vista: mostrar datos normales
                          <>
                            <td className="py-2 px-2 text-center">
                              <button
                                type="button"
                                className="bg-transparent border-0 p-0 cursor-pointer"
                                title={
                                  isSelected ? "Deseleccionar" : "Seleccionar"
                                }
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  toggleSelected(r.cma_id);
                                }}
                              >
                                <span className="material-symbols-outlined text-[20px] leading-none text-slate-600 dark:text-slate-200">
                                  {isSelected
                                    ? "check_box"
                                    : "check_box_outline_blank"}
                                </span>
                              </button>
                            </td>
                            <td className="py-2 px-3 font-medium">
                              {r.cma_episode || "-"}
                            </td>
                            <td className="py-2 px-3">{r.cma_serv || "-"}</td>
                            <td className="py-2 px-3">{r.cma_rut || "-"}</td>
                            <td className="py-2 px-3 truncate max-w-[150px]">
                              {r.cma_nom || "-"}
                            </td>
                            <td className="py-2 px-3">{r.cma_numhc || "-"}</td>

                            <td className="py-2 px-2 text-left w-[200px]">
                              <div className="flex flex-col items-start space-y-0.5 text-xs leading-tight">
                                <p className="m-0">
                                  <span className="text-[11px] opacity-75">
                                    Ingreso:
                                  </span>{" "}
                                  {r.cma_fpabIngreso || "-"}
                                </p>
                                <p className="m-0">
                                  <span className="text-[11px] opacity-75">
                                    Intervención:
                                  </span>{" "}
                                  {r.cma_fpabInter || "-"}
                                </p>
                                <p className="m-0">
                                  <span className="text-[11px] opacity-75">
                                    Egreso:
                                  </span>{" "}
                                  {r.cma_fpabEgreso || "-"}
                                </p>
                              </div>
                            </td>

                            <td className="py-2 px-3">
                              {r.cma_codFonasa || "-"}
                            </td>
                            <td className="py-2 px-3 font-medium">
                              {r.cma_type || "-"}
                            </td>

                            <td
                              className={`py-2 px-2 w-[320px] text-center ${isRowDisabled ? "bg-[#d9c5cc]/90 dark:bg-[#5a2f3c]/85" : r.cma_done ? "bg-emerald-800" : "bg-slate-200 dark:bg-slate-800"} sticky right-0 shadow-lg border-l border-slate-300 dark:border-slate-600`}
                            >
                              <div className="flex items-center justify-center gap-1">
                                {isCoderRole && (
                                  <button
                                    type="button"
                                    disabled={isRowDisabled}
                                    onClick={() =>
                                      !isRowDisabled &&
                                      handleToggleDone(r.cma_id, r.cma_done)
                                    }
                                    title={
                                      isRowDisabled
                                        ? "Registro desabilitado, no se puede cambiar estado"
                                        : parseInt(r.cma_done) === 1
                                          ? "Marcar como no listo"
                                          : "Marcar como listo"
                                    }
                                    data-tippy-content={
                                      isRowDisabled
                                        ? "Registro desabilitado"
                                        : parseInt(r.cma_done) === 1
                                          ? "Marcar como no listo"
                                          : 'Marcar como "Listo"'
                                    }
                                    className={`relative inline-flex h-[22px] w-[42px] items-center rounded-full transition-colors ${
                                      isRowDisabled
                                        ? "bg-slate-300 dark:bg-slate-700 opacity-50 cursor-not-allowed"
                                        : parseInt(r.cma_done) === 1
                                          ? "bg-emerald-500 cursor-pointer"
                                          : "bg-slate-400 dark:bg-slate-600 cursor-pointer"
                                    }`}
                                  >
                                    <span
                                      className={`inline-block h-[18px] w-[18px] transform rounded-full bg-white transition-transform ${
                                        parseInt(r.cma_done) === 1
                                          ? "translate-x-[20px]"
                                          : "translate-x-[2px]"
                                      }`}
                                    />
                                  </button>
                                )}

                                {/* Select de coders - solo visible para Sa y Admin */}
                                {isAssignCoderAllowed && (
                                  <select
                                    value={
                                      rowTypes[r.cma_id] || r.cma_coder_id || ""
                                    }
                                    onChange={(e) => {
                                      const coderId = e.target.value
                                        ? parseInt(e.target.value)
                                        : null;
                                      setRowTypes({
                                        ...rowTypes,
                                        [r.cma_id]: coderId,
                                      });
                                      handleAssignCoder(r.cma_id, coderId);
                                    }}
                                    className="h-[34px] w-[140px] pl-2 pr-6 py-1 text-xs rounded-md bg-white dark:bg-slate-800 text-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-colors truncate"
                                  >
                                    <option value="">Asignar Coder</option>
                                    {coders.map((coder) => (
                                      <option key={coder.id} value={coder.id}>
                                        {coder.full_name}
                                      </option>
                                    ))}
                                  </select>
                                )}

                                <button
                                  type="button"
                                  disabled={
                                    parseInt(r.cma_done) === 1 ||
                                    isRowDisabled ||
                                    (!!editLocks?.[r.cma_id] &&
                                      !!currentUserId &&
                                      parseInt(editLocks[r.cma_id].user_id) !==
                                        parseInt(currentUserId))
                                  }
                                  className={`text-white transition bg-transparent flex items-center justify-center ${
                                    parseInt(r.cma_done) === 1
                                      ? "opacity-50 cursor-not-allowed"
                                      : isRowDisabled
                                        ? "opacity-50 cursor-not-allowed"
                                        : !!editLocks?.[r.cma_id] &&
                                            !!currentUserId &&
                                            parseInt(
                                              editLocks[r.cma_id].user_id,
                                            ) !== parseInt(currentUserId)
                                          ? "opacity-50 cursor-not-allowed"
                                          : "cursor-pointer"
                                  }`}
                                  data-tippy-content="Editar Registro"
                                  title="Editar Registro"
                                  onClick={() => {
                                    const isDone = parseInt(r.cma_done) === 1;
                                    if (isDone) {
                                      showToast(
                                        'Este registro está marcado como listo. Debes desbloquear o dejar en estado "No listo" para poder editar.',
                                      );
                                      return;
                                    }

                                    const isDisabled = isRowDisabled;
                                    if (isDisabled) {
                                      showToast(
                                        "Este registro está desactivado. Debes activarlo para editar.",
                                      );
                                      return;
                                    }

                                    const lockedByOther =
                                      !!editLocks?.[r.cma_id] &&
                                      !!currentUserId &&
                                      parseInt(editLocks[r.cma_id].user_id) !==
                                        parseInt(currentUserId);

                                    if (lockedByOther) {
                                      showToast(
                                        `Este registro está siendo editado por ${editLocks[r.cma_id]?.user_name || "otro usuario"}.`,
                                      );
                                      return;
                                    }

                                    handleEdit(r.cma_id);
                                  }}
                                >
                                  <span className="material-symbols-outlined leading-none bg-sky-500 rounded-md text-white p-0.5 text-[18px]">
                                    edit_note
                                  </span>
                                </button>

                                {isCoderRole && (
                                  <button
                                    key={`disable-btn-${r.cma_id}-${isRowDisabled ? "on" : "off"}`}
                                    type="button"
                                    disabled={
                                      parseInt(r.cma_done) === 1 &&
                                      !isRowDisabled
                                    }
                                    onClick={() =>
                                      handleToggleDisable(
                                        r.cma_id,
                                        isRowDisabled,
                                      )
                                    }
                                    data-tippy-content={
                                      parseInt(r.cma_done) === 1 &&
                                      !isRowDisabled
                                        ? "Registro listo, no se puede desabilitar"
                                        : disableTippyText
                                    }
                                    title={
                                      parseInt(r.cma_done) === 1 &&
                                      !isRowDisabled
                                        ? "Registro listo, no se puede desabilitar"
                                        : disableTippyText
                                    }
                                    className={`text-white transition bg-transparent flex items-center justify-center ${
                                      parseInt(r.cma_done) === 1 &&
                                      !isRowDisabled
                                        ? "opacity-50 cursor-not-allowed"
                                        : "cursor-pointer"
                                    }`}
                                  >
                                    <span
                                      className={`material-symbols-outlined leading-none rounded-md text-white p-0.5 text-[18px] ${
                                        isRowDisabled
                                          ? "bg-rose-600"
                                          : "bg-slate-400 dark:bg-slate-600"
                                      }`}
                                    >
                                      mode_off_on
                                    </span>
                                  </button>
                                )}

                                {isDeleteAllowed && (
                                  <button
                                    type="button"
                                    className="text-white transition bg-transparent flex items-center justify-center cursor-pointer"
                                    data-tippy-content="Eliminar Registro"
                                    title="Eliminar registro"
                                    onClick={() => handleDelete(r.cma_id)}
                                  >
                                    <span className="material-symbols-outlined leading-none bg-red-500 rounded-md text-white p-0.5 text-[18px]">
                                      delete
                                    </span>
                                  </button>
                                )}
                              </div>
                              <div className="mt-1 text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                                <span className="font-semibold uppercase tracking-wide">
                                  Creado por:
                                </span>{" "}
                                <span>{r.cma_created_by_name || "N/A"}</span>
                              </div>
                            </td>
                          </>
                        )}
                      </tr>
                    );
                  })()}
                  <tr
                    className={`bg-slate-200 dark:bg-slate-800 ${selectedIds.has(parseInt(r.cma_id)) ? "bg-amber-200/60 dark:bg-amber-900/25" : ""}`}
                  >
                    <td colSpan="10">
                      <div className="flex flex-col items-center py-1 rounded-md">
                        <div className="flex items-center justify-center">
                          <button
                            type="button"
                            className="flex items-center px-3 gap-1"
                            title="Mostrar / Ocultar observaciones e historial"
                            onClick={() => toggleObservaciones(r.cma_id)}
                          >
                            <strong className="text-slate-600 dark:text-white text-sm">
                              OBSERVACIONES / HISTORIAL
                            </strong>
                            <span
                              className={`material-symbols-outlined text-slate-600 dark:text-white transition-transform ${expandedObsId === r.cma_id ? "rotate-180" : ""}`}
                            >
                              arrow_drop_down
                            </span>
                            {unreadObsCounts[r.cma_id] > 0 && (
                              <span
                                className={`bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 inline-flex items-center justify-center ${
                                  animatingBadges[r.cma_id]
                                    ? "animate-bounce"
                                    : ""
                                }`}
                              >
                                {unreadObsCounts[r.cma_id]}
                              </span>
                            )}
                          </button>
                        </div>
                        {expandedObsId === r.cma_id && (
                          <div
                            className={`w-full mt-1 ${
                              obsAnimating[r.cma_id] === "opening"
                                ? "animate-slideDown"
                                : obsAnimating[r.cma_id] === "closing"
                                  ? "animate-slideUp"
                                  : ""
                            }`}
                          >
                            <div className="grid grid-cols-2 divide-x divide-slate-300 dark:divide-slate-600">
                              {/* Observaciones */}
                              <div className="px-3">
                                <Observaciones cmaId={r.cma_id} />
                              </div>
                              {/* Historial */}
                              <div className="px-3 py-2">
                                <strong className="text-sky-600 dark:text-sky-400 text-sm block mb-2">
                                  HISTORIAL
                                </strong>
                                {(() => {
                                  const FIELD_LABELS = {
                                    cma_episode: "N° Episodio GRD",
                                    cma_serv: "Unidad / Especialidad",
                                    cma_rut: "RUT Paciente",
                                    cma_nom: "Nombre Paciente",
                                    cma_numhc: "N° Historial Clínico",
                                    cma_fpabIngreso: "Fecha Ingreso",
                                    cma_fpabInter: "Fecha Intervención",
                                    cma_fpabEgreso: "Fecha Egreso",
                                    cma_codFonasa: "Código FONASA",
                                    cma_type: "Tipo CMA",
                                  };
                                  const ACTION_LABELS = {
                                    create: "Creación",
                                    edit: "Edición",
                                    delete: "Eliminación",
                                  };
                                  const ACTION_COLORS = {
                                    create:
                                      "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
                                    edit: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300",
                                    delete:
                                      "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
                                  };

                                  let history = [];
                                  try {
                                    if (r.cma_history) {
                                      const parsed =
                                        typeof r.cma_history === "string"
                                          ? JSON.parse(r.cma_history)
                                          : r.cma_history;
                                      history = Array.isArray(parsed)
                                        ? [...parsed].reverse()
                                        : [];
                                    }
                                  } catch {
                                    history = [];
                                  }

                                  if (history.length === 0) {
                                    return (
                                      <p className="text-xs text-slate-400 dark:text-slate-500 italic">
                                        Sin historial registrado.
                                      </p>
                                    );
                                  }

                                  return (
                                    <ul className="space-y-2 max-h-60 overflow-y-auto pr-1">
                                      {history.map((entry, idx) => (
                                        <li
                                          key={idx}
                                          className="text-xs border border-slate-200 dark:border-slate-600 rounded-md p-2 bg-white dark:bg-slate-700/50"
                                        >
                                          <div className="flex items-center gap-2 mb-1">
                                            <span
                                              className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${ACTION_COLORS[entry.action] || "bg-slate-100 text-slate-700"}`}
                                            >
                                              {ACTION_LABELS[entry.action] ||
                                                entry.action}
                                            </span>
                                            <span className="font-medium text-slate-700 dark:text-slate-200">
                                              {entry.user_name}
                                            </span>
                                            <span className="text-slate-400 dark:text-slate-500 ml-auto">
                                              {entry.at}
                                            </span>
                                          </div>
                                          {entry.changes &&
                                            Object.keys(entry.changes).length >
                                              0 && (
                                              <ul className="mt-1 space-y-0.5 pl-1 border-l-2 border-slate-200 dark:border-slate-600">
                                                {Object.entries(
                                                  entry.changes,
                                                ).map(([field, val]) => (
                                                  <li
                                                    key={field}
                                                    className="text-slate-500 dark:text-slate-400"
                                                  >
                                                    <span className="font-medium text-slate-600 dark:text-slate-300">
                                                      {FIELD_LABELS[field] ||
                                                        field}
                                                      :
                                                    </span>{" "}
                                                    <span className="line-through text-red-400">
                                                      {val.before ?? "—"}
                                                    </span>
                                                    {" → "}
                                                    <span className="text-emerald-600 dark:text-emerald-400">
                                                      {val.after ?? "—"}
                                                    </span>
                                                  </li>
                                                ))}
                                              </ul>
                                            )}
                                        </li>
                                      ))}
                                    </ul>
                                  );
                                })()}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                </React.Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center mt-4 gap-4">
        <PaginationCma
          pagination={pagination}
          onPageChange={(page) =>
            fetchData(
              currentSearch || "",
              page,
              assignedOnly,
              currentCoderId,
              currentDateFrom,
              currentDateTo,
              currentPerPage,
            )
          }
        />

        <div className="ml-auto flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
            <span className="whitespace-nowrap">Por página:</span>
            <select
              value={String(currentPerPage)}
              disabled={loading}
              onChange={(e) => {
                const value = e.target.value;
                const next = value === "all" ? "all" : parseInt(value);

                try {
                  window.localStorage.setItem(STORAGE_KEY_PER_PAGE, value);
                } catch (err) {
                  // noop
                }

                setSelectedIds(() => new Set());
                setCurrentPerPage(next);
                fetchData(
                  currentSearch || "",
                  1,
                  assignedOnly,
                  currentCoderId,
                  currentDateFrom,
                  currentDateTo,
                  next,
                );
              }}
              className="h-[34px] w-[110px] pl-2 pr-6 py-1 text-xs rounded-md bg-white dark:bg-slate-800 text-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              title="Registros por página"
            >
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="50">50</option>
              <option value="100">100</option>
              <option value="all">Todos</option>
            </select>
          </div>

          <div className="text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
            Total de registros:{" "}
            <span className="font-semibold">{pagination.total || 0}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ListCma;
