import { forwardRef } from 'react';

/**
 * Input - Componente base de UI para entradas de texto
 * Encapsula solo los estilos visuales del tema (bordes, colores, estados).
 * No contiene lógica de negocio.
 */
const Input = forwardRef(({
  className = '',
  error = false,
  type = 'text',
  ...props
}, ref) => {
  // Estilos base comunes para input y textarea
  const baseStyles = "w-full py-2 px-3 border rounded-sm focus:outline-none focus:ring-2 transition-all inset-shadow-sm bg-white dark:bg-slate-900 dark:text-white placeholder:text-slate-400 disabled:opacity-60 disabled:cursor-not-allowed";

  // Variantes de estado (normal vs error)
  const stateStyles = error
    ? "border-red-500 focus:ring-red-500"
    : "border-slate-200 dark:border-slate-700 focus:ring-emerald-500";

  const computedClasses = `${baseStyles} ${stateStyles} ${className}`;

  if (type === 'textarea') {
    return (
      <textarea
        ref={ref}
        className={computedClasses}
        {...props}
      />
    );
  }

  return (
    <input
      ref={ref}
      type={type}
      className={computedClasses}
      {...props}
    />
  );
});

Input.displayName = 'Input';

export default Input;
