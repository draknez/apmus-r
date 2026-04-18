/**
 * Gestión de Usuarios del Grupo
 *
 * Permite agregar/remover usuarios de un grupo específico.
 */

import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import PageTitle from '../../../components/ui/PageTitle.jsx';
import { gruposApi } from '../services/gruposApi.js';
import { useGrupos } from '../context/GruposContext.jsx';

export default function GrupoUsuarios ({ grupo }) {
  const { volverALista } = useGrupos();

  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const fetchUsuarios = async () => {
    setLoading(true);
    try {
      const data = await gruposApi.getUsuarios(grupo.id);
      setUsuarios(data);
    } catch (error) {
      if (import.meta.env.DEV) console.error('GrupoUsuarios.fetchUsuarios:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (grupo?.id) fetchUsuarios();
  }, [grupo?.id]);

  // Debounce búsqueda
  useEffect(() => {
    if (!searchQuery || searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const data = await gruposApi.buscarUsuarios(grupo.id, searchQuery);
        setSearchResults(data);
      } catch (error) {
        if (import.meta.env.DEV) console.error('GrupoUsuarios.buscarUsuarios:', error);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, grupo?.id]);

  const agregarUsuario = async (userId) => {
    try {
      const response = await gruposApi.agregarUsuario(grupo.id, userId);
      if (response.success) {
        Swal.fire('Éxito', 'Usuario agregado al grupo', 'success');
        fetchUsuarios();
        setSearchQuery('');
        setSearchResults([]);
      }
    } catch (error) {
      Swal.fire('Error', error.message || 'Error al agregar usuario', 'error');
    }
  };

  const removerUsuario = async (userId) => {
    const result = await Swal.fire({
      title: '¿Remover usuario?',
      text: 'El usuario será removido del grupo',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Sí, remover',
      cancelButtonText: 'Cancelar',
    });

    if (!result.isConfirmed) return;

    try {
      await gruposApi.removerUsuario(grupo.id, userId);
      Swal.fire('Removido', 'Usuario removido del grupo', 'success');
      fetchUsuarios();
    } catch (error) {
      Swal.fire('Error', error.message || 'Error al remover usuario', 'error');
    }
  };

  return (
    <div className="p-3 max-w-3xl mx-auto grid grid-cols-1 gap-3">
      <div className="flex items-center gap-3">
        <button
          onClick={volverALista}
          className="bg-slate-300 hover:bg-slate-200 dark:bg-slate-500 dark:hover:bg-slate-300 rounded-full transition-colors flex p-2"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <div>
          <PageTitle>Usuarios del Grupo</PageTitle>
          <p className="text-sm text-slate-500 dark:text-slate-400">{grupo?.nombre}</p>
        </div>
      </div>

      {/* Buscador para agregar usuarios */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-5">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4">
          Agregar Usuario
        </h3>
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre, RUT o email..."
            className="w-full px-4 py-3 pl-10 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400">
            search
          </span>
          {searching && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></span>
          )}
        </div>

        {searchResults.length > 0 && (
          <div className="mt-3 border border-slate-200 dark:border-slate-600 rounded-lg divide-y divide-slate-200 dark:divide-slate-600 max-h-60 overflow-y-auto">
            {searchResults.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-3 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                <div>
                  <p className="font-medium text-slate-800 dark:text-slate-200">{user.name}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {user.rut} • {user.email}
                  </p>
                </div>
                <button
                  onClick={() => agregarUsuario(user.id)}
                  className="p-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white transition-colors flex"
                >
                  <span className="material-symbols-outlined text-base">add</span>
                </button>
              </div>
            ))}
          </div>
        )}

        {searchQuery.length >= 2 && searchResults.length === 0 && !searching && (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 text-center">
            No se encontraron usuarios disponibles
          </p>
        )}
      </div>

      {/* Lista de usuarios actuales */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-5">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined">group</span>
          Miembros ({usuarios.length})
        </h3>

        {loading ? (
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : usuarios.length === 0 ? (
          <p className="text-center text-slate-500 dark:text-slate-400 py-8">
            Este grupo no tiene usuarios asignados
          </p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-600">
            {usuarios.map((user) => (
              <div key={user.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-slate-800 dark:text-slate-200">{user.name}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {user.rut} • {user.email}
                  </p>
                </div>
                <button
                  onClick={() => removerUsuario(user.id)}
                  className="p-2 rounded-lg bg-red-100 hover:bg-red-200 dark:bg-red-900 dark:hover:bg-red-800 text-red-600 dark:text-red-300 transition-colors"
                  title="Remover del grupo"
                >
                  <span className="material-symbols-outlined text-base">person_remove</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
