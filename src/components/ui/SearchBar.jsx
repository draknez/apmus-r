import { useState, useEffect, useRef } from 'react';
import Input from './Input';
// import Button from '../../components/ui/Button.jsx';
// import { getAppPrefix } from '../../../../modules/shared/utilidades.js';


/**
 * SearchBar - Componente de búsqueda genérico con debounce
 *
 * @param {string} value - Valor inicial
 * @param {function} onChange - Callback que recibe el valor debounced
 * @param {string} placeholder - Placeholder del input
 * @param {number} delay - Milisegundos de espera para el debounce (default: 300)
 * @param {string} className - Clases adicionales para el contenedor
 */
const SearchBar = ({
  value: initialValue = '',
  onChange,
  placeholder = 'Buscar...',
  delay = 300,
  className = ''
}) => {
  const [inputValue, setInputValue] = useState(initialValue);
  const timerRef = useRef(null);

  // Sincronizar estado interno si el prop cambia
  useEffect(() => {
    setInputValue(initialValue);
  }, [initialValue]);

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    setInputValue(newValue);

    // Cancelar el timer previo
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    // Iniciar nuevo timer para el debounce
    timerRef.current = setTimeout(() => {
      onChange(newValue);
    }, delay);
  };

  // Limpiar timer al desmontar
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <div className={`relative ${className}`}>
      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
        <span className="material-symbols-outlined">search</span>
      </span>
      <Input
        type="text"
        placeholder={placeholder}
        className="pl-10" // Padding extra para icono izq y botón cerrar
        value={inputValue}
        onChange={handleInputChange}
      />
      {inputValue && (
        <button
          onClick={() => {
            setInputValue('');
            onChange('');
          }}
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
        >
          <span className="material-symbols-outlined text-sm">close</span>
        </button>
      )}



    </div>
  );
};

export default SearchBar;
