/**
 * utilidades.js - Funciones de utilidad para React
 * Centraliza lógica común que antes estaba en módulos externos.
 */

/**
 * Obtiene el prefijo de la aplicación según el entorno (subdirectorio o dominio raíz).
 * @returns {string} El prefijo (e.g., '/apmus' o '')
 */
export const getAppPrefix = () => {
  const { hostname, pathname } = window.location;

  // Entorno local (dominio virtual tipo Valet/Laragon)
  if (hostname.includes('apmus.test') || hostname === 'localhost') {
    return '';
  }

  // Entorno producción/testing (servidor real con subdirectorio /apmus)
  if (pathname.startsWith('/apmus')) {
    return '/apmus';
  }

  return '';
};

/**
 * Genera una URL completa anteponiendo el prefijo de la app.
 * @param {string} path - La ruta relativa (e.g., '/api/data')
 * @returns {string} La URL formateada
 */
export const getAppUrl = (path) => {
  const prefix = getAppPrefix();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${prefix}${cleanPath}`;
};
