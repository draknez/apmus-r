import React from 'react';
import CopyableText from '../../../components/shared/CopyableText';

const UserMobileCard = ({ user, currentUser, actions }) => {
  const { handleToggleState, handleDelete, handleUnlink, navigate } = actions;

  // Helper para verificar roles (duplicado de UsersList por ahora para simplicidad)
  const hasRole = (roleName) => {
    return currentUser?.roles?.some(r => (typeof r === 'string' ? r : r.rl_nombre) === roleName);
  };

  const isSa = hasRole('Sa');
  const isAdmin = hasRole('Admin');
  const targetIsSa = user.roles_us?.some(r => r.rl_nombre === 'Sa');

  // Si no se debe mostrar, retornar null (misma lógica que la tabla)
  if (!isSa && (isAdmin && targetIsSa)) return null;

  // Lógica de visualización de roles
  let rolesToShow = user.roles_us || [];
  if (rolesToShow.length > 1) {
    rolesToShow = rolesToShow.filter(r => r.rl_nombre !== 'Func');
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-4 mb-3 border border-slate-200 dark:border-slate-700">
      {/* Header: Nombre y Roles */}
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-bold text-slate-800 dark:text-white text-lg">
            {user.name} {user.last_name}
          </h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            {user.sec_last_name}
          </p>
        </div>

        <div className="flex flex-col gap-1 items-end">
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
              <span key={`${r.rl_id}-${idx}`} className={`${colorClasses} text-white px-2 py-0.5 rounded text-[10px] font-bold uppercase`}>
                {r.rl_nombre}
              </span>
            );
          })}
        </div>
      </div>

      {/* Body: Detalles */}
      <div className="space-y-2 mb-4 text-sm">
        <div className="flex justify-between border-b border-slate-100 dark:border-slate-700 pb-1">
          <span className="text-slate-500 font-medium">RUT</span>
          <span className="text-slate-800 dark:text-slate-200">{user.rut}</span>
        </div>

        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-700 pb-1">
          <span className="text-slate-500 font-medium">Correo</span>
          <div className="max-w-[200px]">
            <CopyableText text={user.email} />
          </div>
        </div>

        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-700 pb-1">
          <span className="text-slate-500 font-medium">Unidad</span>
          <div className="max-w-[200px]">
            <CopyableText
              text={user.unidades?.uni_nombre || 'Sin unidad'}
              copyValue={user.unidades?.uni_nombre}
              disabled={!user.unidades?.uni_nombre}
              className="justify-end"
            />
          </div>
        </div>

        <div className="flex justify-between border-b border-slate-100 dark:border-slate-700 pb-1">
          <span className="text-slate-500 font-medium">Anexo</span>
          <span className="text-slate-800 dark:text-slate-200">{user.anexos?.[0]?.anx_nro || '-'}</span>
        </div>
      </div>

      {/* Footer: Acciones */}
      <div className="flex gap-2 justify-end pt-2 border-t border-slate-100 dark:border-slate-700">
        {isSa && (
          <button
            onClick={() => handleToggleState(user)}
            className={`p-2 rounded text-white flex items-center justify-center ${user.usr_estado === 1 ? 'bg-emerald-400 hover:bg-emerald-500' : 'bg-slate-400 hover:bg-slate-500'}`}
            title={user.usr_estado === 1 ? 'Desactivar' : 'Activar'}
          >
            <span className="material-symbols-outlined" style={{ transform: user.usr_estado === 1 ? 'scaleX(1)' : 'scaleX(-1)' }}>
              toggle_on
            </span>
          </button>
        )}
        <button
          onClick={() => navigate(`edit/${user.id}`)}
          className="p-2 rounded bg-sky-400 hover:bg-sky-300 text-white flex items-center justify-center"
          title="Editar"
        >
          <span className="material-symbols-outlined">edit_note</span>
        </button>
        <button
          onClick={() => handleUnlink(user)}
          className="p-2 rounded bg-slate-400 hover:bg-slate-300 text-white flex items-center justify-center"
          title="Desvincular"
        >
          <span className="material-symbols-outlined">no_accounts</span>
        </button>
        {isSa && currentUser.id == 1 && (
          <button
            onClick={() => handleDelete(user)}
            className="p-2 rounded bg-red-400 hover:bg-red-300 text-white flex items-center justify-center"
            title="Eliminar"
          >
            <span className="material-symbols-outlined">delete</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default UserMobileCard;
