/**
 * Lista de Grupos
 *
 * Muestra la tabla de grupos con acciones de editar, eliminar y gestionar usuarios.
 */

import React, { useState } from 'react';
import Table from '../../../components/ui/TableDiv.jsx';
import PageTitle from '../../../components/ui/PageTitle.jsx';
import SearchBar from '../../../components/ui/SearchBar.jsx';
import { useGrupos } from '../context/GruposContext.jsx';

export default function ListGrupos () {
	const {
		grupos,
		loading,
		abrirCrear,
		abrirEditar,
		abrirUsuarios,
		eliminarGrupo,
	} = useGrupos();

	const [searchTerm, setSearchTerm] = useState('');

	const gruposFiltrados = searchTerm
		? grupos.filter(g =>
			g.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
			g.descripcion?.toLowerCase().includes(searchTerm.toLowerCase()) ||
			g.modulo_contexto?.toLowerCase().includes(searchTerm.toLowerCase())
		)
		: grupos;

	const columns = [
		{
			key: 'nombre',
			label: 'Nombre',
			className: 'w-48',
			render: (value, row) => (
				<div className="flex flex-col">
					<span className="font-semibold text-slate-800 dark:text-slate-200">{value}</span>
					{row.descripcion && (
						<span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[200px]">
							{row.descripcion}
						</span>
					)}
				</div>
			),
		},
		{
			key: 'modulo_contexto',
			label: 'Módulo',
			className: 'w-32',
			render: (value) => value ? (
				<span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
					{value}
				</span>
			) : (
				<span className="text-slate-400 text-sm">General</span>
			),
		},
		{
			key: 'orden_flujo',
			label: 'Orden',
			className: 'w-20',
			render: (value) => value ? (
				<span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300 text-sm font-bold">
					{value}
				</span>
			) : '-',
		},
		{
			key: 'usuarios_count',
			label: 'Usuarios',
			className: 'w-24',
			render: (value) => (
				<span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
					<span className="material-symbols-outlined text-base">group</span>
					<span className="font-medium">{value || 0}</span>
				</span>
			),
		},
		{
			key: 'activo',
			label: 'Estado',
			className: 'w-24',
			render: (value) => (
				<span className={`px-2 py-1 text-xs font-medium rounded-full ${value
					? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
					: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
					}`}>
					{value ? 'Activo' : 'Inactivo'}
				</span>
			),
		},
		{
			key: 'actions',
			label: 'Opciones',
			className: 'w-32',
			sticky: 'right',
			render: (_, row) => (
				<div className="flex gap-1">
					<button
						onClick={(e) => { e.stopPropagation(); abrirUsuarios(row); }}
						className="flex p-1 rounded bg-blue-500 hover:bg-blue-600 text-white transition-colors"
						title="Gestionar usuarios"
					>
						<span className="material-symbols-outlined text-base">group_add</span>
					</button>
					<button
						onClick={(e) => { e.stopPropagation(); abrirEditar(row); }}
						className="flex p-1 rounded bg-amber-500 hover:bg-amber-600 text-white transition-colors"
						title="Editar grupo"
					>
						<span className="material-symbols-outlined text-base">edit</span>
					</button>
					<button
						onClick={(e) => { e.stopPropagation(); eliminarGrupo(row.id); }}
						className="flex p-1 rounded bg-red-500 hover:bg-red-600 text-white transition-colors"
						title="Eliminar grupo"
					>
						<span className="material-symbols-outlined text-base">delete</span>
					</button>
				</div>
			),
		},
	];

	return (
		<div className="grid grid-cols-1 gap-3">
			<div className="text-slate-600 dark:text-slate-300">
				<PageTitle>Gestión de Grupos</PageTitle>
				<p>Cree y administre los grupos de trabajo y aprobación de su unidad.</p>
			</div>

			<div className="bg-white dark:bg-slate-800 rounded-md shadow-sm p-2 font-baloo">
				<div className="flex flex-col md:flex-row md:items-center gap-4">
					<SearchBar
						value={searchTerm}
						onChange={(val) => setSearchTerm(val)}
						placeholder="Buscar por nombre, descripción o módulo..."
						className="flex-1 max-w-md"
					/>
					<button
						onClick={abrirCrear}
						className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-md flex items-center transition-colors shadow-sm md:ml-auto"
					>
						<span className="material-symbols-outlined mr-2">group_add</span>
						Nuevo Grupo
					</button>
				</div>
			</div>

			<div className="bg-white dark:bg-slate-800 rounded-md shadow-sm overflow-hidden">
				<Table
					columns={columns}
					data={gruposFiltrados}
					loading={loading}
					emptyMessage="No hay grupos para mostrar"
					keyField="id"
				/>
			</div>
		</div>
	);
}
