import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import A11yMenu from './A11yMenu';
import UserMenu from './UserMenu';
import { useAuth } from '../../context/AuthContext';
import { getAppPrefix } from '../../api/api';

export default function Header() {
  const { isAuthenticated, login } = useAuth();
  const location = useLocation();

  // Función helper para estilo activo
  const isActive = (path) => location.pathname.startsWith(path);

  // Detectar si es la página de inicio pública (PS)
  const isHomePage = location.pathname === '/';

  return (
    <div className="grid grid-cols-5 px-3 py-2 gap-3 shadow-md rounded-md bg-white dark:bg-slate-800 items-center">
      {/* 1. Logo (Alineado a la izquierda) */}
      <div className="flex items-center gap-2">
        <img
          src={`${getAppPrefix()}/images/logo.png`}
          alt="Logo APMUS"
          className="h-5"
        />
        <a href="/">
          <div
            className="logoEB text-xl font-bold text-from-teal-400 bg-gradient-to-r from-emerald-500 to-emerald-600 inline-block text-transparent bg-clip-text drop-shadow-[0_1px_0.5px_rgba(50,99,100,0.5)]">
            ap<b className="text-orange-400">m</b>us
          </div>
        </a>

        {/* A11y Menu */}
        <div className="ml-4">
          <A11yMenu />
        </div>
      </div>

      {/* 2. Título del Módulo (Centrado o expandido) */}
      <div className="col-span-3">
        {isHomePage && (
          <h1 className="text-xl font-bold text-gray-700 dark:text-gray-200 tracking-wide uppercase text-center">
            Plataforma de Sistemas
          </h1>
        )}
      </div>

      {/* 3. Menú Usuario / Login (Alineado a la derecha) */}
      <div className="flex justify-end">
        {isAuthenticated ? (
          <div className="flex items-center gap-3">
            {/* Navegación Bidireccional: Workspace <-> Home */}
            {(isActive('/workspace') || isActive('/backnd')) ? (
              <Link
                to="/"
                className="flex items-center gap-1 font-medium text-sm text-orange-500 hover:text-orange-600 dark:text-gray-400 dark:hover:text-orange-400 transition-colors group"
                title="Volver al Inicio"
              >
                <span className="material-symbols-outlined group-hover:text-orange-600 dark:group-hover:text-orange-300 transition-colors">dashboard_2</span>
                <span className="hidden xl:inline">PS</span>
              </Link>
            ) : (
              <Link
                to="/workspace"
                className="flex items-center gap-1 font-medium text-sm text-emerald-500 hover:text-emerald-600 dark:text-gray-400 dark:hover:text-emerald-400 transition-colors group"
                title="Ir a Workspace"
              >
                <span className="material-symbols-outlined group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors">deployed_code</span>
                <span className="hidden xl:inline">Workspace</span>
              </Link>
            )}
            <div className="h-6 w-px bg-slate-200 dark:bg-slate-700"></div>
            <UserMenu />
          </div>
        ) : (
          <Link
            to="/login"
            className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium rounded-md shadow transition-colors duration-200 items-center flex gap-2 w-[100px] justify-center dark:bg-emerald-700 dark:hover:bg-emerald-600 py-1"
          >
            <span className="material-symbols-outlined text-base">login</span>
            Acceder
          </Link>
        )}
      </div>
    </div>
  );
}
