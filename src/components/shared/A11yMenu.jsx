import React, { useState } from 'react';
import { useA11y } from '../../context/A11yContext';

export default function A11yMenu() {
  const {
    theme,
    toggleTheme,
    increaseFontSize,
    decreaseFontSize,
    resetFontSize,
    ip
  } = useA11y();

  const [copied, setCopied] = useState(false);

  // Clase base para los items
  const itemClass = "flex items-center justify-center w-8 h-8 rounded cursor-pointer transition-all duration-200 select-none text-sm font-bold shadow-sm";

  // Clases específicas
  const darkBtnClass = "bg-gray-900 text-white hover:bg-gray-700";
  const fontBtnClass = "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600";
  const ipBtnClass = "bg-blue-300 text-blue-900 hover:bg-blue-400 dark:bg-blue-800 dark:text-blue-100";

  const handleCopyIp = () => {
    if (ip) {
      navigator.clipboard.writeText(ip);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <ul className="flex items-center gap-2">

      {/* Dark Mode Toggle */}
      <li
        onClick={toggleTheme}
        className={`${itemClass} ${darkBtnClass}`}
        title="Cambiar contraste"
      >
        <span className="material-symbols-outlined text-base">
          {theme === 'light' ? 'dark_mode' : 'light_mode'}
        </span>
      </li>

      {/* Font Resizers */}
      <li
        onClick={increaseFontSize}
        className={`${itemClass} ${fontBtnClass}`}
        title="Aumentar texto"
      >
        a+
      </li>
      <li
        onClick={resetFontSize}
        className={`${itemClass} ${fontBtnClass} w-7`} // Ligeramente más angosto como en blade
        title="Restablecer texto"
      >
        a
      </li>
      <li
        onClick={decreaseFontSize}
        className={`${itemClass} ${fontBtnClass}`}
        title="Disminuir texto"
      >
        a-
      </li>

      {/* IP Info */}
      <li className="relative group">
        <div
          onClick={handleCopyIp}
          className={`${itemClass} ${ipBtnClass} w-auto px-2 gap-1`}
          title="Ver/Copiar IP"
        >
          <span className="material-symbols-outlined text-lg">router</span>
          {/* Opcional: mostrar IP en móvil o reducido */}
        </div>

        {/* Tooltip IP (Estilo copiado de Blade) */}
        <div className="absolute left-full top-1/2 transform -translate-y-1/2 ml-3 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none whitespace-nowrap z-50 min-w-max border border-gray-700">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-semibold">Dirección IP</div>
              <div className="text-blue-200">{ip || 'Desconocida'}</div>
              <div className="text-xs text-gray-300 mt-1">
                {copied ? <span className="text-green-400 font-bold">¡Copiado!</span> : "Click para copiar"}
              </div>
            </div>
          </div>
          {/* Flecha */}
          <div className="absolute right-full top-1/2 transform -translate-y-1/2">
            <div className="border-4 border-transparent border-r-gray-800"></div>
          </div>
        </div>
      </li>

    </ul>
  );
}
