/**
 * ========================================================================
 * ARSENAL FARMA - Contenedor Principal del Módulo
 * ========================================================================
 *
 * Este componente es el contenedor raíz del módulo Arsenal Farmacológico.
 * Proporciona:
 * - Context API para estado compartido entre componentes
 * - Enrutamiento interno por páginas (index, edit, create)
 * - Comunicación cross-tab con BroadcastChannel (futuro)
 *
 * PÁGINAS SOPORTADAS:
 * - index: Lista de solicitudes + filtros
 * - edit: Formulario de edición (eliminación o incorporación)
 * - create: Formulario de creación
 */

import React, { createContext, useState, useContext } from "react";
import { BrowserRouter as Router } from "react-router-dom";

// ========================================================================
// IMPORTACIONES DE COMPONENTES DEL MÓDULO
// ========================================================================
import Index from "./index.jsx";
import FormularioEliminacion from "./forms/FormularioEliminacion.jsx";
import FormularioIncorporacion from "./forms/FormularioIncorporacion.jsx";
import FormularioSolicitud from "./forms/FormularioSolicitud.jsx";
import VistaEliminacion from "./components/VistaEliminacion.jsx";

// ========================================================================
// CONTEXT API - Estado Compartido del Módulo
// ========================================================================
export const ArsenalFarmaContext = createContext();

// Hook personalizado para usar el context fácilmente
export const useArsenalFarma = () => {
  const context = useContext(ArsenalFarmaContext);
  if (!context) {
    throw new Error("useArsenalFarma debe usarse dentro de ArsenalFarmaApp");
  }
  return context;
};

// ========================================================================
// COMPONENTE PRINCIPAL
// ========================================================================
export default function ArsenalFarmaApp({
  page = "index",
  tipo = null, // 'eliminacion' o 'incorporacion' para la página edit
  solicitud = null,
  medicamentoId = null,
  medicamentoNombre = null,
  motivosEliminacion = [],
  opcionesSiNo = [],
  estados = [],
  tiposSolicitud = {}, // Para página create
  ld = {}, // Para página create
  permisos = {}, // Permisos del usuario sobre la solicitud actual
  userContext = {}, // Contexto del usuario autenticado
  ...props
}) {
  // ======================================================================
  // ESTADO COMPARTIDO DEL MÓDULO
  // ======================================================================
  const [solicitudes, setSolicitudes] = useState([]); // Lista de solicitudes cargada desde el backend
  const [filtros, setFiltros] = useState({}); // Filtros aplicados (estado, tipo, fecha, etc.)
  const [searchTerm, setSearchTerm] = useState(""); // Término de búsqueda para filtrar solicitudesx
  const [solicitudEnEdicion, setSolicitudEnEdicion] = useState(
    solicitud || null,
  ); // Solicitud actualmente en edición (para página edit)
  const [loading, setLoading] = useState(false); // Estado de carga para la lista de solicitudes
  const [showHelp, setShowHelp] = useState(false); // Estado para mostrar/ocultar sección de ayuda
  const [pagination, setPagination] = useState({
    // Estado de paginación para la lista
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
  });

  // Función para cargar solicitudes (movida desde ListSlc)
  const fetchSolicitudes = async (page = 1) => {
    setLoading(true);
    try {
      // Unificar filtros (search + resto)
      const currentFilters = {
        search: searchTerm,
        ...filtros,
      };

      // Limpiar filtros vacíos
      const cleanFilters = Object.entries(currentFilters).reduce(
        (acc, [key, value]) => {
          if (value !== "" && value !== null && value !== undefined) {
            acc[key] = value;
          }
          return acc;
        },
        {},
      );

      const params = new URLSearchParams({
        page,
        per_page: pagination.per_page,
        ...cleanFilters,
      });

      const response = await fetch(`/backnd/af/list-slc?${params.toString()}`);
      if (!response.ok) throw new Error("Error al cargar solicitudes");

      const data = await response.json();
      setSolicitudes(data.data);
      setPagination({
        current_page: data.current_page,
        last_page: data.last_page,
        per_page: data.per_page,
        total: data.total,
        from: data.from,
        to: data.to,
      });
    } catch (error) {
      console.error("Error fetching solicitudes:", error);
      // Swal.fire('Error', 'No se pudieron cargar las solicitudes', 'error'); // Swal no importado aquí, manejar en UI
    } finally {
      setLoading(false);
    }
  };

  // Efecto para buscar cuando cambian los filtros o término de búsqueda (con debounce custom en SearchFilters o aquí)
  // Aquí usamos un efecto simple, el debounce puede manejarse en el input component o aquí
  React.useEffect(() => {
    if (page === "index") {
      const timer = setTimeout(() => {
        fetchSolicitudes(1);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [searchTerm, filtros, page]);
  // Escucha el canal público 'arsenal' para actualizaciones en tiempo real (crear/editar/borrar)
  // ======================================================================
  React.useEffect(() => {
    if (window.Echo) {
      const channel = window.Echo.channel("arsenal");
      console.log('📡 [ArsenalFarma] Escuchando canal "arsenal"...');

      channel.listen(".arsenal.update", (event) => {
        console.log("⚡ [ArsenalFarma] Evento recibido:", event);

        if (event.type === "solicitud" && page === "index") {
          fetchSolicitudes();
        }
      });

      return () => {
        console.log("🔌 [ArsenalFarma] Desconectando canal...");
        channel.stopListening(".arsenal.update");
      };
    }
  }, []);

  // ======================================================================
  // VALOR DEL CONTEXT
  // ======================================================================
  const contextValue = {
    // Estado
    solicitudes,
    setSolicitudes,
    filtros,
    setFiltros,
    searchTerm,
    setSearchTerm,
    pagination,
    setPagination,
    fetchSolicitudes,
    solicitudEnEdicion,
    setSolicitudEnEdicion,
    loading,
    setLoading,
    // boton help
    showHelp,
    setShowHelp,

    // Funciones auxiliares
    actualizarSolicitud: (id, data) => {
      setSolicitudes((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ...data } : s)),
      );
    },

    eliminarSolicitud: (id) => {
      setSolicitudes((prev) => prev.filter((s) => s.id !== id));
    },
  };

  // ======================================================================
  // RENDERIZADO POR PÁGINA
  // ======================================================================
  const renderPage = () => {
    switch (page) {
      case "index":
        // Página de lista con filtros
        return <Index estados={estados} />;

      case "edit":
        // Página de edición/consulta - mostrar según el tipo y permisos
        if (tipo === "eliminacion") {
          // Con permiso de edición → formulario; sin él → vista de consulta
          if (permisos.puede_editar) {
            return (
              <FormularioEliminacion
                solicitud={solicitud}
                medicamentoId={medicamentoId}
                medicamentoNombre={medicamentoNombre}
                motivosEliminacion={motivosEliminacion}
                opcionesSiNo={opcionesSiNo}
                permisos={permisos}
                userContext={userContext}
                {...props}
              />
            );
          }
          return (
            <VistaEliminacion
              solicitud={solicitud}
              motivosEliminacion={motivosEliminacion}
              permisos={permisos}
              userContext={userContext}
            />
          );
        } else if (tipo === "incorporacion") {
          return (
            <FormularioIncorporacion solicitud={solicitud} ld={ld} {...props} />
          );
        } else {
          return (
            <div className="text-red-600 dark:text-red-400 p-4 bg-red-100 dark:bg-red-900 rounded">
              Error: tipo de solicitud desconocido
            </div>
          );
        }

      case "create":
        // Página de creación
        return (
          <FormularioSolicitud
            tiposSolicitud={tiposSolicitud}
            ld={ld}
            mode="create"
            {...props}
          />
        );

      default:
        console.warn(`⚠️ Página "${page}" no encontrada en ArsenalFarmaApp`);
        return (
          <div className="p-4 bg-yellow-100 dark:bg-yellow-900 rounded">
            <p className="font-semibold">⚠️ Página no disponible</p>
            <p className="text-sm">La página "{page}" no está implementada.</p>
          </div>
        );
    }
  };

  // ======================================================================
  // RENDERIZADO
  // ======================================================================
  return (
    <Router>
      <ArsenalFarmaContext.Provider value={contextValue}>
        <div className="arsenal-farma-module">{renderPage()}</div>
      </ArsenalFarmaContext.Provider>
    </Router>
  );
}
