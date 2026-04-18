/**
 * ========================================================================
 * APMUS - Configuración de Rutas Principales
 * ========================================================================
 * Define todas las rutas públicas y privadas del sistema
 */

import React from 'react';
import { LandingPage } from '../modules/Landing';

// Importar módulos futuros
// import { ArsenalFarmaApp } from '../modules/ArsenalFarma';
// import { SolicitudesApp } from '../modules/Solicitudes';

/**
 * Rutas públicas (sin autenticación)
 */
export const publicRoutes = [
  {
    path: '/landing',
    component: LandingPage,
    name: 'Landing',
  },
  // Agregar más rutas públicas aquí
];

/**
 * Rutas privadas (requieren autenticación)
 */
export const privateRoutes = [
  // {
  //   path: '/backnd/af',
  //   component: ArsenalFarmaApp,
  //   name: 'Arsenal Farmacológico',
  //   module: 'arsenalFarma',
  // },
  // Agregar más módulos aquí
];

/**
 * Configuración de rutas completa
 */
export const routes = {
  public: publicRoutes,
  private: privateRoutes,
};

export default routes;
