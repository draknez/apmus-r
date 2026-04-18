import React, { useState, useRef, useEffect } from 'react';

function SearchableDropdown ({ options = [], value, onChange, placeholder = "Seleccionar...", name }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [expandedGroups, setExpandedGroups] = useState({});
  const dropdownRef = useRef(null);

  // Toggle grupo expandido/colapsado
  const toggleGroup = (groupName) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupName]: !prev[groupName]
    }));
  };

  // Cerrar dropdown al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtrar opciones según búsqueda
  const filteredOptions = options.filter(opt => {
    const searchLower = search.toLowerCase();
    return (
      opt.cmaList_glosa?.toLowerCase().includes(searchLower) ||
      String(opt.cmaList_cod ?? '').toLowerCase().includes(searchLower) ||
      String(opt.cmaList_codAd ?? '').toLowerCase().includes(searchLower) ||
      opt.cmaList_glosaGroup?.toLowerCase().includes(searchLower)
    );
  });

  // Agrupar opciones por cmaList_glosaGroup
  const groupedOptions = filteredOptions.reduce((acc, opt) => {
    const group = opt.cmaList_glosaGroup || 'Sin grupo';
    if (!acc[group]) {
      acc[group] = [];
    }
    acc[group].push(opt);
    return acc;
  }, {});

  // Obtener el item seleccionado (solo si value tiene un valor válido)
  const selectedItem = value != null && value !== '' ? options.find(opt => opt.cmaList_cod == value) : null;

  const handleSelect = (item) => {
    onChange(item.cmaList_cod);
    setIsOpen(false);
    setSearch('');
  };

  return (
    <div ref={dropdownRef} className="relative w-full">
      {/* Botón principal */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 py-2 text-left bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 flex justify-between items-start"
      >
        {selectedItem ? (
          <div className="dark:text-slate-200">
            <div className="text-sm font-medium">{selectedItem.cmaList_glosa}</div>
            <div className="text-sm text-slate-500 dark:text-slate-400">
              <span className="font-semibold">{selectedItem.cmaList_cod}</span>
              {selectedItem.cmaList_codAd && <> - <span className="font-semibold">{selectedItem.cmaList_codAd}</span></>}
              {selectedItem.cmaList_type && <> / <span className="font-semibold">{selectedItem.cmaList_type}</span></>}
            </div>
          </div>
        ) : (
          <span className="text-sm dark:text-slate-200">{placeholder}</span>
        )}
        <span className="material-symbols-outlined text-slate-500 dark:text-slate-400 mt-1">
          {isOpen ? 'expand_less' : 'expand_more'}
        </span>
      </button>

      {/* Dropdown menu */}
      {isOpen && (
        <div className="absolute z-50 w-[400px] h-[300px] scrollbar overflow-y-auto mt-1 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-lg">
          {/* Barra de búsqueda */}
          <div className="p-2 border-b border-slate-200 dark:border-slate-600 sticky top-0 bg-white dark:bg-slate-700 z-10">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              placeholder="Buscar..."
              className="w-full px-3 py-1 text-sm border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-slate-800 dark:text-slate-200"
              autoFocus
            />
          </div>

          {/* Lista de opciones agrupadas */}
          <div className="overflow-y-auto max-h-[320px] scrollbar-thin scrollbar-thumb-slate-400 dark:scrollbar-thumb-slate-500 scrollbar-track-transparent">
            {Object.keys(groupedOptions).length > 0 ? (
              Object.entries(groupedOptions).map(([groupName, items]) => (
                <div key={groupName}>
                  {/* Encabezado del grupo - clickeable */}
                  <button
                    type="button"
                    onClick={() => toggleGroup(groupName)}
                    className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-600 flex items-center justify-between hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                      {groupName}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400">({items.length})</span>
                      <span className="material-symbols-outlined text-slate-500 dark:text-slate-400 text-sm">
                        {expandedGroups[groupName] ? 'expand_less' : 'expand_more'}
                      </span>
                    </div>
                  </button>
                  {/* Items del grupo - solo si está expandido */}
                  {expandedGroups[groupName] && items.map((item, index) => (
                    <button
                      key={item.cmaList_cod ?? `item-${index}`}
                      type="button"
                      onClick={() => handleSelect(item)}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors border-l-2 border-emerald-500 ml-2"
                    >
                      <div className="dark:text-slate-200">
                        <div className="font-medium">{item.cmaList_glosa}</div>
                        <div className="text-sm text-slate-500 dark:text-slate-400">
                          Cód: <span className="font-semibold">{item.cmaList_cod}</span>
                          {item.cmaList_codAd && <> | Cód. Ad: <span className="font-semibold">{item.cmaList_codAd}</span></>}
                          {item.cmaList_type && <> | Tipo: <span className="font-semibold">{item.cmaList_type}</span></>}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ))
            ) : (
              <div className="px-3 py-4 text-sm text-center text-slate-500 dark:text-slate-400">
                No se encontraron resultados
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default SearchableDropdown;
