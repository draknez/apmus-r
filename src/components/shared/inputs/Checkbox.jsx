import React from 'react';

/**
 * Checkbox Component
 * 
 * Reusable checkbox with standardized styling across the application.
 * Matches the style of the "Ver Inactivos" filter toggle in UsersList.
 */
export default function Checkbox({
  checked = false,
  onChange,
  label = null,
  disabled = false,
  className = '',
  name,
  value,
  id,
  ...props
}) {
  const baseClasses = "focus:ring-0 focus:ring-offset-0 rounded border-2 border-emerald-400 bg-emerald-400 dark:bg-orange-400 dark:border-orange-400 disabled:opacity-50 disabled:cursor-not-allowed";

  const checkboxInput = (
    <input
      type="checkbox"
      id={id}
      name={name}
      value={value}
      checked={checked}
      onChange={onChange}
      disabled={disabled}
      className={`${baseClasses} ${className}`}
      {...props}
    />
  );

  if (label) {
    return (
      <label className={`flex items-center cursor-pointer group ${disabled ? 'cursor-not-allowed opacity-70' : ''}`}>
        {checkboxInput}
        <span className={`ml-3 text-sm font-medium text-slate-600 dark:text-slate-300 transition-colors ${!disabled && 'group-hover:text-emerald-500 dark:group-hover:text-orange-400'}`}>
          {label}
        </span>
      </label>
    );
  }

  return checkboxInput;
}
