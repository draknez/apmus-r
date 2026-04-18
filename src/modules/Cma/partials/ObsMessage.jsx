import React from 'react';

function ObsMessage({ observation, isCurrentUser }) {
    // Formatear fecha
    const formatDate = (isoString) => {
        const date = new Date(isoString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Ahora';
        if (diffMins < 60) return `Hace ${diffMins} min`;
        if (diffHours < 24) return `Hace ${diffHours}h`;
        if (diffDays < 7) return `Hace ${diffDays}d`;

        return date.toLocaleDateString('es-CL', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Obtener iniciales del nombre
    const getInitials = (name) => {
        if (!name) return '?';
        const parts = name.trim().split(' ');
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return parts[0][0].toUpperCase();
    };

    return (
        <div className={`flex gap-3 mb-3 ${isCurrentUser ? 'flex-row-reverse' : ''}`}>


            {/* Contenido del mensaje */}
            <div className={`flex-1 ${isCurrentUser ? 'text-right' : ''}`}>
                <div className={`inline-block max-w-[80%] ${isCurrentUser ? 'text-right' : 'text-left'}`}>
                    {/* Nombre y fecha */}
                    <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                            {observation.user_name || 'Usuario'}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                            {formatDate(observation.created_at)}
                        </span>
                    </div>

                    {/* Texto del mensaje */}
                    <div className={`rounded-lg px-4 py-2 ${isCurrentUser
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-200 dark:bg-slate-600 text-slate-800 dark:text-slate-100'
                        }`}>
                        <p className="text-sm whitespace-pre-wrap break-words m-0">
                            {observation.text}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ObsMessage;
