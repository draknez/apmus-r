/**
 * Componente Table Reutilizable
 *
 * Tabla responsiva con soporte para dark mode, hover, y personalización completa
 *
 * @param {Array} columns - Array de objetos con la configuración de columnas
 *   [{
 *     key: 'id',
 *     label: 'ID',
 *     render: (value, row) => value,
 *     sticky: 'left' | 'right' // Opcional: fija la columna a la izquierda o derecha
 *   }]
 * @param {Array} data - Array de objetos con los datos a mostrar
 * @param {string} keyField - Campo que se usará como key en las filas (default: 'id')
 * @param {Function} onRowClick - Callback cuando se hace click en una fila (opcional)
 * @param {boolean} loading - Estado de carga (opcional)
 * @param {string} emptyMessage - Mensaje cuando no hay datos (opcional)
 * @param {string} className - Clases adicionales para el contenedor (opcional)
 */

import React from 'react';

const Table = ({
  columns = [],
  data = [],
  keyField = 'id',
  onRowClick,
  loading = false,
  emptyMessage = 'No hay datos para mostrar',
  className = ''
}) => {

  // if (loading) {
  //   return (
  //     <div className="text-center p-8">
  //       <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
  //       <p className="mt-2 text-gray-600 dark:text-gray-400">Cargando...</p>
  //     </div>
  //   );
  // }

  if (!data || data.length === 0) {
    return (
      <div className="text-center p-8 bg-gray-50 dark:bg-slate-800 rounded-lg grid gap-4 justify-center items-center shadow-md">
        <div>
          <span className='material-symbols-outlined bg-slate-300 dark:bg-slate-600 dark:text-slate-800 rounded-full p-6 text-slate-500 shadow-xl'>
            search_off
          </span>
        </div>
        <p className="text-gray-600 dark:text-gray-400">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={`overflow-x-auto shadow-lg rounded-lg m-0${className}`}>
      <table className="min-w-full bg-white dark:bg-slate-800 ">
        <thead>
          <tr>
            {columns.map((column, index) => {
              // Generar clase sticky según la propiedad de la columna
              let stickyClass = '';
              if (column.sticky === 'left') {
                stickyClass = 'sticky left-0 z-10 bg-slate-200 dark:bg-slate-800';
              } else if (column.sticky === 'right') {
                stickyClass = 'sticky right-0 z-10 bg-slate-200 dark:bg-slate-800';
              }

              return (
                <th
                  key={column.key}
                  className={`px-2 py-1 border-b dark:border-slate-600 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 text-center ${stickyClass} ${column.className || column.headerClassName || ''}`}
                >
                  {column.label}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr
              key={row[keyField]}
              onClick={() => onRowClick && onRowClick(row)}
              className={`group hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors ${onRowClick ? 'cursor-pointer' : ''}`}
            >
              {columns.map((column, colIndex) => {
                const value = column.accessor
                  ? column.accessor(row)
                  : row[column.key];

                const isLastRow = rowIndex === data.length - 1;

                // Generar clase sticky según la propiedad de la columna
                let stickyClass = '';
                if (column.sticky === 'left') {
                  stickyClass = 'sticky left-0 z-10 bg-white dark:bg-slate-800 group-hover:bg-gray-50 dark:group-hover:bg-slate-700';
                } else if (column.sticky === 'right') {
                  stickyClass = 'sticky right-0 z-10 bg-slate-100 dark:bg-slate-700 group-hover:bg-gray-50 dark:group-hover:bg-slate-700';
                }

                return (
                  <td
                    key={`${row[keyField]}-${column.key}`}
                    className={`py-2 px-4 ${isLastRow ? '' : 'border-b dark:border-slate-600'} text-slate-500 dark:text-gray-300 text-center ${stickyClass} ${column.className || column.cellClassName || ''}`}
                  >
                    {column.render ? column.render(value, row) : value}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div >
  );
};

export default Table;
