import React from 'react';

function LabelGenerico ({ htmlFor, children, className = '' }) {
  return (
    <label
      htmlFor={htmlFor}
      className={`block text-sm text-slate-700 dark:text-slate-200 mb-1 ${className}`}
    >
      {children}
    </label>
  );
}

export default LabelGenerico;
