import React from 'react';

function InputObs({ type = "text", placeholder, name, id, required = false, ...props }) {
    return (
        <input
            id={id}
            type={type}
            name={name}
            placeholder={placeholder}
            required={required}
            className="w-full dark:text-white dark:bg-slate-800 border-[1px] border-slate-300 dark:border-slate-900 rounded p-2 outline-none"
            {...props}
        />
    );
}

export default InputObs;
