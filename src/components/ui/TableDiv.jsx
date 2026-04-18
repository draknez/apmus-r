/**
 * Componente TableDiv.jsx
 *
 * Versión refactorizada de Table.jsx usando DIVs y Flexbox en lugar de TABLE HTML.
 * Permite animaciones de entrada/salida (slide-up/fade-out) para las filas.
 * Implementa columnas sticky agrupadas para evitar solapamientos.
 */

import React, { useState, useEffect, useRef } from 'react';

const TableDiv = ({
  columns = [],
  data = [],
  keyField = 'id',
  onRowClick,
  loading = false,
  emptyMessage = 'No hay datos para mostrar',
  className = ''
}) => {
  // Estado interno para manejar la lista visual y permitir animaciones de salida
  const [displayData, setDisplayData] = useState([]);
  const isFirstRender = useRef(true);

  // Sincronizar data externa (props) con estado interno (visual)
  useEffect(() => {
    if (isFirstRender.current) {
      setDisplayData(data.map(item => ({ ...item, _isDeleting: false })));
      isFirstRender.current = false;
      return;
    }

    const currentDataIds = data.map(d => d[keyField]);
    const displayDataIds = displayData.filter(dd => !dd._isDeleting).map(dd => dd[keyField]);

    // Si todos los datos son nuevos (ej: cambio de página), reemplazamos sin animación de salida
    const isFullReplace = data.length > 0 && !data.some(d => displayDataIds.includes(d[keyField]));

    if (isFullReplace) {
      setDisplayData(data.map(item => ({ ...item, _isDeleting: false })));
      return;
    }

    // De lo contrario, manejamos adiciones y eliminaciones parciales
    const deletedItemsIds = displayData
      .filter(dd => !dd._isDeleting && !currentDataIds.includes(dd[keyField]))
      .map(dd => dd[keyField]);

    if (deletedItemsIds.length > 0) {
      // Marcar como eliminando
      setDisplayData(prev => {
        const next = prev.map(item => {
          if (deletedItemsIds.includes(item[keyField])) {
            return { ...item, _isDeleting: true };
          }
          return item;
        });

        // También añadir los items nuevos que no estaban
        const newItems = data.filter(d => !prev.some(p => p[keyField] === d[keyField]));
        return [...next, ...newItems.map(ni => ({ ...ni, _isDeleting: false }))];
      });

      // Limpiar después de la animación
      setTimeout(() => {
        setDisplayData(prev => {
          // Filtrar los que terminaron de eliminarse y asegurar que tenemos la data más fresca
          const filtered = prev.filter(item => !deletedItemsIds.includes(item[keyField]));
          // Sincronizar con la data real por si hubo cambios mientras animaba
          return data.map(d => {
            const existing = filtered.find(f => f[keyField] === d[keyField]);
            return existing || { ...d, _isDeleting: false };
          });
        });
      }, 500);
    } else {
      // Solo hay adiciones o actualizaciones
      setDisplayData(data.map(item => ({ ...item, _isDeleting: false })));
    }

  }, [data, keyField]);

  if (!displayData || displayData.length === 0) {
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

  // Estilo base
  const rowBaseClass = "flex border-b border-slate-200 dark:border-slate-600 transition-all duration-300";
  const cellBaseClass = "flex-1 py-1 px-4 flex items-center justify-center shrink-0 text-center";
  const headerBaseClass = "bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 font-bold text-center";

  // Agrupar columnas
  const leftStickyCols = columns.filter(c => c.sticky === 'left');
  const rightStickyCols = columns.filter(c => c.sticky === 'right');
  const centerCols = columns.filter(c => !c.sticky);

  // Helper para renderizar grupos de celdas
  const renderCellGroup = (cols, row, rowIndex, isHeader = false) => {
    return cols.map((column, colIndex) => {
      const value = isHeader
        ? column.label
        : (column.accessor ? column.accessor(row) : row[column.key]);

      const key = isHeader ? column.key : `${row[keyField]}-${column.key}`;

      // Determinar clases de la celda
      let finalCellClass = `${cellBaseClass} ${column.className || column.cellClassName || column.headerClassName || ''}`;

      // Si es una columna central, aseguramos que tenga un ancho mínimo para forzar scroll horizontal si es necesario
      if (!column.sticky && !finalCellClass.includes('w-')) {
        finalCellClass += ' min-w-[150px]';
      }

      return (
        <div key={key} className={finalCellClass}>
          {isHeader || !column.render ? value : column.render(value, row)}
        </div>
      );
    });
  };

  return (
    <div className={`overflow-x-auto shadow-lg rounded-lg m-0 relative scrollbar ${className}`}>
      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/40 dark:bg-slate-800/40 backdrop-blur-[1px] transition-opacity duration-300">
          <div className="flex flex-col items-center gap-2 p-4 bg-white dark:bg-slate-700 rounded-xl shadow-xl border border-slate-200 dark:border-slate-600">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-sm font-medium text-slate-600 dark:text-slate-200">Cargando...</span>
          </div>
        </div>
      )}

      {/* Contenedor con min-width... */}
      <div className="min-w-max bg-white dark:bg-slate-800 inline-block align-middle w-full">

        {/* HEADER */}
        <div className="flex bg-slate-100 text-slate-600 dark:text-slate-100 dark:bg-slate-700 border-b border-slate-200 dark:border-slate-600">

          {/* Left Sticky Header Group */}
          {leftStickyCols.length > 0 && (
            <div className={`sticky left-0 z-30 flex ${headerBaseClass} shadow-[1px_0_0_0_rgba(0,0,0,0.1)]`}>
              {renderCellGroup(leftStickyCols, null, null, true)}
            </div>
          )}

          {/* Center Header Group */}
          <div className="flex flex-1">
            {renderCellGroup(centerCols, null, null, true)}
          </div>

          {/* Right Sticky Header Group */}
          {rightStickyCols.length > 0 && (
            <div className={`sticky right-0 z-30 flex ${headerBaseClass} shadow-[-1px_0_0_0_rgba(0,0,0,0.1)]`}>
              {renderCellGroup(rightStickyCols, null, null, true)}
            </div>
          )}
        </div>

        {/* BODY */}
        {displayData.map((row, rowIndex) => {
          const isDeleting = row._isDeleting;

          // Clases de animación
          const animationClass = isDeleting
            ? 'opacity-0 max-h-0 py-0 border-none pointer-events-none scale-95 origin-top'
            : 'opacity-100 max-h-[200px] scale-100';

          const zebraClass = rowIndex % 2 === 0 ? 'bg-white dark:bg-slate-800' : 'bg-white dark:bg-slate-800';
          const hoverClass = !isDeleting && onRowClick ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700' : '';

          return (
            <div
              key={row[keyField]}
              onClick={() => !isDeleting && onRowClick && onRowClick(row)}
              className={`${rowBaseClass} ${animationClass} ${zebraClass} ${hoverClass}`}
            >
              {/* Left Sticky Body Group */}
              {leftStickyCols.length > 0 && (
                <div className={`sticky left-0 z-20 flex bg-inherit shadow-[1px_0_0_0_rgba(0,0,0,0.05)]`}>
                  {renderCellGroup(leftStickyCols, row, rowIndex)}
                </div>
              )}

              {/* Center Body Group */}
              <div className="flex flex-1 bg-inherit text-slate-600 dark:text-slate-100">
                {renderCellGroup(centerCols, row, rowIndex)}
              </div>

              {/* Right Sticky Body Group */}
              {rightStickyCols.length > 0 && (
                <div className={`sticky right-0 z-20 flex bg-inherit shadow-[-1px_0_0_0_rgba(0,0,0,0.05)]`}>
                  {renderCellGroup(rightStickyCols, row, rowIndex)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TableDiv;
