import { useRef, useEffect } from 'react';

/**
 * HelpSection - Wrapper genérico para las secciones de ayuda con animación.
 * Se puede usar en cualquier módulo pasando el contenido como children.
 */
const HelpSection = ({ isVisible, children }) => {
  const helpRef = useRef(null);

  useEffect(() => {
    if (isVisible) {
      setTimeout(() => {
        if (helpRef.current) {
          helpRef.current.style.maxHeight = `${helpRef.current.scrollHeight}px`;
          helpRef.current.style.opacity = '1';
        }
      }, 10);
    } else if (helpRef.current) {
      helpRef.current.style.maxHeight = '0px';
      helpRef.current.style.opacity = '0';
    }
  }, [isVisible]);

  return (
    <div
      ref={helpRef}
      className="overflow-hidden transition-all duration-500 ease-in-out"
      style={{ maxHeight: '0px', opacity: 0 }}
    >
      <div className="bg-white dark:bg-slate-800 text-gray-500 dark:text-gray-300 rounded p-4 shadow-[inset_0px_1px_4px_rgba(0,0,0,0.2)] border border-slate-200 dark:border-slate-700">
        {children}
      </div>
    </div>
  );
};

export default HelpSection;
