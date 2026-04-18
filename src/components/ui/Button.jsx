import React from 'react';

/**
 * Button - Componente base de UI para botones
 * Sigue el estilo "solid" de la aplicación.
 *
 * @param {string} variant - 'primary' (verde), 'secondary' (gris/slate), 'danger' (rojo), 'warning' (amarillo)
 * @param {string} icon - Nombre del icono de Material Symbols (opcional)
 * @param {boolean} loading - Estado de carga
 */
const Button = ({
  children,
  variant = 'secondary',
  icon,
  className = '',
  loading = false,
  type = 'button',
  as: Component = 'button',
  ...props
}) => {
  // Mapa de colores según variante
  const variants = {
    primary: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-900/20",
    secondary: "bg-slate-500 hover:bg-slate-600 text-white shadow-slate-900/20",
    danger: "bg-red-600 hover:bg-red-700 text-white shadow-red-900/20",
    warning: "bg-amber-500 hover:bg-amber-600 text-white shadow-amber-900/20",
    info: "bg-sky-500 hover:bg-sky-700 text-white shadow-sky-900/20",
  };

  const baseStyles = "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md font-medium transition-all active:scale-95 disabled:opacity-60 disabled:pointer-events-none shadow-sm text-sm";

  const variantStyles = variants[variant] || variants.secondary;

  return (
    <Component
      type={Component === 'button' ? type : undefined}
      className={`${baseStyles} ${variantStyles} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <span className="animate-spin material-symbols-outlined text-[20px]">
          progress_activity
        </span>
      ) : (
        icon && <span className="material-symbols-outlined text-[20px]">{icon}</span>
      )}
      {children}
    </Component>
  );
};

export default Button;
