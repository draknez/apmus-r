import React from 'react';

function SeleccionOptions({
	coders = [],
	showCoderSelect = true,
	selectedCoderId = '',
	onChangeCoder,
	showDoneToggle = false,
	bulkDone = false,
	onChangeDone,
	showDeleteButton = true,
	onDelete,
	disabled = false,
}) {
	return (
		<div className="flex items-center gap-2">
			{showCoderSelect && (
				<select
					value={selectedCoderId}
					onChange={(e) => onChangeCoder?.(e.target.value !== '' ? parseInt(e.target.value) : null)}
					disabled={disabled}
					className="h-[34px] w-[140px] pl-2 pr-6 py-1 text-xs rounded-md bg-white dark:bg-slate-800 text-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-colors truncate disabled:opacity-60 disabled:cursor-not-allowed"
					title="Seleccionar coder"
				>
					<option value="">Asignar coder</option>
					<option value="0">Quitar coder</option>
					{Array.isArray(coders) && coders.map((coder) => (
						<option key={coder.id} value={coder.id}>
							{coder.full_name}
						</option>
					))}
				</select>
			)}

			{showDoneToggle && (
				<div className="flex items-center gap-2">
					<div className="inline-flex rounded-md overflow-hidden border border-slate-300 dark:border-slate-600">
						<button
							type="button"
							disabled={disabled}
							onClick={() => onChangeDone?.(true)}
							className={`h-[34px] px-3 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed bg-emerald-500 hover:bg-emerald-600 ${
								bulkDone ? 'opacity-100' : 'opacity-80'
							}`}
							title='Marcar seleccionados como "Listo"'
						>
							Listo
						</button>
						<button
							type="button"
							disabled={disabled}
							onClick={() => onChangeDone?.(false)}
							className={`h-[34px] px-3 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed bg-slate-600 hover:bg-slate-700 ${
								!bulkDone ? 'opacity-100' : 'opacity-80'
							}`}
							title='Marcar seleccionados como "No listo"'
						>
							No listo
						</button>
					</div>
				</div>
			)}

			{showDeleteButton && (
				<button
					type="button"
					onClick={() => onDelete?.()}
					disabled={disabled}
					className="h-[34px] bg-red-500 hover:bg-red-600 text-white font-medium px-3 rounded text-xs cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
					title="Eliminar múltiples registros seleccionados"
				>
					Eliminar
				</button>
			)}
		</div>
	);
}

export default SeleccionOptions;
