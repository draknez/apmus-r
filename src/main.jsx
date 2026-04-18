import { createRoot } from 'react-dom/client';
import App from './App';
import { initRoutes } from './utils/routes';

const container = document.getElementById('app-root');
if (container) {
  // Initialize routes before rendering (non-blocking)
  initRoutes().then(() => {
    const root = createRoot(container);
    // Forzamos el modo SPA para este punto de entrada
    // Definimos el basename dinámico desde la configuración inyectada o fallback a '/react'
    const basename = window.APMUS?.baseUrl || '/react';
    root.render(<App mode="spa" basename={basename} />);
  });
}

