/**
 * Componente Pagination Reutilizable
 *
 * Controles de paginación con números de página, anterior/siguiente
 *
 * @param {Object} pagination - Objeto con información de paginación
 *   { current_page, last_page, total, from, to }
 * @param {Function} onPageChange - Callback cuando cambia la página
 * @param {boolean} showInfo - Mostrar información "Mostrando X a Y de Z" (default: true)
 * @param {string} className - Clases adicionales (opcional)
 */

import React from 'react';

const Pagination = ({
  pagination,
  onPageChange,
  showInfo = true,
  className = ''
}) => {

  // Safety check to prevent destructuring error
  if (!pagination) return null;

  const { current_page, last_page, total, from, to } = pagination;

  // No mostrar paginación si solo hay una página
  if (last_page <= 1) {
    return null;
  }

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= last_page && newPage !== current_page) {
      onPageChange(newPage);
    }
  };

  // Generar array de números de página a mostrar
  const getPageNumbers = () => {
    const pages = [];
    const delta = 2; // Cuántas páginas mostrar alrededor de la actual

    for (let i = 1; i <= last_page; i++) {
      if (
        i === 1 || // Primera página
        i === last_page || // Última página
        (i >= current_page - delta && i <= current_page + delta) // Páginas cercanas
      ) {
        pages.push(i);
      } else if (
        i === current_page - delta - 1 ||
        i === current_page + delta + 1
      ) {
        pages.push('...');
      }
    }

    return pages.filter((page, index, array) => {
      // Eliminar puntos suspensivos duplicados
      return page !== '...' || array[index - 1] !== '...';
    });
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Controles de paginación */}
      <div className="flex items-center gap-3">
        {/* Números de página */}
        <div className="flex gap-1">
          {getPageNumbers().map((page, index) => {
            if (page === '...') {
              return (
                <span
                  key={`ellipsis-${index}`}
                  className="px-2 dark:text-gray-400"
                >
                  ...
                </span>
              );
            }

            return (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`px-2 py-1 rounded transition-colors shadow-lg ${current_page === page
                  ? 'bg-emerald-500 text-white'
                  : 'bg-white dark:bg-slate-700 text-slate-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-600'
                  }`}
              >
                {page}
              </button>
            );
          })}
        </div>
        {showInfo && total > 0 && (
          <div className="dark:bg-green-700 bg-green-500 text-white p-1 rounded flex gap-2 shadow-lg">
            Total
            <span className="bg-white rounded text-green-700 font-bold px-1">{total}</span>
          </div>
        )}
      </div>

      {/* Información de registros */}
    </div>
  );
};

export default Pagination;
