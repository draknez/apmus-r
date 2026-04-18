/**
 * CheckboxGroup - Componente React para grupos de checkboxes
 *
 * Equivalente al componente Blade x-input-checkbox
 * Renderiza múltiples checkboxes a partir de un objeto de opciones
 *
 * @param {Object} options - Objeto con las opciones { value: 'label' }
 * @param {Array} value - Array de valores seleccionados
 * @param {Function} onChange - Callback cuando cambian las selecciones
 * @param {string} name - Nombre del grupo de checkboxes
 * @param {string} label - Etiqueta del grupo (opcional)
 * @param {boolean} showOtros - Mostrar campo "Otros" si existe la opción
 * @param {string} otrosValue - Valor del campo "Otros"
 * @param {Function} onOtrosChange - Callback cuando cambia el campo "Otros"
 * @param {boolean} showError - Mostrar error externo
 * @param {string} errorMessage - Mensaje de error personalizado
 */

import { useState } from 'react';

export default function CheckboxGroup({
  options = {},
  value = [],
  onChange = null,
  name = '',
  label = null,
  showOtros = true,
  otrosValue = '',
  onOtrosChange = null,
  required = false,
  showError = false,
  errorMessage = 'Debe seleccionar al menos una opción',
  showErrorOtros = false,
  errorOtrosMessage = 'Debe especificar el motivo en "Otros"',
  className = '',
  ...props
}) {
  // Verificar si existe la opción "otros"
  const hasOtros = 'otros' in options;
  const otrosSelected = value.includes('otros');

  // Estado para mostrar error de validación interno
  const [internalError, setInternalError] = useState(false);

  // Determinar si hay error (interno o externo)
  const hasError = internalError || showError;

  /**
   * Manejar cambio en un checkbox individual
   */
  const handleCheckboxChange = (checkboxValue) => {
    let newValue;

    if (value.includes(checkboxValue)) {
      // Si ya está seleccionado, quitarlo
      newValue = value.filter(v => v !== checkboxValue);
    } else {
      // Si no está seleccionado, agregarlo
      newValue = [...value, checkboxValue];
    }

    // Limpiar error si hay selecciones
    if (newValue.length > 0) {
      setInternalError(false);
    }

    if (onChange) {
      onChange(newValue);
    }
  };

  /**
   * Validar al perder el foco
   */
  const handleBlur = () => {
    if (required && value.length === 0) {
      setInternalError(true);
    }
  };

  return (
    <div className={className} onBlur={handleBlur}>
      {/* Label del grupo */}
      {label && (
        <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Contenedor de checkboxes en grid de 2 columnas */}
      <div className={`
        grid grid-cols-1 md:grid-cols-2 gap-3
        ${hasError ? 'ring-red-500' : ''}
      `}>
        {Object.entries(options).map(([optionValue, optionLabel]) => (
          <label
            key={optionValue}
            className="flex items-start gap-3 cursor-pointer bg-slate-100 text-slate-600 dark:bg-slate-600 dark:text-slate-200 px-4 py-3 rounded-md hover:bg-slate-300 dark:hover:bg-slate-500 transition-colors shadow"
          >
            <input
              type="checkbox"
              name={`${name}[]`}
              value={optionValue}
              checked={value.includes(optionValue)}
              onChange={() => handleCheckboxChange(optionValue)}
              className="h-5 w-5 rounded cursor-pointer flex-shrink-0"
              {...props}
            />
            <span className="text-sm select-none leading-relaxed">{optionLabel}</span>
          </label>
        ))}
      </div>

      {/* Campo condicional para "Otros" */}
      {hasOtros && showOtros && otrosSelected && (
        <div className="mt-3">
          <input
            type="text"
            value={otrosValue}
            onChange={(e) => onOtrosChange && onOtrosChange(e.target.value)}
            placeholder="Especifique otros..."
            className={`w-full px-4 py-2 border rounded shadow-sm focus:outline-none dark:bg-slate-700 dark:text-white 
              ${showErrorOtros
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300 dark:border-gray-600 focus:ring-emerald-500'
              }`}
          />
          {showErrorOtros && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400 font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-xs">error</span>
              {errorOtrosMessage}
            </p>
          )}
        </div>
      )}

      {/* Mensaje de error */}
      {hasError && (
        <p className="mt-1 text-xs text-red-600 dark:text-red-400 font-semibold flex items-center gap-1">
          <span className="material-symbols-outlined text-xs">error</span>
          {errorMessage}
        </p>
      )}
    </div>
  );
}
