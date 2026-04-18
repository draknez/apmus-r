/**
 * Obtiene el prefijo de la aplicación basado en el entorno
 * @returns {string} '/apmus' en producción, '' en local
 */
export function getAppPrefix () {
  const hostname = window.location.hostname;
  const isIp = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/.test(hostname);

  // Entorno producción (IP o path explícito /apmus)
  if (isIp || window.location.pathname.startsWith('/apmus')) {
    return '/apmus';
  }

  // Entorno local (apmus.test o default)
  return '';
}

/**
 * Utilidad para realizar peticiones a la API
 * Maneja automáticamente el token CSRF y los headers comunes
 * Añade el prefijo /apmus en producción automáticamente
 *
 * @param {string} url - La URL a la que se hace la petición
 * @param {string} method - El método HTTP (GET, POST, PUT, DELETE, etc.)
 * @param {object} data - Los datos a enviar en el cuerpo (opcional)
 * @param {object} customHeaders - Headers adicionales (opcional)
 * @returns {Promise<any>} - Promesa que resuelve con la respuesta JSON o lanza un error
 */
export const apiCall = async (url, method = 'GET', data = null, customHeaders = {}, withBacknd = true) => {
  // Añadir prefijo de la aplicación si no está presente
  const prefix = getAppPrefix();

  // Incluimos /backnd automáticamente según el parámetro withBacknd
  let normalizedUrl = url;
  if (withBacknd && !url.startsWith('/backnd') && !url.startsWith('http') && !url.startsWith(prefix + '/backnd')) {
    normalizedUrl = url.startsWith('/') ? `/backnd${url}` : `/backnd/${url}`;
  }

  const fullUrl = normalizedUrl.startsWith(prefix) ? normalizedUrl : `${prefix}${normalizedUrl}`;

  // Obtener el token CSRF del meta tag
  const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
  const isFormData = data instanceof FormData;

  const headers = {
    ...(!isFormData && { 'Content-Type': 'application/json' }),
    'Accept': 'application/json',
    ...(csrfToken && { 'X-CSRF-TOKEN': csrfToken }),
    ...customHeaders
  };

  const config = {
    method,
    headers,
  };

  if (data) {
    config.body = isFormData ? data : JSON.stringify(data);
  }

  try {
    const response = await fetch(fullUrl, config);

    // Intentar parsear la respuesta como JSON
    let responseData;
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.indexOf("application/json") !== -1) {
      responseData = await response.json();
    } else {
      responseData = await response.text();
    }

    if (!response.ok) {
      // Si la respuesta no es ok, lanzar un error con la información disponible
      throw {
        status: response.status,
        statusText: response.statusText,
        data: responseData,
        message: responseData.message || 'Error en la petición'
      };
    }

    return responseData;
  } catch (error) {
    // Relanzar el error para que lo maneje el componente
    throw error;
  }
};
