/**
 * ========================================================================
 * APMUS - Aplicación Principal React
 * ========================================================================
 * Punto de entrada único para todos los módulos React de APMUS.
 *
 * ARQUITECTURA:
 * - React Router para navegación SPA
 * - Lazy loading de módulos para optimización
 * - Layouts compartidos (Public/Private)
 * - Sistema modular escalable
 *
 * ESTRUCTURA DE CARPETAS:
 * /modules       → Módulos de negocio (Landing, ArsenalFarma, etc.)
 * /components    → Componentes reutilizables UI
 * /hooks         → Custom hooks compartidos
 * /context       → Context API para estado global
 * /services      → Servicios y llamadas API
 * /utils         → Utilidades y helpers
 * /config        → Configuraciones (routes, constants)
 *
 * USO EN BLADE:
 * 1. SPA completa (recomendado para módulos nuevos):
 *    <div id="app-root"></div>
 *
 * 2. Componente específico (transición gradual):
 *    <div data-react="app"
 *         data-prop-module="arsenalFarma"
 *         data-prop-page="index">
 *    </div>
 */

import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

// ========================================================================
// LAYOUTS
// ========================================================================
import PublicLayout from "./components/layouts/PublicLayout";
import PrivateLayout from "./components/layouts/PrivateLayout";
import { A11yProvider } from "./context/A11yContext";
import { AuthProvider } from "./context/AuthContext";
import TippyController from "./components/shared/TippyController";
import GuestRoute from "./components/shared/GuestRoute";
import LoadingFallback from "./components/ui/LoadingFallback";

// ========================================================================
// MÓDULOS PÚBLICOS (Eager Loading)
// ========================================================================
import { LandingPage } from "./modules/Landing";
import LoginPage from "./modules/Auth/pages/LoginPage";
import ReactHome from "./modules/Home/ReactHome";
const WorkspaceHome = lazy(() => import("./modules/Workspace/WorkspaceHome"));

// ========================================================================
// MÓDULOS PRIVADOS (Lazy Loading para optimización)
// ========================================================================
const ArsenalFarmaApp = lazy(
  () => import("./modules/ArsenalFarma/ArsenalFarmaApp"),
);
const UsersApp = lazy(() => import("./modules/Users/UsersApp"));
const GruposApp = lazy(() => import("./modules/Grupos/GruposApp"));
const EnlacesApp = lazy(() => import("./modules/Enlaces/EnlacesApp"));
// const SolicitudesApp = lazy(() => import('./modules/Solicitudes/SolicitudesApp'));
// const CmaApp = lazy(() => import('./modules/Cma/CmaApp'));

// ========================================================================
// REGISTRO DE MÓDULOS (Modo Componente)
// Para agregar un módulo nuevo: una sola línea aquí.
// ========================================================================
const MODULE_REGISTRY = {
  landing: LandingPage,
  arsenalFarma: ArsenalFarmaApp,
  usuarios: UsersApp,
  grupos: GruposApp,
  enlaces: EnlacesApp,
  // solicitudes: SolicitudesApp,
  // cma: CmaApp,
};

// ========================================================================
// COMPONENTE PRINCIPAL
// ========================================================================
export default function App({
  module,
  page,
  mode = "component",
  basename = "/",
  ...props
}) {
  if (import.meta.env.DEV) {
    console.log(`🚀 App initialized in mode: ${mode} (basename: ${basename})`);
  }

  // ======================================================================
  // MODO SPA: Aplicación completa con React Router
  // ======================================================================
  if (mode === "spa") {
    return (
      <AuthProvider>
        <A11yProvider>
          <TippyController />
          <BrowserRouter basename={basename}>
            <Suspense fallback={<LoadingFallback />}>
              <Routes>
                {/* ============================================== */}
                {/* RUTAS PÚBLICAS                                */}
                {/* ============================================== */}
                <Route element={<PublicLayout />}>
                  {/* <Route path="/" element={<ReactHome />} /> */}
                  <Route path="/" />
                  <Route path="/landing" element={<LandingPage />} />
                </Route>

                <Route
                  path="/login"
                  element={
                    <GuestRoute>
                      <LoginPage />
                    </GuestRoute>
                  }
                />

                <Route element={<PrivateLayout />}>
                  <Route path="/workspace" element={<WorkspaceHome />} />
                  <Route
                    path="/workspace/af/*"
                    element={<ArsenalFarmaApp page={page} {...props} />}
                  />
                  <Route
                    path="/workspace/usr/*"
                    element={<UsersApp page={page} {...props} />}
                  />
                  <Route
                    path="/workspace/grp/*"
                    element={<GruposApp page={page} {...props} />}
                  />
                  <Route
                    path="/workspace/enl/*"
                    element={<EnlacesApp page={page} {...props} />}
                  />
                </Route>

                {/* ============================================== */}
                {/* REDIRECCIONES Y 404                           */}
                {/* ============================================== */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </A11yProvider>
      </AuthProvider>
    );
  }

  // ======================================================================
  // MODO COMPONENTE: Renderizado individual (compatibilidad Blade)
  // ======================================================================
  return (
    <AuthProvider>
      <A11yProvider>
        <TippyController />
        <div className="apmus-react-app">
          <Suspense fallback={<LoadingFallback />}>
            {renderModule(module, page, props)}
          </Suspense>
        </div>
      </A11yProvider>
    </AuthProvider>
  );
}

// ========================================================================
// RENDERIZADO CONDICIONAL POR MÓDULO (Modo Componente)
// ========================================================================
function renderModule(module, page, props) {
  if (import.meta.env.DEV) {
    console.log("🔀 renderModule:", {
      module,
      page,
      propsKeys: Object.keys(props),
    });
  }

  const Component = MODULE_REGISTRY[module];

  if (!Component) {
    if (import.meta.env.DEV) console.warn("❌ Módulo no encontrado:", module);
    return <ModuleNotFound module={module} />;
  }

  return <Component page={page} {...props} />;
}

// ========================================================================
// COMPONENTES DE ERROR
// ========================================================================
function NotFoundPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
        <h1 className="text-6xl font-bold text-gray-800 dark:text-gray-200 mb-4">
          404
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-6">
          Página no encontrada
        </p>
        <Link
          to="/"
          className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}

function ModuleNotFound({ module }) {
  return (
    <div className="p-4 bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 rounded">
      <p className="font-semibold">⚠️ Módulo no disponible</p>
      <p className="text-sm">
        El módulo "{module}" aún no está implementado en React.
      </p>
      <p className="text-xs mt-2">
        Verifica que el módulo esté registrado en <code>App.jsx</code>
      </p>
    </div>
  );
}
