/**
 * Toast Component - Notificación temporal
 *
 * Muestra mensajes de éxito/error temporales en la esquina superior derecha
 * Se auto-oculta después de un tiempo determinado
 *
 * @param {string} message - Mensaje a mostrar
 * @param {boolean} show - Si se debe mostrar el toast
 * @param {function} onClose - Callback cuando se cierra el toast
 * @param {string} type - Tipo de mensaje: 'success', 'error', 'info', 'warning'
 * @param {number} duration - Duración en ms antes de auto-ocultar (default: 3000)
 */

import { useEffect, useState } from "react";

export default function Toast({
  message = "",
  show = false,
  onClose = null,
  type = "success",
  duration = 0,
}) {
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  // Manejar entrada y salida con animación
  useEffect(() => {
    if (show) {
      // Pequeño delay para activar la animación de entrada
      setTimeout(() => setIsVisible(true), 10);

      // Auto-ocultar después del tiempo especificado
      if (duration > 0) {
        const timer = setTimeout(() => {
          handleClose();
        }, duration);
        return () => clearTimeout(timer);
      }
    } else {
      setIsVisible(false);
      setIsExiting(false);
    }
  }, [show, duration]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      if (onClose) onClose();
    }, 500); // Esperar a que termine la animación de salida (500ms para fade)
  };

  if (!show && !isExiting) return null;

  // Configuración de colores según tipo
  const typeStyles = {
    success: {
      bg: "bg-green-600 dark:bg-green-700",
      icon: "check_circle",
      iconColor: "text-green-100",
    },
    error: {
      bg: "bg-red-600 dark:bg-red-700",
      icon: "error",
      iconColor: "text-red-100",
    },
    warning: {
      bg: "bg-yellow-600 dark:bg-yellow-700",
      icon: "warning",
      iconColor: "text-yellow-100",
    },
    info: {
      bg: "bg-blue-600 dark:bg-blue-700",
      icon: "info",
      iconColor: "text-blue-100",
    },
  };

  const style = typeStyles[type] || typeStyles.success;

  return (
    <div
      className="fixed top-3 right-3 z-9999 transition-opacity duration-500 ease-in-out"
      style={{
        opacity: isVisible && !isExiting ? 1 : 0,
      }}
    >
      <div
        className={`${style.bg} text-white px-6 py-3 rounded-lg shadow-lg flex justify-center items-center gap-3 min-w-75`}
      >
        <span className={`material-symbols-outlined ${style.iconColor}`}>
          {style.icon}
        </span>
        <span className="flex-1">{message}</span>
        {onClose && (
          <button
            onClick={handleClose}
            className="hover:bg-white/20 rounded-full flex items-center justify-center p-1 transition-colors"
            aria-label="Cerrar"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        )}
      </div>
    </div>
  );
}
