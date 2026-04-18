import { useState } from 'react';

export default function RadioButtonGroup({
  options = {},
  value = '',
  onChange = null,
  name = '',
  label = null,
  required = false,
  showError = false,
  errorMessage = 'Debe seleccionar una opción',
  className = '',
  ...props
}) {
  // Estado para mostrar error de validación interno
  const [internalError, setInternalError] = useState(false);

  // Determinar si hay error (interno o externo)
  const hasError = internalError || showError;

  const handleRadioChange = (optionValue) => {
    // Limpiar error al seleccionar
    setInternalError(false);

    if (onChange) {
      onChange(optionValue);
    }
  };

  /**
   * Validar al perder el foco
   */
  const handleBlur = () => {
    if (required && !value) {
      setInternalError(true);
    }
  };

  return (
    <div className={className} onBlur={handleBlur}>
      {label && (
        <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <div className={`
        grid grid-cols-1 md:grid-cols-2 gap-3
        ${hasError ? 'ring-red-500' : ''}
      `}>
        {Object.entries(options).map(([optionValue, optionLabel]) => (
          <label
            key={optionValue}
            className={`
              flex items-start gap-3 cursor-pointer px-4 py-3 rounded-lg transition-colors shadow select-none
              ${value == optionValue // Loose equality for number/string match
                ? 'bg-emerald-600/10 dark:bg-orange-600/10 border-2 border-emerald-500 dark:border-orange-400'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-600 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-500 border-2 border-transparent'}
            `}
          >
            <input
              type="radio"
              name={name}
              value={optionValue}
              checked={value == optionValue}
              onChange={() => handleRadioChange(optionValue)}
              className="h-5 w-5 cursor-pointer text-emerald-600 dark:text-orange-400 ring-0"
              {...props}
            />
            <span className="text-sm leading-relaxed">{optionLabel}</span>
          </label>
        ))}
      </div>

      {hasError && (
        <p className="mt-1 text-xs text-red-600 dark:text-red-400 font-semibold flex items-center gap-1">
          <span className="material-symbols-outlined text-xs">error</span>
          {errorMessage}
        </p>
      )}
    </div>
  );
}
