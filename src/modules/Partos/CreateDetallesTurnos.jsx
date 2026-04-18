import React from 'react';

function CreateDetallesTurnos({
	detalles = [],
	onAddDetalle,
	onDetalleChange,
	onDetalleListChange,
	onAddDetalleListItem,
}) {
	const headers = [
		'Sala',
		'Cama',
		'Nombre',
		'Edad',
		'Diagnóstico',
		'Ecografía',
		'Plan Exámenes Pendientes',
		'Indicaciones',
		'Frecuencia',
		'Horario',
		'Pautas',
	];

	const getHeaderWidthClass = (header) => {
		if (header === 'Sala') return 'w-[48px] px-1';
		if (header === 'Cama') return 'w-[48px] px-1';
		if (header === 'Edad') return 'w-[40px]';
		return '';
	};

	const inputClassName =
		'w-full min-w-[120px] dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-2 py-1.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500';
	const compactInputClassName =
		'w-[48px] min-w-0 dark:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded px-1 py-1 text-sm outline-none focus:ring-2 focus:ring-emerald-500';
	const frecuenciaOpciones = ['Cada 2 hrs', 'Cada 4 hrs', 'Cada 6 hrs', 'Cada 8 hrs', 'Cada 12 hrs', 'Cada 24 hrs', '1 VEZ'];

	const renderListInput = (detalle, rowIndex, field, inputType = 'text', options = {}) => {
		const { showAddButton = true, onAdd } = options;
		const items = Array.isArray(detalle[field]) && detalle[field].length > 0 ? detalle[field] : [''];

		return (
			<div className="space-y-1">
				{items.map((item, itemIndex) => (
					<div key={`${field}-${rowIndex}-${itemIndex}`} className="flex items-center gap-1">
						{inputType === 'text' ? (
							<textarea
								rows={2}
								value={item}
								onChange={(e) => onDetalleListChange(rowIndex, field, itemIndex, e.target.value)}
								onInput={(e) => {
									const target = e.currentTarget;
									target.style.height = 'auto';
									target.style.height = `${target.scrollHeight}px`;
								}}
								className={`${inputClassName} resize-y`}
								maxLength={50}
							/>
						) : (
							<input
								type={inputType}
								value={item}
								onChange={(e) => onDetalleListChange(rowIndex, field, itemIndex, e.target.value)}
								onKeyDown={(e) => {
									if (e.key === 'Enter') {
										e.preventDefault();
										onAddDetalleListItem(rowIndex, field);
									}
								}}
								className={inputClassName}
							/>
						)}
						{showAddButton && itemIndex === items.length - 1 && (
							<button
								type="button"
								onClick={() => (onAdd ? onAdd() : onAddDetalleListItem(rowIndex, field))}
								className="h-[30px] w-[30px] rounded bg-emerald-500 hover:bg-emerald-400 text-white font-bold leading-none"
							>
								+
							</button>
						)}
					</div>
				))}
			</div>
		);
	};

	const renderListSelect = (detalle, rowIndex, field, opciones, options = {}) => {
		const { showAddButton = false, onAdd } = options;
		const items = Array.isArray(detalle[field]) && detalle[field].length > 0 ? detalle[field] : [''];

		return (
			<div className="space-y-1">
				{items.map((item, itemIndex) => (
					<div key={`${field}-${rowIndex}-${itemIndex}`} className="flex items-center gap-1">
						<select
							value={item}
							onChange={(e) => onDetalleListChange(rowIndex, field, itemIndex, e.target.value)}
							className={inputClassName}
						>
							<option value="">Seleccione frecuencia</option>
							{opciones.map((opcion) => (
								<option key={opcion} value={opcion}>{opcion}</option>
							))}
						</select>
						{showAddButton && itemIndex === items.length - 1 && (
							<button
								type="button"
								onClick={() => (onAdd ? onAdd() : onAddDetalleListItem(rowIndex, field))}
								className="h-[30px] w-[30px] rounded bg-emerald-500 hover:bg-emerald-400 text-white font-bold leading-none"
							>
								+
							</button>
						)}
					</div>
				))}
			</div>
		);
	};

	const getSortValue = (value) => {
		if (value === null || value === undefined || value === '') {
			return Number.MAX_SAFE_INTEGER;
		}
		const parsed = Number(value);
		return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
	};

	const orderedDetalles = detalles
		.map((detalle, index) => ({ detalle, index }))
		.sort((a, b) => {
			const aSala = getSortValue(a.detalle.td_sala);
			const bSala = getSortValue(b.detalle.td_sala);
			if (aSala !== bSala) return aSala - bSala;
			const aCama = getSortValue(a.detalle.td_cama);
			const bCama = getSortValue(b.detalle.td_cama);
			if (aCama !== bCama) return aCama - bCama;
			return a.index - b.index;
		});

	return (
		<div className="dark:bg-slate-700 bg-white rounded-lg shadow-lg p-3">
			<h4 className="font-semibold text-slate-700 dark:text-slate-100 mb-2">Detalle de entrega de turno</h4>
			<div className="overflow-x-auto rounded-md border border-slate-300 dark:border-slate-600">
				<table className="w-full min-w-[1100px] text-sm">
					<thead className="bg-slate-100 dark:bg-slate-800">
						<tr>
							{headers.map((header) => (
								<th
									key={header}
									className={`px-3 py-2 text-left font-semibold text-slate-700 dark:text-slate-200 border-b border-slate-300 dark:border-slate-600 ${getHeaderWidthClass(header)}`}
								>
									{header}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{detalles.length === 0 ? (
							<tr>
								<td colSpan={headers.length} className="px-3 py-3 text-slate-500 dark:text-slate-400">
									Sin registros de detalle
								</td>
							</tr>
						) : (
							orderedDetalles.map(({ detalle, index }) => (
								<tr
									key={`detalle-${index}`}
									className="border-b-2 border-slate-300 dark:border-slate-500 odd:bg-slate-50 dark:odd:bg-slate-800/50"
								>
									<td className="py-2 px-1 w-[48px]"><input type="number" min="0" value={detalle.td_sala} onChange={(e) => onDetalleChange(index, 'td_sala', e.target.value)} className={compactInputClassName} /></td>
									<td className="py-2 px-1 w-[48px]"><input type="number" min="0" value={detalle.td_cama} onChange={(e) => onDetalleChange(index, 'td_cama', e.target.value)} className={compactInputClassName} /></td>
									<td className="p-2"><input type="text" value={detalle.td_nombre} onChange={(e) => onDetalleChange(index, 'td_nombre', e.target.value)} className={inputClassName} maxLength={50} /></td>
									<td className="p-2 w-[70px]"><input type="number" min="0" value={detalle.td_edad} onChange={(e) => onDetalleChange(index, 'td_edad', e.target.value)} className={inputClassName} /></td>
									<td className="p-2 align-top">{renderListInput(detalle, index, 'td_diagn_items')}</td>
									<td className="p-2 align-top">{renderListInput(detalle, index, 'td_eco_items')}</td>
									<td className="p-2 align-top">{renderListInput(detalle, index, 'td_pep_items')}</td>
									<td className="p-2 align-top">
										{renderListInput(detalle, index, 'td_indicaciones_items', 'text', {
											onAdd: () => {
												onAddDetalleListItem(index, 'td_indicaciones_items');
												onAddDetalleListItem(index, 'td_horario_items');
												onAddDetalleListItem(index, 'td_frec_items');
											},
										})}
									</td>
									<td className="p-2 align-top">{renderListSelect(detalle, index, 'td_frec_items', frecuenciaOpciones)}</td>
									<td className="p-2 align-top">{renderListInput(detalle, index, 'td_horario_items', 'time', { showAddButton: false })}</td>
									<td className="p-2"><input type="number" min="0" value={detalle.td_pautas} onChange={(e) => onDetalleChange(index, 'td_pautas', e.target.value)} className={inputClassName} /></td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>

			<div className="mt-3 flex justify-end">
				<button
					type="button"
					onClick={onAddDetalle}
					className="h-[38px] px-3 rounded bg-emerald-500 hover:bg-emerald-400 text-white font-medium transition-colors flex items-center gap-1"
				>
					<span className="text-lg leading-none">+</span>
					<span>Agregar detalle</span>
				</button>
			</div>
		</div>
	);
}

export default CreateDetallesTurnos;







































