import React from 'react';

function PaginationCma({ pagination, onPageChange }) {
    if (!pagination || pagination.last_page <= 1) return null;

    const { current_page, last_page, total, from, to } = pagination;

    // Helper para generar rango de páginas
    const getPageRange = () => {
        const delta = 2;
        const range = [];
        for (let i = Math.max(2, current_page - delta); i <= Math.min(last_page - 1, current_page + delta); i++) {
            range.push(i);
        }

        if (current_page - delta > 2) range.unshift('...');
        if (current_page + delta < last_page - 1) range.push('...');

        range.unshift(1);
        if (last_page > 1) range.push(last_page);

        return range;
    };

    return (
        <div className="flex items-center justify-start px-4 py-3 rounded-b-lg">
            {/* Controles de paginación */}
            <div className="flex items-center gap-1">
                {/* Botón Anterior */}
                <button
                    onClick={() => onPageChange(current_page - 1)}
                    disabled={current_page === 1}
                    className={`w-9 h-9 flex items-center justify-center rounded-lg transition-colors ${current_page === 1
                        ? 'bg-slate-800/50 text-slate-600 cursor-not-allowed'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white'
                        }`}
                >
                    <span className="material-symbols-outlined text-lg">chevron_left</span>
                </button>

                {/* Números de página */}
                {getPageRange().map((page, index) => {
                    const isEllipsis = page === '...';
                    const isActive = page === current_page;

                    return (
                        <button
                            key={index}
                            onClick={() => typeof page === 'number' && onPageChange(page)}
                            disabled={isEllipsis}
                            className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${isEllipsis
                                ? 'bg-slate-800/50 text-slate-400 cursor-default'
                                : isActive
                                    ? 'bg-slate-700 text-white shadow-sm'
                                    : 'bg-slate-700 text-emerald-500 hover:bg-slate-600'
                                }`}
                        >
                            {page}
                        </button>
                    );
                })}

                {/* Botón Siguiente */}
                <button
                    onClick={() => onPageChange(current_page + 1)}
                    disabled={current_page === last_page}
                    className={`w-9 h-9 flex items-center justify-center rounded-lg transition-colors ${current_page === last_page
                        ? 'bg-slate-800/50 text-slate-600 cursor-not-allowed'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white'
                        }`}
                >
                    <span className="material-symbols-outlined text-lg">chevron_right</span>
                </button>
            </div>
        </div>
    );
}

export default PaginationCma;
