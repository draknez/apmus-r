import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usersApi } from '../services/usersApi';
import { useUsers } from '../hooks/useUsers';
import Table from '../../../components/ui/TableDiv';
import Pagination from '../../../components/ui/Pagination';
import PageTitle from '../../../components/ui/PageTitle';
import SearchBar from '../../../components/ui/SearchBar';
import Checkbox from '../../../components/shared/inputs/Checkbox';
import CopyableText from '../../../components/shared/CopyableText';
import { useAuth } from '../../../context/AuthContext';
import Swal from 'sweetalert2';

import UserMobileCard from '../components/UserMobileCard';

const UsersList = () => {
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const { users, setUsers, loading, pagination, fetchUsers } = useUsers();
  const [searchTerm, setSearchTerm] = useState('');
  const [showInactive, setShowInactive] = useState(false);

  useEffect(() => {
    fetchUsers(1, searchTerm, showInactive);
  }, [showInactive, searchTerm, fetchUsers]);

  const handlePageChange = (page) => {
    fetchUsers(page, searchTerm, showInactive);
  };

  const handleToggleCap = async (user) => {
    try {
      const response = await usersApi.toggleStateCap(user.id, user.usr_cap);
      if (response) {
        setUsers(users.map(u => u.id === user.id ? { ...u, usr_cap: response.state } : u));
      }
    } catch (error) {
      console.error('Error toggling training state:', error);
    }
  };

  const handleToggleState = async (user) => {
    const isActive = user.usr_estado === 1;
    const actionVerb = isActive ? 'desactivar' : 'activar';
    const confirmColor = isActive ? '#ef4444' : '#10b981';

    const result = await Swal.fire({
      title: `¿${actionVerb.charAt(0).toUpperCase() + actionVerb.slice(1)} usuario?`,
      text: `¿Estás seguro de que deseas ${actionVerb} a este funcionario?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: `Sí, ${actionVerb}`,
      cancelButtonText: 'Cancelar',
      confirmButtonColor: confirmColor,
      reverseButtons: true
    });

    if (result.isConfirmed) {
      try {
        const response = await usersApi.toggleState(user.id, user.usr_estado);
        if (response) {
          // Si no estamos viendo inactivos y desactivamos, remover de la lista
          if (!showInactive && response.state === 0) {
            setUsers(users.filter(u => u.id !== user.id));
          } else {
            setUsers(users.map(u => u.id === user.id ? { ...u, usr_estado: response.state } : u));
          }
          const newStateText = response.state === 1 ? 'activado' : 'desactivado';
          Swal.fire({
            title: `¡Usuario ${newStateText}!`,
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          });
        }
      } catch (error) {
        console.error('Error toggling user state:', error);
        Swal.fire('Error', 'No se pudo cambiar el estado del usuario.', 'error');
      }
    }
  };

  const handleUnlink = async (user) => {
    const result = await Swal.fire({
      title: '¿Desvincular usuario?',
      text: '¿Estás seguro de que deseas desvincular al usuario de la unidad?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, desvincular',
      cancelButtonText: 'Cancelar',
      reverseButtons: true
    });

    if (result.isConfirmed) {
      try {
        await usersApi.unlinkUnit(user.id);
        Swal.fire('¡Desvinculado!', 'El usuario ha sido desvinculado con éxito.', 'success');
        fetchUsers(pagination.current_page, searchTerm, showInactive);
      } catch (error) {
        Swal.fire('Error', error.message || 'No se pudo desvincular al usuario', 'error');
      }
    }
  };

  const handleDelete = async (user) => {
    const result = await Swal.fire({
      title: '¿Eliminar definitivamente?',
      html: '<p class="text-red-500 font-bold">⚠️ ESTO NO SE PUEDE DESHACER</p>',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, ELIMINAR',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#ef4444',
      reverseButtons: true
    });

    if (result.isConfirmed) {
      try {
        await usersApi.destroy(user.id);
        Swal.fire('¡Eliminado!', 'El registro ha sido eliminado.', 'success');
        fetchUsers(pagination.current_page, searchTerm, showInactive);
      } catch (error) {
        Swal.fire('Error', error.message || 'No se pudo eliminar el usuario', 'error');
      }
    }
  };

  // Función unificada para verificar roles (soporta array de strings o de objetos)
  const hasRole = (roleName) => {
    return currentUser?.roles?.some(r => (typeof r === 'string' ? r : r.rl_nombre) === roleName);
  };

  const columns = [
    // {
    //   label: 'CAP.',
    //   key: 'usr_cap',
    //   className: 'w-20',
    //   sticky: 'left',
    //   hidden: !hasRole('Sa'),
    //   render: (value, row) => (
    //     <button
    //       onClick={() => handleToggleCap(row)}
    //       className={`flex items-center justify-center p-1 rounded-full transition-colors ${value === 1 ? 'bg-emerald-500 text-white' : 'bg-slate-300 text-slate-100'}`}
    //       title={value === 1 ? 'Quitar marca' : 'Marcar capacitación realizada'}
    //     >
    //       <span className="material-symbols-outlined" style={{ transform: value === 1 ? 'scaleX(1)' : 'scaleX(-1)' }}>
    //         toggle_on
    //       </span>
    //     </button>
    //   )
    // },
    {
      label: 'RUT', key: 'rut', className: 'w-32'
    },
    { label: 'Nombre', key: 'name', className: 'w-32' },
    { label: 'A. Paterno', key: 'last_name', className: 'w-32' },
    { label: 'A. Materno', key: 'sec_last_name', className: 'w-32' },
    {
      label: 'Correo',
      key: 'email',
      className: 'min-w-[200px] max-w-[250px] text-sm',
      render: (val) => <CopyableText text={val} />
    },
    {
      label: 'Anexo',
      key: 'anexo',
      className: 'w-24',
      render: (val, row) => row.anexos?.[0]?.anx_nro || 'Sin anexo'
    },
    {
      label: 'Unidad',
      key: 'unidad',
      className: 'min-w-[250px] max-w-[350px] text-sm',
      render: (val, row) => (
        <CopyableText
          text={row.unidades?.uni_nombre || 'Sin unidad'}
          copyValue={row.unidades?.uni_nombre}
          disabled={!row.unidades?.uni_nombre}
        />
      )
    },
    {
      label: 'ROL',
      key: 'roles',
      className: 'w-32',
      render: (val, row) => {
        let rolesToShow = row.roles_us || [];
        if (rolesToShow.length > 1) {
          rolesToShow = rolesToShow.filter(r => r.rl_nombre !== 'Func');
        }
        return (
          <div className="flex flex-wrap gap-1 justify-center">
            {rolesToShow.map((r, idx) => {
              let colorClasses = 'bg-slate-400';
              if (r.pivot?.ru_principal) {
                if (r.rl_nombre === 'Sa') colorClasses = 'bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-600 text-slate-800';
                else if (r.rl_nombre === 'Admin') colorClasses = 'bg-emerald-500';
                else if (r.rl_nombre === 'Func') colorClasses = 'bg-sky-500';
              } else {
                if (r.rl_nombre === 'Tec') colorClasses = 'bg-indigo-500';
                else if (r.rl_nombre === 'Jefe') colorClasses = 'bg-purple-500';
              }
              return (
                <span key={`${r.rl_id}-${idx}`} className={`${colorClasses} text-white px-2 py-0.5 rounded font-size-10 font-bold uppercase`}>
                  {r.rl_nombre}
                </span>
              );
            })}
          </div>
        );
      }
    },
    {
      label: 'Opciones',
      key: 'actions',
      className: 'w-44',
      sticky: 'right',
      render: (value, row) => {
        const isSa = hasRole('Sa');
        const isAdmin = hasRole('Admin');
        const targetIsSa = row.roles_us?.some(r => r.rl_nombre === 'Sa');

        if (!isSa && (isAdmin && targetIsSa)) return null;

        return (
          <div className="flex gap-1 justify-center">
            {isSa && (
              <button
                onClick={() => handleToggleState(row)}
                className={`p-1 rounded text-white flex ${row.usr_estado === 1 ? 'bg-emerald-400 hover:bg-emerald-500' : 'bg-slate-400 hover:bg-slate-500'}`}
                title={row.usr_estado === 1 ? 'Desactivar' : 'Activar'}
              >
                <span className="material-symbols-outlined" style={{ transform: row.usr_estado === 1 ? 'scaleX(1)' : 'scaleX(-1)' }}>
                  toggle_on
                </span>
              </button>
            )}
            <button
              onClick={() => navigate(`edit/${row.id}`)}
              className="p-1 rounded bg-sky-400 hover:bg-sky-300 text-white flex"
              title="Editar"
            >
              <span className="material-symbols-outlined">edit_note</span>
            </button>
            <button
              onClick={() => handleUnlink(row)}
              className="p-1 rounded bg-slate-400 hover:bg-slate-300 text-white flex"
              title="Desvincular de unidad"
            >
              <span className="material-symbols-outlined">no_accounts</span>
            </button>
            {isSa && currentUser.id == 1 && (
              <button
                onClick={() => handleDelete(row)}
                className="p-1 rounded bg-red-400 hover:bg-red-300 text-white flex"
                title="Eliminar registro definitivamente"
              >
                <span className="material-symbols-outlined">delete</span>
              </button>
            )}
          </div>
        );
      }
    }
  ];

  const activeColumns = columns.filter(c => !c.hidden);

  return (
    <div className="grid grid-cols-1 gap-3">
      <div className="text-slate-600 dark:text-slate-300">
        <PageTitle>Gestión de Funcionarios</PageTitle>
        <p>
          Cree, edite los registros de los funcionarios de su unidad y/o sub-unidad.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-md shadow-sm p-2 font-baloo">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <SearchBar
            value={searchTerm}
            onChange={(val) => setSearchTerm(val)}
            placeholder="Buscar por RUT, nombre, email, cargo o unidad..."
            className="flex-1 max-w-md"
          />

          <Checkbox
            checked={showInactive}
            onChange={() => setShowInactive(!showInactive)}
            label="Ver Inactivos"
          />
          <div className="flex items-center gap-2 md:ml-auto">
            {currentUser?.id == 1 && (
              <button
                onClick={() => navigate('mass-edit')}
                className="bg-amber-500 hover:bg-amber-600 text-white p-2 rounded-md flex items-center transition-colors shadow-sm"
              >
                <span className="material-symbols-outlined mr-2">edit_note</span>
                Edición Masiva
              </button>
            )}
            <button
              onClick={() => navigate('create')}
              className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-md flex items-center transition-colors shadow-sm"
            >
              <span className="material-symbols-outlined mr-2">person_add</span>
              Nuevo Funcionario
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-md shadow-sm overflow-hidden hidden md:block">
        <Table
          columns={activeColumns}
          data={users}
          loading={loading}
          noDataMessage="No se encontraron funcionarios."
        />
      </div>

      {/* Vista Móvil (Tarjetas) */}
      <div className="block md:hidden space-y-3">
        {loading ? (
          <div className="p-4 text-center text-slate-500">Cargando...</div>
        ) : users.length === 0 ? (
          <div className="p-4 text-center text-slate-500 bg-white dark:bg-slate-800 rounded-md shadow">No se encontraron funcionarios.</div>
        ) : (
          users.map(user => (
            <UserMobileCard
              key={user.id}
              user={user}
              currentUser={currentUser}
              actions={{
                handleToggleState,
                handleDelete,
                handleUnlink,
                navigate
              }}
            />
          ))
        )}
      </div>

      <Pagination
        pagination={pagination}
        onPageChange={handlePageChange}
      />
    </div>
  );
};

export default UsersList;

