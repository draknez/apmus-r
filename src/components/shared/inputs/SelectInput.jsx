/**
 * SelectInput Component (React) - Versión Simplificada
 *
 * Componente de select que maneja su propio estado y puede notificar cambios al padre
 *
 * @param {Object} options - Opciones del select { key: 'Label', key2: 'Label2' }
 * @param {function} onValueChange - Callback que recibe el nuevo valor cuando cambia
 * @param {string} placeholder - Texto de la opción por defecto
 * @param {string} label - Etiqueta opcional
 * @param {string} id - ID del elemento
 * @param {string} name - Nombre del campo
 * @param {boolean} required - Si es requerido
 *
 * @example
 * // Uso básico - maneja su propio estado
 * <SelectInput
 *   options={{ 'inc': 'Incorporación', 'elim': 'Eliminación' }}
 *   placeholder="-Seleccione-"
 * />
 *
 * @example
 * // Con callback para reaccionar a cambios
 * <SelectInput
 *   options={{ 'inc': 'Incorporación', 'elim': 'Eliminación' }}
 *   onValueChange={(valor) => console.log('Seleccionado:', valor)}
 * />
 */

import { useState, useEffect } from 'react';

export default function SelectInput({
  options = {},
  onValueChange = null,
  placeholder = '-Seleccione-',
  label = null,
  disabled = false,
  required = false,
  showError = false,
  errorMessage = 'Este campo es obligatorio',
  className = 'w-full',
  id = null,
  name = null,
  defaultValue = '', // Valor inicial
  ...props
}) {
  // Estado interno - inicializar con defaultValue
  const [value, setValue] = useState(defaultValue);

  // Actualizar el valor cuando defaultValue cambia (ej: al cargar datos de BD)
  useEffect(() => {
    setValue(defaultValue);
  }, [defaultValue]);

  // Cuando cambia el select
  const handleChange = (e) => {
    const newValue = e.target.value;
    setValue(newValue);

    // Notificar al padre si hay callback
    if (onValueChange) {
      onValueChange(newValue);
    }
  };

  return (
    <div className={className}>
      {/* Label opcional */}
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Select */}
      <select
        id={id}
        name={name}
        value={value}
        onChange={handleChange}
        disabled={disabled}
        className={`
          w-full border-0 ring-2 ring-emerald-200 focus:ring-emerald-400 dark:ring-orange-400/50 dark:focus:ring-orange-400 dark:bg-slate-800 dark:text-white rounded-md p-2 shadow-lg 
          ${showError
            ? 'border-red-500 focus:ring-red-500'
            : 'focus:ring-emerald-500'
          }
        `}
        {...props}
      >
        {/* Opción por defecto */}
        <option value="">{placeholder}</option>

        {/* Opciones dinámicas */}
        {Object.entries(options).map(([key, label]) => (
          <option key={key} value={key} >
            {label}
          </option>
        ))}
      </select>

      {/* Mensaje de error */}
      {showError && (
        <p className="mt-1 text-xs text-red-600 dark:text-red-400 font-semibold flex items-center gap-1">
          <span className="material-symbols-outlined text-xs">error</span>
          {errorMessage}
        </p>
      )}
    </div>
  );
}
