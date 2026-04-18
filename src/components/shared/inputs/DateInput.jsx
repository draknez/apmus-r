/**
 * DateInput Component - Input de fecha con label integrado
 * 
 * Simula que el texto de la etiqueta está dentro del input,
 * manteniendo consistencia visual con el diseño del sistema.
 * 
 * @param {string} label - Etiqueta que aparece dentro del input (ej: "Desde:", "Hasta:")
 * @param {string} name - Nombre del campo
 * @param {string} value - Valor del campo (formato YYYY-MM-DD)
 * @param {function} onChange - Callback cuando cambia el valor
 * @param {string} className - Clases adicionales para el contenedor
 * 
 * @example
 * <DateInput 
 *   label="Desde:"
 *   name="fecha_inicio"
 *   value={filters.fecha_inicio}
 *   onChange={handleInputChange}
 * />
 */

import React from 'react';

export default function DateInput({
  label = '',
  name,
  value = '',
  onChange,
  className = '',
  disabled = false,
  ...props
}) {
  return (
    <div
      className={`
        flex items-center justify-center gap-2 px-1 
        ring-2 ring-emerald-200 focus-within:ring-emerald-400 
        dark:ring-orange-400/50 dark:focus-within:ring-orange-400 
        rounded-md bg-white dark:bg-slate-800 
        transition-all shadow-lg
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${className}
      `}
    >
      {label && (
        <span className="w-[40px] text-center text-gray-400 dark:text-gray-500 font-medium text-xs whitespace-nowrap">
          {label}
        </span>
      )}
      <input
        type="date"
        name={name}
        value={value || ''}
        onChange={onChange}
        disabled={disabled}
        className="
          border-0 scrollbar w-full 
          bg-slate-100 dark:bg-slate-900 
          dark:text-white text-sm
          rounded 
          border-none! shadow-none! ring-0! outline-none!
          focus:ring-0
          disabled:cursor-not-allowed
        "
        {...props}
      />
    </div>
  );
}
