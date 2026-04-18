import React from 'react';

function NotifyCard({ notification, onMarkRead, onDelete }) {
  // Determinar color según tipo de acción
  const getTypeColor = (type) => {
    switch (type) {
      case 'create': return 'bg-emerald-500';
      case 'update': return 'bg-sky-500';
      case 'delete': return 'bg-red-500';
      case 'assign': return 'bg-yellow-500';
      default: return 'bg-slate-700';
    }
  };

  // Etiqueta según tipo
  const getTypeLabel = (type) => {
    switch (type) {
      case 'create': return 'Creación';
      case 'update': return 'Edición';
      case 'delete': return 'Eliminación';
      case 'assign': return 'Asignación';
      default: return type || 'Acción';
    }
  };

  const isSearchable = (notification.type === 'update' || notification.type === 'create') && notification.episode;

  const handleContentClick = () => {
    if (!notification.read) onMarkRead(notification.id);
    if (isSearchable) {
      window.dispatchEvent(new CustomEvent('cma:search', { detail: String(notification.episode) }));
    }
  };

  return (
    <div className="mb-1 px-2 notify-card" data-notify-id={notification.id}>
      <div className={`flex border-none ${notification.read ? 'bg-slate-200 dark:bg-slate-800' : 'bg-slate-300 dark:bg-slate-900'} hover:bg-slate-400 dark:hover:bg-slate-700 rounded-lg overflow-hidden text-slate-600 dark:text-white shadow-md`}>
        {/* Dot color */}
        <div className="w-6 flex items-center justify-center">
          <div className={`inline-flex items-center justify-center w-4 h-4 rounded-full dot-color ${getTypeColor(notification.type)} text-sm`} role="img" aria-hidden="true"></div>
        </div>

        {/* Main content */}
        <div className="flex-1 p-2">
          <div
            className={`notify-mark-btn ${isSearchable ? 'cursor-pointer' : ''}`}
            role="button"
            tabIndex="0"
            title={isSearchable ? `Buscar episodio ${notification.episode}` : undefined}
            onClick={handleContentClick}
          >
            <div className="flex justify-between items-start">
              <div className="text-left">
                <div className="text-sm font-semibold actor-name">{notification.actor || 'Usuario'}</div>
                <div className="text-xs font-bold type-label">
                  <strong>{getTypeLabel(notification.type)}</strong>
                </div>
              </div>

              <div className="text-sm text-right">
                <div className={`inline-block px-2 text-[12px] rounded-md read-state ${notification.read ? 'bg-slate-500/60 text-slate-200' : 'bg-red-900/60 text-red-100'}`}>
                  {notification.read ? 'Leído' : 'No leído'}
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center">
              <div className="text-left text-sm">
                <span className="font-medium">Episodio: </span>
                <span className="font-semibold episode-val">{notification.episode || '-'}</span>
              </div>

              <div className="ml-auto text-right text-xs created-at">{notification.created_at || ''}</div>
            </div>
          </div>
        </div>

        {/* Close button */}
        <div className="w-6 flex items-center justify-center">
          <button
            type="button"
            aria-label="cerrar"
            className="text-xl notify-close-btn hover:text-red-500"
            onClick={() => onDelete(notification.id)}
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}

export default NotifyCard;