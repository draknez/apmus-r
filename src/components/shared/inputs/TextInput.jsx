import React from 'react';
import Input from '../../ui/Input';

/**
 * TextInput - Componente genérico para entradas de texto, números y áreas de texto
 *
 * @param {string} label - Etiqueta del campo
 * @param {string} name - Nombre del campo
 * @param {string} type - Tipo de input (text, number, textarea)
 * @param {string|number} value - Valor del campo
 * @param {function} onChange - Callback cuando cambia el valor
 * @param {boolean} required - Si es obligatorio
 * @param {boolean} showError - Si debe mostrar mensaje de error
 * @param {string} errorMessage - Mensaje de error a mostrar
 * @param {number} rows - Filas para textarea (solo si type="textarea")
 * @param {string} className - Clase para el contenedor
 */
export default function TextInput ({
  label,
  name,
  type = 'text',
  value = '',
  onChange,
  placeholder = '',
  required = false,
  showError = false,
  errorMessage = 'Este campo es obligatorio',
  rows = 3,
  className = 'w-full',
  ...props
}) {
  const inputClasses = `
    w-full border-0 ring-2 ring-emerald-200 focus:ring-emerald-400 dark:ring-orange-400/50 dark:focus:ring-orange-400 dark:bg-slate-800 dark:text-white rounded-md p-2 shadow-lg scrollbar
    ${showError
      ? 'border-red-500 focus:ring-red-500'
      : 'border-gray-300 dark:border-slate-600 focus:ring-emerald-500'
    }
  `;

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1" style={{ lineHeight: 'normal' }}>
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <Input
        type={type}
        name={name}
        value={value || ''}
        onChange={onChange}
        placeholder={placeholder}
        error={showError}
        rows={type === 'textarea' ? rows : undefined}
        style={{ lineHeight: 'normal' }}
        {...props}
      />

      {showError && (
        <p className="mt-1 text-xs text-red-600 dark:text-red-400 font-semibold flex items-center gap-1">
          <span className="material-symbols-outlined text-xs">error</span>
          {errorMessage}
        </p>
      )}
    </div>
  );
}
