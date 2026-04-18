import React, { useState, useEffect, useRef } from "react";
import InputObs from "./InputObs";
import ObsMessage from "./ObsMessage";
import { getAppPrefix } from "../../../utils/utilidades.js";

const prefix = getAppPrefix();

function ObsContenedor({ cmaId }) {
  const [observations, setObservations] = useState([]);
  const [newObsText, setNewObsText] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const submitLockRef = useRef(false);

  // Obtener ID del usuario actual del meta tag
  useEffect(() => {
    const userIdMeta = document.querySelector('meta[name="user-id"]');
    if (userIdMeta) {
      setCurrentUserId(parseInt(userIdMeta.getAttribute("content")));
    }
  }, []);

  // Cargar observaciones al montar
  useEffect(() => {
    if (cmaId) {
      fetchObservations();
    }
  }, [cmaId]);

  // WebSocket: escuchar nuevas observaciones en tiempo real
  useEffect(() => {
    if (!cmaId) return;
    if (!window.Echo) {
      console.warn("Laravel Echo no está disponible (ObsContenedor)");
      return;
    }

    const channel = window.Echo.channel("cma");

    const handler = (event) => {
      if (!event || event.action !== "obs-created" || !event.data) return;
      if (parseInt(event.data.cma_id) !== parseInt(cmaId)) return;
      if (!event.data.item || !event.data.item.id) return;

      const incoming = event.data.item;

      setObservations((prev) => {
        // Dedupe: si ya existe (porque lo agregamos por HTTP), no duplicar
        if (prev.some((o) => o.id === incoming.id)) {
          return prev;
        }
        return [incoming, ...prev];
      });
    };

    channel.listen(".cma.update", handler);

    return () => {
      // No usar leave('cma') aquí para no afectar otros listeners.
      try {
        channel.stopListening(".cma.update", handler);
        channel.stopListening("cma.update", handler);
      } catch (e) {
        // noop
      }
    };
  }, [cmaId]);

  // Fetch observaciones desde el backend
  const fetchObservations = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `${prefix}/backnd/cma/${cmaId}/observations`,
        {
          headers: {
            "X-Requested-With": "XMLHttpRequest",
            Accept: "application/json",
          },
        },
      );

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          const items = Array.isArray(result.items) ? result.items : [];
          const seen = new Set();
          const unique = [];
          for (const item of items) {
            const id = item && item.id ? String(item.id) : null;
            if (!id || seen.has(id)) continue;
            seen.add(id);
            unique.push(item);
          }
          setObservations(unique);
        }
      } else {
        console.error("Error al cargar observaciones");
      }
    } catch (error) {
      console.error("Error fetching observations:", error);
    } finally {
      setLoading(false);
    }
  };

  // Enviar nueva observación
  const handleSubmit = async () => {
    if (submitLockRef.current) return;
    const text = newObsText.trim();

    if (!text) {
      return;
    }

    if (text.length > 2000) {
      alert("La observación es demasiado larga (máximo 2000 caracteres)");
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);
    try {
      const response = await fetch(`${prefix}/backnd/cma/observations`, {
        method: "POST",
        headers: {
          "X-Requested-With": "XMLHttpRequest",
          Accept: "application/json",
          "Content-Type": "application/json",
          "X-CSRF-TOKEN": document
            .querySelector('meta[name="csrf-token"]')
            .getAttribute("content"),
        },
        body: JSON.stringify({
          cma_id: cmaId,
          text: text,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && result.item) {
          // Agregar la nueva observación al inicio de la lista (dedupe por id)
          const incomingId = result.item?.id ? String(result.item.id) : null;
          setObservations((prev) => {
            if (incomingId && prev.some((o) => String(o?.id) === incomingId)) {
              return prev;
            }
            return [result.item, ...prev];
          });
          setNewObsText("");
        }
      } else {
        const result = await response.json();
        alert(result.message || "Error al guardar la observación");
      }
    } catch (error) {
      console.error("Error submitting observation:", error);
      alert("Error al guardar la observación");
    } finally {
      setSubmitting(false);
      submitLockRef.current = false;
    }
  };

  // Manejar Enter para enviar
  const handleKeyPress = (e) => {
    if (submitting || submitLockRef.current) return;
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="w-full">
      <div className="flex items-center gap-2">
        <InputObs
          type="text"
          name="observaciones"
          placeholder="Escribe una observación..."
          value={newObsText}
          onChange={(e) => setNewObsText(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={submitting}
        />
        <button
          type="button"
          className="bg-emerald-500 hover:bg-emerald-600 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-8 h-8 flex items-center justify-center"
          onClick={handleSubmit}
          disabled={submitting || !newObsText.trim()}
        >
          <span className="material-symbols-outlined text-white leading-none text-[26px]">
            arrow_circle_down
          </span>
        </button>
      </div>

      {/* Separador */}
      <div className="my-2 border-t border-slate-300 dark:border-slate-600"></div>

      {/* Contenedor para los mensajes */}
      <div className="mt-2 p-3 bg-slate-100 dark:bg-slate-700 rounded-md max-h-60 overflow-y-auto">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
            <p className="text-slate-600 dark:text-slate-400 mt-3 text-sm">
              Cargando...
            </p>
          </div>
        ) : observations.length === 0 ? (
          <div className="text-center text-slate-500 dark:text-slate-400">
            No hay observaciones aún
          </div>
        ) : (
          observations.map((obs) => (
            <ObsMessage
              key={obs.id}
              observation={obs}
              isCurrentUser={obs.user_id === currentUserId}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default ObsContenedor;
