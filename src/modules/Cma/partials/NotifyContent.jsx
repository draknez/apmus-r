import React, { useEffect, useMemo, useRef, useState } from "react";
import { getAppPrefix } from "../../../utils/utilidades.js";
import NotifyCard from "./NotifyCard.jsx";
import InputGenerico from "./InputGenerico";
import LabelGenerico from "./LabelGenerico";

const prefix = getAppPrefix();

const getNowString = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const normalizeType = (raw) => {
  const t = (raw ?? "").toString().toLowerCase();
  if (t.includes("assign") || t.includes("asign")) return "assign";
  if (t.includes("create")) return "create";
  if (t.includes("crea")) return "create";
  if (t.includes("update") || t.includes("edit")) return "update";
  if (t.includes("edic")) return "update";
  if (t.includes("delete") || t.includes("remove")) return "delete";
  if (t.includes("elim")) return "delete";
  return raw ?? "Acción";
};

function NotifyContent() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const latestNumericIdRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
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

  const fetchHistory = async ({ sinceId } = {}) => {
    setLoading(true);
    try {
      const url = new URL(
        window.location.origin + `${prefix}/backnd/cma/notify`,
      );
      url.searchParams.append("limit", "50");
      if (sinceId) {
        url.searchParams.append("since_id", String(sinceId));
      }

      const response = await fetch(url, {
        headers: {
          "X-Requested-With": "XMLHttpRequest",
          Accept: "application/json",
        },
      });

      if (!response.ok) return;
      const result = await response.json();
      if (!result?.success) return;

      const incoming = Array.isArray(result.items) ? result.items : [];
      // Normalizar type para que NotifyCard pinte bien
      const normalized = incoming.map((n) => ({
        ...n,
        type: normalizeType(n.type),
      }));

      // Mantener tracking del último ID numérico para posibles refrescos
      const numericIds = normalized
        .map((n) => (typeof n.id === "number" ? n.id : parseInt(n.id)))
        .filter((v) => !Number.isNaN(v));
      if (numericIds.length > 0) {
        latestNumericIdRef.current = Math.max(...numericIds);
      }

      setItems((prev) => {
        if (sinceId) {
          // Prepend nuevos sin duplicar
          const prevIds = new Set(prev.map((p) => String(p.id)));
          const toAdd = normalized.filter((n) => !prevIds.has(String(n.id)));
          return toAdd.length ? [...toAdd, ...prev] : prev;
        }
        return normalized;
      });
    } catch (e) {
      // noop
    } finally {
      setLoading(false);
    }
  };

  // Cargar historial inicial
  useEffect(() => {
    fetchHistory();
  }, []);

  // Escuchar eventos locales para ir agregando cards al historial
  useEffect(() => {
    const handler = (event) => {
      const d = event?.detail || {};
      // Si viene desde WS, refrescar desde BD para obtener IDs reales (cmaNot_id)
      if (d.refresh === true) {
        const sinceId = latestNumericIdRef.current;
        fetchHistory({ sinceId });
        return;
      }

      const tmpId =
        d.id || `tmp-${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      const next = {
        id: tmpId,
        cma_id: d.cma_id ?? null,
        type: normalizeType(d.type),
        episode: d.episode ?? null,
        actor: d.actor ?? "Sistema",
        created_at: d.created_at ?? getNowString(),
        read: false,
      };

      setItems((prev) => [next, ...(Array.isArray(prev) ? prev : [])]);
    };

    window.addEventListener("cma:history-push", handler);
    return () => window.removeEventListener("cma:history-push", handler);
  }, []);

  // Si Echo está disponible, intentar traer nuevas notificaciones persistidas (asignación) en caliente
  useEffect(() => {
    if (!currentUserId) return;
    if (!window.Echo) return;

    // Canal privado opcional (si existe en backend). Si no existe, no rompe.
    const channelName = `cma.notify.${currentUserId}`;
    const channel = window.Echo.private(channelName);

    const onNotify = () => {
      const sinceId = latestNumericIdRef.current;
      fetchHistory({ sinceId });
    };

    channel.listen(".cma.notify", onNotify);

    return () => {
      try {
        channel.stopListening(".cma.notify", onNotify);
      } catch (e) {
        // noop
      }
    };
  }, [currentUserId]);

  const toggle = () => setIsOpen((prev) => !prev);

  const unreadCount = useMemo(() => {
    if (!Array.isArray(items)) return 0;
    return items.reduce((acc, n) => acc + (!n?.read ? 1 : 0), 0);
  }, [items]);

  const filteredItems = useMemo(() => {
    if (!Array.isArray(items)) return [];
    const normalizeText = (v) =>
      (v ?? "")
        .toString()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();

    const q = normalizeText((searchTerm ?? "").trim());
    const tokens = q.split(/\s+/).filter(Boolean);
    const from = (dateFrom ?? "").trim();
    const to = (dateTo ?? "").trim();
    return items.filter((n) => {
      // Filtro por rango de fechas (sobre created_at)
      if (from || to) {
        const created = (n?.created_at ?? "").toString();
        const createdDate = created.split(" ")[0] ?? "";
        if (!createdDate) return false;
        if (from && createdDate && createdDate < from) return false;
        if (to && createdDate && createdDate > to) return false;
      }

      if (!tokens.length) return true;

      const type = normalizeText(n?.type);
      const actionAliases = [];
      if (type === "update")
        actionAliases.push("edicion", "editar", "edita", "editarlo");
      if (type === "delete")
        actionAliases.push("eliminar", "eliminacion", "borrar");
      if (type === "create") actionAliases.push("crear", "creacion", "nuevo");
      if (type === "assign")
        actionAliases.push("asignar", "asignacion", "asignado");

      const haystack = [
        n?.episode,
        n?.actor,
        n?.type,
        ...actionAliases,
        n?.cma_id,
        n?.id,
      ]
        .map(normalizeText)
        .join(" | ");

      return tokens.every((t) => haystack.includes(t));
    });
  }, [items, searchTerm, dateFrom, dateTo]);

  const csrfToken = useMemo(() => {
    const el = document.querySelector('meta[name="csrf-token"]');
    return el ? el.getAttribute("content") : null;
  }, []);

  const markAllRead = async () => {
    try {
      await fetch(`${prefix}/backnd/cma/notify/mark-read-all`, {
        method: "PATCH",
        headers: {
          "X-Requested-With": "XMLHttpRequest",
          Accept: "application/json",
          "X-CSRF-TOKEN": csrfToken || "",
        },
      });
    } catch (e) {
      // noop
    }
  };

  const downloadReport = () => {
    const url = new URL(
      window.location.origin + `${prefix}/backnd/cma/notify/export`,
    );
    if (searchTerm?.trim()) {
      url.searchParams.set("q", searchTerm.trim());
    }
    if (dateFrom) {
      url.searchParams.set("from", dateFrom);
    }
    if (dateTo) {
      url.searchParams.set("to", dateTo);
    }
    window.location.href = url.toString();
  };

  useEffect(() => {
    if (!isOpen) return;
    if (unreadCount <= 0) return;

    // Cortar animación y limpiar badge al abrir (como obs): optimista en UI
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    markAllRead();
  }, [isOpen]);

  const markRead = async (id) => {
    const numericId = parseInt(id);
    if (Number.isNaN(numericId)) {
      return;
    }

    try {
      const response = await fetch(
        `${prefix}/backnd/cma/notify/${numericId}/read`,
        {
          method: "PATCH",
          headers: {
            "X-Requested-With": "XMLHttpRequest",
            Accept: "application/json",
            "X-CSRF-TOKEN": csrfToken || "",
          },
        },
      );

      if (!response.ok) {
        return;
      }

      const result = await response.json().catch(() => null);
      if (!result?.success) {
        return;
      }

      setItems((prev) =>
        prev.map((n) =>
          String(n.id) === String(id) ? { ...n, read: true } : n,
        ),
      );
    } catch (e) {
      // noop
    }
  };

  const removeItem = async (id) => {
    setItems((prev) => prev.filter((n) => String(n.id) !== String(id)));

    const numericId = parseInt(id);
    if (Number.isNaN(numericId)) return;

    try {
      await fetch(`${prefix}/backnd/cma/notify/${numericId}`, {
        method: "DELETE",
        headers: {
          "X-Requested-With": "XMLHttpRequest",
          Accept: "application/json",
          "X-CSRF-TOKEN": csrfToken || "",
        },
      });
    } catch (e) {
      // noop
    }
  };

  return (
    <div
      className={`fixed top-0 right-0 z-[60] h-screen w-[400px] flex items-center transition-transform duration-300 ease-out ${
        isOpen ? "translate-x-0" : "translate-x-[360px]"
      }`}
      aria-label="Historial de acciones"
    >
      {/* Guatita / botón */}
      <button
        type="button"
        onClick={toggle}
        className="relative w-[40px] h-[120px] rounded-l-full bg-slate-700 hover:bg-slate-800 text-white shadow-lg flex items-center justify-center border border-slate-600"
        title={isOpen ? "Cerrar historial" : "Abrir historial"}
        aria-expanded={isOpen}
        aria-controls="cma-history-drawer"
      >
        <span className="material-symbols-outlined text-[20px] leading-none">
          history
        </span>
        {!!unreadCount && !isOpen && (
          <>
            <span
              className="absolute top-[38px] right-[6px] z-0 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-red-600/60 animate-ping"
              aria-hidden="true"
            />
            <span
              className="absolute top-[38px] right-[6px] z-10 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[11px] font-semibold shadow animate-bounce"
              aria-label={`${unreadCount} notificaciones no leídas`}
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          </>
        )}
      </button>

      {/* Panel */}
      <aside
        id="cma-history-drawer"
        className="h-full w-[360px] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700 shadow-2xl"
      >
        <div className="h-full flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-100">
                Historial
              </h3>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                title="Cerrar"
              >
                <span className="material-symbols-outlined text-[20px] leading-none">
                  close
                </span>
              </button>
            </div>
            <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Acciones recientes</span>
              {loading && (
                <span className="ml-auto inline-flex items-center gap-2">
                  <span className="inline-block h-3 w-3 rounded-full border-2 border-slate-400 border-t-transparent animate-spin" />
                  Cargando
                </span>
              )}
            </div>

            <div className="mt-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Buscar por episodio/usuario/acción"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="h-[44px] w-full max-w-[250px] rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-3 outline-none"
                />

                <button
                  type="button"
                  title="Descargar informe (próximamente)"
                  onClick={downloadReport}
                  className="h-[44px] w-[44px] rounded-md bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center"
                  aria-label="Descargar informe"
                >
                  <span className="material-symbols-outlined text-[22px] leading-none">
                    download
                  </span>
                </button>
              </div>
            </div>

            <div className="mt-2 flex items-center gap-2">
              <div className="flex-1 flex items-center gap-2 px-2 rounded-md bg-slate-100 dark:bg-slate-800 h-[44px] min-w-0">
                <LabelGenerico className="w-[44px] mb-0 mt-1 h-full flex items-center justify-center text-center text-gray-400">
                  Desde:
                </LabelGenerico>
                <InputGenerico
                  type="date"
                  name="hist_fch_ini"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="border-none shadow-none bg-transparent flex-1 min-w-0"
                />
              </div>

              <div className="flex-1 flex items-center gap-2 px-2 rounded-md bg-slate-100 dark:bg-slate-800 h-[44px] min-w-0">
                <LabelGenerico className="w-[44px] mb-0 mt-1 h-full flex items-center justify-center text-center text-gray-400">
                  Hasta:
                </LabelGenerico>
                <InputGenerico
                  type="date"
                  name="hist_fch_fin"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="border-none shadow-none bg-transparent flex-1 min-w-0"
                />
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {Array.isArray(filteredItems) && filteredItems.length > 0 ? (
              <div>
                {filteredItems.map((n) => (
                  <NotifyCard
                    key={String(n.id)}
                    notification={n}
                    onMarkRead={markRead}
                    onDelete={removeItem}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-md border border-dashed border-slate-300 dark:border-slate-700 p-3">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {searchTerm ? "Sin resultados." : "Sin acciones aún."}
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

export default NotifyContent;
