/**
 * Componente Link reutilizable que añade automáticamente el prefijo /apmus en producción
 *
 * @param {string} to - Ruta relativa (ej: '/backnd/af/123/edit')
 * @param {object} props - Props adicionales (className, onClick, children, etc.)
 */

// import React from 'react';
import { getAppPrefix } from "../../utils/utilidades.js";

const Link = ({ to, children, className = "", onClick, ...props }) => {
  let prefix = getAppPrefix();

  // Ajuste temporal: Si se accede por IP (producción), agregar /react al path
  // Esto es necesario porque el enrutamiento en prod via IP requiere este segmento extra
  const isIp = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/.test(window.location.hostname);
  if (isIp && !prefix.includes("/react")) {
    prefix = `${prefix}/react`;
  }

  // Normalizar: Evitar doble slash //
  const cleanTo = to.startsWith("/") ? to : `/${to}`;
  const fullUrl = to.startsWith(prefix)
    ? to
    : `${prefix}${cleanTo}`.replace(/([^:]\/)\/+/g, "$1");

  return (
    <a href={fullUrl} className={className} onClick={onClick} {...props}>
      {children}
    </a>
  );
};

export default Link;
