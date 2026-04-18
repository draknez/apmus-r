
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useMenu } from '../../context/MenuContext';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { menuItems, loading } = useMenu();

  if (loading) {
    return (
      <div className={`bg-white dark:bg-slate-800 flex items-center justify-center transition-all duration-300 ${isOpen ? 'w-64' : 'w-14'}`}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div
      className={`bg-white dark:bg-slate-800 shadow-lg h-full transition-all duration-300 flex flex-col rounded-md ${isOpen ? 'w-64' : 'w-14'}`}
    >


      <nav className="flex-1 overflow-y-auto scrollbar-hide p-2 pt-0 ">
        {/* Toggle Button (Mobile/Desktop) */}
        <div className="p-2 flex justify-center">
          <button onClick={toggleSidebar} className="flex">
            <span className="material-symbols-outlined text-slate-500 dark:text-slate-400 hover:text-emerald-500">
              {isOpen ? 'menu_open' : 'menu'}
            </span>
          </button>
        </div>
        {/* Home Link */}
        <NavLink
          to="/workspace"
          data-tippy-content={!isOpen ? 'Inicio' : null}
          data-tippy-placement="right"
          className={({ isActive }) => `
              flex items-center p-2 rounded-lg transition-colors duration-200
              ${isActive
              ? 'bg-emerald-500 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
            }
            `}
        >

          <span className="material-symbols-outlined text-xl min-w-[24px]">home</span>
          <span className={`ml-3 whitespace-nowrap overflow-hidden transition-all duration-300 ${isOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0'}`}>
            Inicio
          </span>
        </NavLink>


        {/* Dynamic Modules */}
        {menuItems.map((module) => (
          <div key={module.mod_id} className="space-y-1">
            {/* Parent Module Label */}
            {isOpen && (
              <div className="px-2 py-1 text-xs font-semibold text-orange-500 uppercase tracking-wider flex items-center mt-4 mb-2 bg-orange-50 dark:bg-slate-700 rounded-md">
                <span className="material-symbols-outlined text-sm mr-1">{module.mod_ico}</span>
                {module.mod_nombre}
              </div>
            )}

            {/* Collapsed Parent Icon */}
            {!isOpen && (
              <div
                className="flex justify-center py-2 text-orange-500 cursor-help"
                data-tippy-content={module.mod_nombre}
                data-tippy-placement="right"
              >
                <span className="material-symbols-outlined">{module.mod_ico}</span>
              </div>
            )}

            {/* Child Modules */}
            {module.child && module.child.map((subModule) => (
              <NavLink
                key={subModule.mod_id}
                to={`/workspace/${subModule.mod_nom_route}`}
                data-tippy-content={!isOpen ? subModule.mod_nombre : null}
                data-tippy-placement="right"
                className={({ isActive }) => `
                  flex items-center p-2 rounded-lg transition-colors duration-200
                  ${isActive
                    ? 'bg-emerald-500 text-white shadow-md'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }
                `}
              >
                <span className="material-symbols-outlined text-xl min-w-[24px]">
                  {subModule.mod_ico || 'extension'} {/* Fallback icon */}
                </span>
                <span className={`ml-3 whitespace-nowrap overflow-hidden transition-all duration-300 ${isOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0'}`}>
                  {subModule.mod_nombre}
                </span>
              </NavLink>
            ))}
          </div>
        ))}

        {menuItems.length === 0 && !loading && (
          <div className="p-4 text-center text-sm text-gray-400">
            {isOpen ? 'No hay módulos disponibles' : '...'}
          </div>
        )}

      </nav>
    </div>
  );
};

export default Sidebar;
