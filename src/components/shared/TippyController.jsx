import { useEffect } from 'react';
import { delegate } from 'tippy.js';
import 'tippy.js/dist/tippy.css';
import 'tippy.js/animations/scale.css';

/**
 * Controlador global para tooltips usando Tippy.js
 * Utiliza delegación de eventos para manejar tooltips en elementos dinámicos
 * que tengan el atributo 'data-tippy-content'.
 */
export default function TippyController() {
  useEffect(() => {
    // Inicializar delegación en el body
    const instances = delegate('body', {
      target: '[data-tippy-content]',
      theme: 'light-border', // Ajustar según tema si es necesario
      arrow: true,
      animation: 'scale',
      zIndex: 9999, // Asegurar que quede sobre otros elementos
      // Permite sobrescribir opciones vía atributos data-tippy-*
      allowHTML: false,
    });

    // Cleanup al desmontar
    return () => {
      if (Array.isArray(instances)) {
        instances.forEach(instance => instance.destroy());
      } else if (instances) {
        instances.destroy();
      }
    };
  }, []);

  return null;
}
