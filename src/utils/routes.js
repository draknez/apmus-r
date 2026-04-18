/**
 * Route Helper for React
 * 
 * Provides functions to resolve Laravel route names to URLs.
 * Routes are generated via `php artisan routes:export`.
 * 
 * Usage:
 *   import { getRoute, hasRoute, initRoutes } from '@/utils/routes';
 *   
 *   // Initialize routes once at app startup
 *   await initRoutes();
 *   
 *   // Simple usage
 *   await apiCall(getRoute('usr.api.list'));
 *   
 *   // With parameters
 *   await apiCall(getRoute('usr.show', { user: 123 }));
 */

import { getAppPrefix } from '../api/api';

// Cache for routes - loaded dynamically at runtime
let routes = null;
let routesPromise = null;

/**
 * Flatten the nested routes object for easier lookup
 * Converts { module: { route: '/path' } } to { 'module.route': '/path' }
 */
const flattenRoutes = (routesData) => {
  const flat = {};
  for (const [module, moduleRoutes] of Object.entries(routesData)) {
    for (const [routeName, uri] of Object.entries(moduleRoutes)) {
      // Handle both 'module.route' format and empty route names
      const fullName = routeName ? `${module}.${routeName}` : module;
      flat[fullName] = uri;
    }
  }
  return flat;
};

/**
 * Initialize routes by fetching from the server.
 * Call this once at app startup (e.g., in main.jsx or App.jsx).
 * 
 * @returns {Promise<void>}
 */
export async function initRoutes() {
  if (routes) return; // Already initialized

  if (routesPromise) return routesPromise; // Loading in progress

  routesPromise = (async () => {
    try {
      // Fetch routes from Laravel - uses web route to avoid /api prefix issues in production
      const prefix = getAppPrefix();
      const response = await fetch(`${prefix}/react/routes`);

      if (!response.ok) {
        throw new Error(`Failed to load routes: ${response.status}`);
      }

      const routesData = await response.json();
      routes = flattenRoutes(routesData);
      console.log('[routes] Loaded', Object.keys(routes).length, 'routes');
    } catch (error) {
      console.error('[routes] Failed to initialize routes:', error);
      // Fallback to empty routes
      routes = {};
    }
  })();

  return routesPromise;
}

/**
 * Get a route URL by its name, substituting parameters if provided.
 * 
 * @param {string} name - Route name (e.g., 'usr.api.list', 'grp.show')
 * @param {Object} params - Optional parameters to substitute (e.g., { id: 123 })
 * @returns {string} The resolved URL
 * @throws {Error} If route name not found or routes not initialized
 * 
 * @example
 * getRoute('usr.api.list')
 * // => '/backnd/funcionarios/api/list'
 * 
 * @example
 * getRoute('usr.show', { user: 123 })
 * // => '/backnd/funcionarios/123'
 */
export function getRoute(name, params = {}) {
  if (!routes) {
    console.error('[routes] Routes not initialized. Call initRoutes() first.');
    throw new Error('Routes not initialized. Call initRoutes() first.');
  }

  let uri = routes[name];

  if (!uri) {
    console.error(`[routes] Route "${name}" not found. Available routes:`, Object.keys(routes));
    throw new Error(`Route "${name}" not found`);
  }

  // Substitute route parameters
  // Laravel uses {param} or {param?} syntax
  for (const [key, value] of Object.entries(params)) {
    // Replace {param} or {param?}
    uri = uri.replace(new RegExp(`\\{${key}\\??\\}`, 'g'), String(value));
  }

  // Check for unsubstituted parameters
  const unsubstituted = uri.match(/\{([^}]+)\}/g);
  if (unsubstituted) {
    console.warn(`[routes] Route "${name}" has unsubstituted parameters:`, unsubstituted);
  }

  return uri;
}

/**
 * Check if a route exists by name.
 * 
 * @param {string} name - Route name to check
 * @returns {boolean} True if route exists
 */
export function hasRoute(name) {
  if (!routes) return false;
  return name in routes;
}

/**
 * Get all route names for a module.
 * 
 * @param {string} moduleName - Module name (e.g., 'usr', 'grp')
 * @returns {string[]} Array of route names
 */
export function getModuleRoutes(moduleName) {
  if (!routes) return [];
  return Object.keys(routes).filter(name => name.startsWith(`${moduleName}.`));
}

/**
 * Get the raw routes data (for debugging)
 */
export function getAllRoutes() {
  return routes || {};
}

/**
 * Check if routes are loaded
 */
export function isRoutesLoaded() {
  return routes !== null;
}
