/**
 * ========================================================================
 * GRUPOS - Contenedor Principal del Módulo
 * ========================================================================
 *
 * Orquestador del módulo de Grupos.
 * Proporciona Context API con estado compartido y acciones CRUD.
 * Navegación interna por estado `vista` (sin React Router).
 */

import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';

import { GruposContext } from './context/GruposContext.jsx';
import { gruposApi } from './services/gruposApi.js';
import { useGruposList } from './hooks/useGruposList.js';

import ListGrupos from './pages/ListGrupos.jsx';
import FormGrupo from './pages/FormGrupo.jsx';
import GrupoUsuarios from './pages/GrupoUsuarios.jsx';

// ========================================================================
// COMPONENTE PRINCIPAL
// ========================================================================
export default function GruposApp ({
  moduloContexto = null,
  ...props
}) {
  const { grupos, loading, fetchGrupos } = useGruposList();
  const [grupoSeleccionado, setGrupoSeleccionado] = useState(null);
  const [vista, setVista] = useState('lista'); // 'lista' | 'crear' | 'editar' | 'usuarios'

  useEffect(() => {
    fetchGrupos(moduloContexto).catch(() =>
      Swal.fire('Error', 'No se pudieron cargar los grupos', 'error')
    );
  }, [moduloContexto]);

  // ======================================================================
  // ACCIONES CRUD
  // ======================================================================
  const crearGrupo = async (data) => {
    const response = await gruposApi.store(data);
    if (response.success) {
      Swal.fire('Éxito', 'Grupo creado correctamente', 'success');
      fetchGrupos(moduloContexto);
      setVista('lista');
    }
    return response;
  };

  const actualizarGrupo = async (id, data) => {
    const response = await gruposApi.update(id, data);
    if (response.success) {
      Swal.fire('Éxito', 'Grupo actualizado correctamente', 'success');
      fetchGrupos(moduloContexto);
      setVista('lista');
      setGrupoSeleccionado(null);
    }
    return response;
  };

  const eliminarGrupo = async (id) => {
    const result = await Swal.fire({
      title: '¿Eliminar grupo?',
      text: 'Esta acción no se puede deshacer',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (!result.isConfirmed) return;

    try {
      await gruposApi.destroy(id);
      Swal.fire('Eliminado', 'Grupo eliminado correctamente', 'success');
      fetchGrupos(moduloContexto);
    } catch (error) {
      Swal.fire('Error', error.message || 'Error al eliminar grupo', 'error');
    }
  };

  // ======================================================================
  // NAVEGACIÓN INTERNA
  // ======================================================================
  const abrirCrear = () => { setGrupoSeleccionado(null); setVista('crear'); };
  const abrirEditar = (grupo) => { setGrupoSeleccionado(grupo); setVista('editar'); };
  const abrirUsuarios = (grupo) => { setGrupoSeleccionado(grupo); setVista('usuarios'); };
  const volverALista = () => {
    setGrupoSeleccionado(null);
    setVista('lista');
    fetchGrupos(moduloContexto);
  };

  // ======================================================================
  // CONTEXT VALUE
  // ======================================================================
  const contextValue = {
    grupos,
    loading,
    grupoSeleccionado,
    vista,
    fetchGrupos: () => fetchGrupos(moduloContexto),
    crearGrupo,
    actualizarGrupo,
    eliminarGrupo,
    abrirCrear,
    abrirEditar,
    abrirUsuarios,
    volverALista,
    moduloContexto,
  };

  // ======================================================================
  // RENDER
  // ======================================================================
  return (
    <GruposContext.Provider value={contextValue}>
      <div className="grupos-module">
        {vista === 'lista' && <ListGrupos />}
        {vista === 'crear' && <FormGrupo />}
        {vista === 'editar' && <FormGrupo grupo={grupoSeleccionado} />}
        {vista === 'usuarios' && <GrupoUsuarios grupo={grupoSeleccionado} />}
      </div>
    </GruposContext.Provider>
  );
}
