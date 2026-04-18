import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { enlacesApi } from '../services/enlacesApi';
import { useEnlaces } from '../hooks/useEnlaces';
import TableDiv from '../../../components/ui/TableDiv';
import Pagination from '../../../components/ui/Pagination';
import PageTitle from '../../../components/ui/PageTitle';
import SearchBar from '../../../components/ui/SearchBar';
import Checkbox from '../../../components/shared/inputs/Checkbox';
import Swal from 'sweetalert2';

/** Parsea enl_icon que puede ser string o JSON heredado de subirArch */
const parseIconFilename = (val) => {
  if (!val) return null;
  if (typeof val === 'object') return val.arch_nombre_auto ?? null;
  try {
    const parsed = JSON.parse(val);
    if (parsed && parsed.arch_nombre_auto) return parsed.arch_nombre_auto;
  } catch { }
  return val;
};

const EnlacesList = () => {
  const navigate = useNavigate();
  const { enlaces, setEnlaces, loading, pagination, fetchEnlaces } = useEnlaces();
  const [searchTerm, setSearchTerm] = useState('');
  const [showInactive, setShowInactive] = useState(false);

  useEffect(() => {
    fetchEnlaces(1, searchTerm, showInactive).catch(() =>
      Swal.fire('Error', 'No se pudieron cargar los enlaces.', 'error')
    );
  }, [searchTerm, showInactive, fetchEnlaces]);

  const handlePageChange = (page) =>
    fetchEnlaces(page, searchTerm, showInactive).catch(() =>
      Swal.fire('Error', 'No se pudieron cargar los enlaces.', 'error')
    );

  const handleToggleState = async (enl) => {
    try {
      await enlacesApi.toggleState(enl.enl_id, enl.enl_estado);
      setEnlaces(prev =>
        prev.map(e => e.enl_id === enl.enl_id ? { ...e, enl_estado: enl.enl_estado ? 0 : 1 } : e)
      );
    } catch {
      Swal.fire('Error', 'No se pudo cambiar el estado.', 'error');
    }
  };

  const handleDelete = async (enl) => {
    const result = await Swal.fire({
      title: '¿Eliminar enlace?',
      text: `Se eliminará "${enl.enl_nombre}" permanentemente.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#ef4444',
      reverseButtons: true,
    });
    if (!result.isConfirmed) return;
    try {
      await enlacesApi.destroy(enl.enl_id);
      Swal.fire({ title: '¡Eliminado!', icon: 'success', timer: 1500, showConfirmButton: false });
      fetchEnlaces(pagination.current_page, searchTerm);
    } catch {
      Swal.fire('Error', 'No se pudo eliminar el enlace.', 'error');
    }
  };

  const columns = [
    {
      label: 'Icono',
      key: 'enl_icon',
      className: 'w-16',
      render: (val, row) => val ? (
        <img src={`${window.APMUS.urlbase}/images/img_enlace/${parseIconFilename(val)}`} alt={row.enl_nombre} className="w-9 h-9 object-contain rounded mx-auto" />
      ) : (
        <div className="w-9 h-9 rounded bg-slate-200 dark:bg-slate-600 flex items-center justify-center mx-auto">
          <span className="material-symbols-outlined text-slate-400" style={{ fontSize: '18px' }}>link</span>
        </div>
      ),
    },
    {
      label: 'Nombre / Categoría',
      key: 'enl_nombre',
      className: 'min-w-[180px]',
      render: (val, row) => (
        <div>
          <div className="font-semibold text-slate-800 dark:text-white">{val}</div>
          <div className="text-xs text-sky-500 font-medium uppercase tracking-wider">{row.cen_nombre}</div>
          <div className="text-xs text-slate-400 truncate max-w-xs">{row.enl_url}</div>
        </div>
      ),
    },
    {
      label: 'Estado',
      key: 'enl_estado',
      className: 'w-28',
      render: (val, row) => (
        <button
          onClick={() => handleToggleState(row)}
          className={`px-2 py-1 rounded text-xs font-bold transition-colors flex items-center gap-1 mx-auto ${val ? 'bg-emerald-400 hover:bg-emerald-500 text-white' : 'bg-slate-400 hover:bg-slate-500 text-white'
            }`}
          title={val ? 'Desactivar' : 'Activar'}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '14px', transform: val ? 'scaleX(1)' : 'scaleX(-1)' }}>
            toggle_on
          </span>
          {val ? 'Activo' : 'Inactivo'}
        </button>
      ),
    },
    {
      label: 'Opciones',
      key: 'actions',
      className: 'w-32',
      sticky: 'right',
      render: (_, row) => (
        <div className="flex gap-1 justify-center">
          <a
            href={row.enl_url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1 rounded bg-indigo-400 hover:bg-indigo-500 text-white flex"
            title="Visitar enlace"
          >
            <span className="material-symbols-outlined">open_in_new</span>
          </a>
          <button
            onClick={() => navigate(`edit/${row.enl_id}`)}
            className="p-1 rounded bg-sky-400 hover:bg-sky-500 text-white flex"
            title="Editar"
          >
            <span className="material-symbols-outlined">edit_note</span>
          </button>
          <button
            onClick={() => handleDelete(row)}
            className="p-1 rounded bg-red-400 hover:bg-red-500 text-white flex"
            title="Eliminar"
          >
            <span className="material-symbols-outlined">delete</span>
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3">
      <div className="text-slate-600 dark:text-slate-300">
        <PageTitle>Gestión de Enlaces</PageTitle>
        <p>Cree y administre los enlaces de acceso rápido de su unidad.</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-md shadow-sm p-2 font-baloo">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <SearchBar
            value={searchTerm}
            onChange={(val) => setSearchTerm(val)}
            placeholder="Buscar por nombre, categoría o URL..."
            className="flex-1 max-w-md"
          />
          <Checkbox
            checked={showInactive}
            onChange={(e) => setShowInactive(e.target.checked)}
            label="Solo inactivos"
          />
          <div className="flex items-center gap-2 md:ml-auto">
            <button
              onClick={() => navigate('sort')}
              className="bg-amber-500 hover:bg-amber-600 text-white p-2 rounded-md flex items-center transition-colors shadow-sm"
            >
              <span className="material-symbols-outlined mr-1">swap_vert</span>
              Ordenar
            </button>
            <button
              onClick={() => navigate('create')}
              className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-md flex items-center transition-colors shadow-sm"
            >
              <span className="material-symbols-outlined mr-1">add_link</span>
              Nuevo Enlace
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-md shadow-sm overflow-hidden">
        <TableDiv
          columns={columns}
          data={enlaces}
          keyField="enl_id"
          loading={loading}
          emptyMessage="No se encontraron enlaces."
        />
      </div>

      <Pagination
        pagination={pagination}
        onPageChange={handlePageChange}
      />
    </div>
  );
};

export default EnlacesList;
