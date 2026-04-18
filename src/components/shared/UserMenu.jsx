import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function UserMenu() {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  // Cerrar menú al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) return null;

  // Generar iniciales
  const getInitials = (name) => {
    return name
      .split(' ')
      .map(n => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <div className="relative z-50" ref={menuRef}>
      {/* Botón Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 pr-3 rounded-full hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors focus:outline-none "
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white font-bold text-sm shadow-md">
          {getInitials(user.name)}
        </div>
        <div className="hidden md:flex flex-col items-start">
          <span className="text-sm font-semibold text-slate-700 dark:text-gray-200 leading-tight">
            {user.name}
          </span>
          <span className="text-xs text-slate-500 dark:text-gray-400">
            {user.email}
          </span>
        </div>
        <span className="material-symbols-outlined text-slate-500 dark:text-gray-400">
          expand_more
        </span>
      </button>

      {/* Menú Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 py-2 animate-fadeIn origin-top-right">
          {/* Header del Usuario (Visible siempre para mostrar detalles extra) */}
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-800/50 rounded-t-xl">
            <div className="flex items-center gap-1 text-slate-500 dark:text-gray-400 ">
              {/* <span className="material-symbols-outlined text-[14px]">badge</span> */}

              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-white">{user.name}</p>
                <p className="text-xs text-slate-500 dark:text-gray-400 truncate">{user.email}</p>
              </div>
            </div>

            {/* Unidad */}
            {user.unidad && (
              <p className="text-xs text-slate-400 dark:text-gray-500 mt-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">apartment</span>
                {user.unidad}
              </p>
            )}

            {/* Roles */}
            {user.roles && user.roles.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {user.roles.map((role, index) => (
                  <span key={index} className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800">
                    {role}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="py-1">
            <a
              href="#"
              className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">person</span>
              Mi Perfil
            </a>
            <a
              href="#"
              className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">settings</span>
              Configuración
            </a>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-700 my-1"></div>

          <button
            onClick={logout}
            className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-red-600 dark:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
            Cerrar Sesión
          </button>
        </div>
      )}
    </div>
  );
}
