import React, { forwardRef } from 'react';

/**
 * Select - Componente base de UI para selectores nativos
 * Encapsula los estilos visuales del tema (bordes, colores, estados).
 */
const Select = forwardRef(({
  className = '',
  error = false,
  children,
  placeholder,
  icon = 'expand_more',
  ...props
}, ref) => {
  // Estilos base idénticos a Input.jsx
  const baseStyles = "w-full border rounded-sm focus:outline-none focus:ring-2 transition-all inset-shadow-sm bg-white dark:bg-slate-900 dark:text-white appearance-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed";

  // Variantes de estado
  const stateStyles = error
    ? "border-red-500 focus:ring-red-500 text-red-900 dark:text-red-400"
    : "border-slate-200 dark:border-slate-700 focus:ring-emerald-500";

  return (
    <div className="relative">
      <select
        ref={ref}
        className={`${baseStyles} ${stateStyles} ${className}`}
        {...props}
      >
        {placeholder && (
          <option value="" disabled hidden>
            {placeholder}
          </option>
        )}
        {children}
      </select>

      {/* Icono de flecha personalizado */}
      {/* <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none text-slate-400">
        <span className="material-symbols-outlined text-xl">
          {icon}
        </span>
      </div> */}
    </div>
  );
});

Select.displayName = 'Select';

export default Select;
