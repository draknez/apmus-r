import React, { useState } from 'react';

// Componente helper para texto copiable con feedback visual inline
const CopyableText = ({ text, copyValue, disabled = false, className = '' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e) => {
    e.stopPropagation();
    if (disabled) return;

    const valueToCopy = copyValue || text;

    const showSuccess = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 800);
    };

    // Intento 1: API moderna
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(valueToCopy)
        .then(showSuccess)
        .catch(err => {
          fallbackCopy(valueToCopy, showSuccess);
        });
    } else {
      // Intento 2: Fallback
      fallbackCopy(valueToCopy, showSuccess);
    }
  };

  // Función fallback hoisting-friendly
  const fallbackCopy = (text, successCallback) => {
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-9999px";
      textArea.style.top = "0";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      if (successful) successCallback();
    } catch (err) {
      console.error('Error copy fallback', err);
    }
  };

  return (
    <div
      className={`flex items-center gap-2 group ${!disabled ? 'cursor-pointer' : ''} relative ${className}`}
      onClick={handleCopy}
      title={!disabled ? 'Click para copiar' : ''}
    >
      <span className="block truncate text-sky-600 hover:text-sky-800">{text}</span>

      {!disabled && (
        <span className="material-symbols-outlined text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
          content_copy
        </span>
      )}

      {copied && (
        <span className="text-emerald-500 text-xs font-bold animate-pulse absolute right-0 bg-white dark:bg-slate-800 px-1 rounded shadow-sm z-10 border border-emerald-100 dark:border-slate-600">
          ¡Copiado!
        </span>
      )}
    </div>
  );
};

export default CopyableText;
