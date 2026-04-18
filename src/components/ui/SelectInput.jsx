import React from "react";
import Select from "./Select";

/**
 * SelectInput - Componente de select unificado con la UI del sistema
 *
 * @param {Object|Array} options - { value: 'label' } o [{ value: '', label: '' }]
 * @param {string} label - Etiqueta del campo
 * @param {string} value - Valor actual (controlled)
 * @param {string} defaultValue - Valor inicial (uncontrolled / inicial del hook)
 * @param {function} onChange - Callback nativo (e) => ...
 * @param {function} onValueChange - Callback simplificado (value) => ...
 * @param {boolean} required - Si el campo es obligatorio
 * @param {boolean} showError - Mostrar estado de error
 * @param {string} placeholder - Texto por defecto (opcional)
 */
const SelectInput = ({
  label,
  value,
  defaultValue,
  onChange,
  onValueChange,
  options = {},
  placeholder = "Seleccione...",
  icon = "expand_more",
  className = "",
  error = false,
  showError = false,
  errorMessage,
  required = false,
  id,
  name,
  ...props
}) => {
  // Normalizar opciones a array [{value, label}]
  const normalizedOptions = Array.isArray(options)
    ? options.map((opt) =>
        typeof opt === "object" ? opt : { value: opt, label: opt },
      )
    : Object.entries(options).map(([val, lbl]) => ({ value: val, label: lbl }));

  // Resolver handler de cambio: soporta onChange nativo y onValueChange simplificado
  const handleChange = (e) => {
    if (onChange) onChange(e);
    if (onValueChange) onValueChange(e.target.value);
  };

  // Resolver props de valor: evitar pasar ambos (value + defaultValue) al DOM
  const valueProps =
    value !== undefined
      ? { value, onChange: handleChange }
      : { defaultValue, onChange: handleChange };

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={id || name}
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <Select
        id={id}
        name={name}
        {...valueProps}
        placeholder={placeholder}
        icon={icon}
        error={error || showError}
        {...props}
      >
        {normalizedOptions.map((opt, idx) => (
          <option key={opt.value || idx} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </Select>
      {showError && errorMessage && (
        <p className="mt-1 text-xs text-red-600 dark:text-red-400 font-semibold flex items-center gap-1">
          <span className="material-symbols-outlined text-xs">error</span>
          {errorMessage}
        </p>
      )}
    </div>
  );
};

export default SelectInput;
