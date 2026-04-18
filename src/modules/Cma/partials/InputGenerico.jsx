import React from 'react';

function InputGenerico ({ type = "text", placeholder, name, id, required = false, className = "", ...props }) {
  const baseClasses = "dark:text-white dark:bg-slate-800 border-[1px] border-slate-300 dark:border-slate-900 rounded p-2 w-[250px] outline-none";
  return (
    <input
      id={id}
      type={type}
      name={name}
      placeholder={placeholder}
      required={required}
      className={`${baseClasses} ${className}`}
      {...props}
    />
  );
}

export default InputGenerico;
