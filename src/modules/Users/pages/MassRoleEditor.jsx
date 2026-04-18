import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usersApi } from '../services/usersApi';
import PageTitle from '../../../components/ui/PageTitle';
import Checkbox from '../../../components/shared/inputs/Checkbox';
import SearchBar from '../../../components/ui/SearchBar';
import Pagination from '../../../components/ui/Pagination';
import Swal from 'sweetalert2';

export default function MassRoleEditor () {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [assignments, setAssignments] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [pagination, setPagination] = useState({
    current_page: 1, last_page: 1, total: 0, from: 0, to: 0,
  });

  // Fetch data
  const loadData = async (currentPage = 1, search = '') => {
    setLoading(true);
    try {
      const resp = await usersApi.getMassEdit(currentPage, search);
      setUsers(resp.users.data);
      setRoles(resp.availableRoles);
      setPagination({
        current_page: resp.users.current_page,
        last_page: resp.users.last_page,
        total: resp.users.total ?? 0,
        from: resp.users.from ?? 0,
        to: resp.users.to ?? 0,
      });

      // Initialize assignments state
      const initialAssignments = {};
      resp.users.data.forEach(user => {
        initialAssignments[user.id] = {};
        // Map existing roles
        user.roles_us.forEach(role => {
          // Si es rol principal no lo marcamos para edición aquí, o lo mostramos deshabilitado?
          // La vista original de blade parece permitir editar todo lo que no sea principal (o incluso principal)
          // Revisando UserController logic: "Si no está marcado y lo tiene, quitarlo. OJO: No quitar si es rol principal"
          // Por lo tanto, marcaremos todos.
          initialAssignments[user.id][role.rl_id] = true;
        });
      });
      setAssignments(prev => ({ ...prev, ...initialAssignments })); // Merge to keep state across pages if needed, though simple replacement is safer for now

    } catch (error) {
      console.error("Error loading mass edit data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(1, searchTerm);
  }, [searchTerm]);

  const handleCheckboxChange = (userId, roleId, checked) => {
    setAssignments(prev => ({
      ...prev,
      [userId]: {
        ...prev[userId],
        [roleId]: checked
      }
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Normalizar booleans a '1'/'0' que espera el backend
      const normalizedAssignments = {};
      Object.keys(assignments).forEach(userId => {
        normalizedAssignments[userId] = {};
        Object.keys(assignments[userId]).forEach(roleId => {
          normalizedAssignments[userId][roleId] = assignments[userId][roleId] ? '1' : '0';
        });
      });

      const response = await usersApi.massUpdate(normalizedAssignments);

      if (response.success) {
        Swal.fire('Éxito', 'Roles actualizados correctamente', 'success');
        navigate('/workspace/usr');
      }
    } catch (error) {
      console.error("Error saving assignments", error);
      Swal.fire('Error', 'No se pudieron actualizar los roles', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading && !users.length) return <div className="p-8 text-center text-slate-500">Cargando editor masivo...</div>;

  const roleIds = Object.keys(roles);

  const handleBulkRoleChange = (roleId, checked) => {
    setAssignments(prev => {
      const next = { ...prev };
      users.forEach(user => {
        if (!next[user.id]) next[user.id] = {};
        next[user.id][roleId] = checked;
      });
      return next;
    });
  };

  return (
    <div className="grid grid-cols-1 gap-3">

      {/* Encabezado */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/workspace/usr')}
          className="bg-slate-300 hover:bg-slate-200 dark:bg-slate-500 dark:hover:bg-slate-300 rounded-full transition-colors flex p-2"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <PageTitle>Edición Masiva de Roles</PageTitle>
      </div>

      {/* Barra de búsqueda + guardar */}
      <div className="bg-white dark:bg-slate-800 rounded-md shadow-sm p-2 font-baloo">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <SearchBar
            value={searchTerm}
            onChange={(val) => setSearchTerm(val)}
            placeholder="Buscar usuario por nombre, RUT o unidad..."
            className="flex-1 max-w-md"
          />
          <div className="flex items-center gap-2 md:ml-auto">
            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white p-2 rounded-md flex items-center gap-2 transition-colors shadow-sm"
            >
              {saving ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Guardando...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-base">save</span>
                  Guardar Cambios
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white dark:bg-slate-800 rounded-md shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-600 uppercase bg-slate-50 dark:bg-slate-700 dark:text-slate-300">
            <tr>
              <th className="px-3 py-2 sticky left-0 bg-slate-50 dark:bg-slate-700 z-10">Usuario</th>
              {roleIds.map(rid => {
                const allChecked = users.length > 0 && users.every(user => assignments[user.id]?.[rid]);
                return (
                  <th key={rid} className="p-2 text-center min-w-[80px]">
                    <div className="flex flex-col items-center gap-1">
                      <span>{roles[rid]}</span>
                      <Checkbox
                        checked={allChecked}
                        onChange={(e) => handleBulkRoleChange(rid, e.target.checked)}
                        title={`Marcar todos como ${roles[rid]}`}
                      />
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} className="border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                <td className="px-3 py-2 sticky left-0 bg-white dark:bg-slate-800 z-10 max-w-[200px]">
                  <div className="font-bold text-slate-800 dark:text-white truncate">{user.name} {user.last_name}</div>
                  <div className="text-xs text-slate-500">{user.rut}</div>
                  <div className="text-xs text-slate-400 truncate">{user.uni_nombre || user.unidades?.uni_nombre}</div>
                </td>
                {roleIds.map(rid => (
                  <td key={`${user.id}-${rid}`} className="px-2 py-3 text-center">
                    <div className="flex justify-center">
                      <Checkbox
                        checked={assignments[user.id]?.[rid] || false}
                        onChange={(e) => handleCheckboxChange(user.id, rid, e.target.checked)}
                      />
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        pagination={pagination}
        onPageChange={(p) => loadData(p, searchTerm)}
      />

    </div>
  );
}
