import React, { useState } from 'react';
import SearchableDropdown from './SearchableDropdown';

function EditInLine({ record, onSave, onCancel, procedures = [] }) {

    const formatDateTimeForInput = (dateStr) => {
        if (!dateStr) return '';
        // Si ya está en el formato correcto, retornarlo
        if (dateStr.includes('T')) return dateStr.slice(0, 16);
        // Convertir "YYYY-MM-DD HH:mm:ss" a "YYYY-MM-DDTHH:mm"
        return dateStr.replace(' ', 'T').slice(0, 16);
    };

    const [formData, setFormData] = useState({
        cma_episode: record?.cma_episode || '',
        cma_serv: record?.cma_serv || '',
        cma_rut: record?.cma_rut || '',
        cma_nom: record?.cma_nom || '',
        cma_numhc: record?.cma_numhc || '',
        cma_fpabIngreso: formatDateTimeForInput(record?.cma_fpabIngreso),
        cma_fpabInter: formatDateTimeForInput(record?.cma_fpabInter),
        cma_fpabEgreso: formatDateTimeForInput(record?.cma_fpabEgreso),
        cma_codFonasa: record?.cma_codFonasa || '',
        cma_type: record?.cma_type || 'electiva'
    });

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    // Handler especial para RUT con guión automático
    const handleRutChange = (e) => {
        // Solo permitir números y K/k
        let value = e.target.value.replace(/[^0-9kK]/g, '').toUpperCase();
        
        // Limitar a 9 caracteres (8 dígitos + 1 DV)
        if (value.length > 9) {
            value = value.slice(0, 9);
        }
        
        // Agregar guión antes del último carácter si hay más de 1
        let formatted = value;
        if (value.length > 1) {
            formatted = value.slice(0, -1) + '-' + value.slice(-1);
        }
        
        setFormData(prev => ({ ...prev, cma_rut: formatted }));
    };

    const handleSave = () => {
        console.log('EditInLine formData antes de enviar:', formData); // DEBUG
        onSave(record.cma_id, formData);
    };

    return (
        <>
            <td className="py-2 px-2 text-center">
                <span className="material-symbols-outlined text-slate-400 text-[20px] leading-none">
                    check_box_outline_blank
                </span>
            </td>

            <td className="py-2 text-center">
                <input
                    type="text"
                    placeholder="N° episodio"
                    className="w-full dark:bg-slate-800 dark:text-slate-100 px-2 py-1 rounded"
                    value={formData.cma_episode}
                    onChange={(e) => handleChange('cma_episode', e.target.value)}
                />
            </td>
            <td className="py-2 text-left px-2">
                <input
                    type="text"
                    placeholder="Unidad / Especialidad"
                    className="w-full dark:bg-slate-800 dark:text-slate-100 px-2 py-1 rounded"
                    value={formData.cma_serv}
                    onChange={(e) => handleChange('cma_serv', e.target.value)}
                />
            </td>
            <td className="py-2 text-center">
                <input
                    type="text"
                    placeholder="12345678-9"
                    className="w-full dark:bg-slate-800 dark:text-slate-100 px-2 py-1 rounded"
                    value={formData.cma_rut}
                    onChange={handleRutChange}
                />
            </td>

            <td className="py-2 text-left px-2">
                <input
                    type="text"
                    placeholder="Nombre paciente"
                    className="w-full dark:bg-slate-800 dark:text-slate-100 px-2 py-1 rounded"
                    value={formData.cma_nom}
                    onChange={(e) => handleChange('cma_nom', e.target.value)}
                />
            </td>

            <td className="py-2 text-center pr-4">
                <input
                    type="text"
                    placeholder="N° historial"
                    className="w-full dark:bg-slate-800 dark:text-slate-100 px-2 py-1 rounded"
                    value={formData.cma_numhc}
                    onChange={(e) => handleChange('cma_numhc', e.target.value)}
                />
            </td>

            <td className="py-2 px-2 text-left w-[200px]">
                <div className="flex flex-col gap-1">
                    <input
                        type="datetime-local"
                        placeholder="Ingreso"
                        className="h-[34px] w-full dark:text-white dark:bg-slate-800 border border-slate-300 dark:border-slate-900 rounded px-2 py-1 text-xs outline-none"
                        value={formData.cma_fpabIngreso}
                        onChange={(e) => handleChange('cma_fpabIngreso', e.target.value)}
                    />
                    <input
                        type="datetime-local"
                        placeholder="Intervención"
                        className="h-[34px] w-full dark:text-white dark:bg-slate-800 border border-slate-300 dark:border-slate-900 rounded px-2 py-1 text-xs outline-none"
                        value={formData.cma_fpabInter}
                        onChange={(e) => handleChange('cma_fpabInter', e.target.value)}
                    />
                    <input
                        type="datetime-local"
                        placeholder="Egreso"
                        className="h-[34px] w-full dark:text-white dark:bg-slate-800 border border-slate-300 dark:border-slate-900 rounded px-2 py-1 text-xs outline-none"
                        value={formData.cma_fpabEgreso}
                        onChange={(e) => handleChange('cma_fpabEgreso', e.target.value)}
                    />
                </div>
            </td>

            <td className="py-2 text-center min-w-[300px]">
                <SearchableDropdown
                    options={procedures}
                    value={formData.cma_codFonasa}
                    onChange={(cod) => handleChange('cma_codFonasa', cod)}
                    placeholder="Seleccionar procedimiento..."
                />
            </td>

            <td className="py-2 text-center">
                <select
                    id={`tipo_${record?.cma_id}`}
                    name="cma_type"
                    value={formData.cma_type || ''}
                    onChange={(e) => handleChange('cma_type', e.target.value)}
                    className="w-full dark:bg-slate-800 dark:text-slate-100 px-2 py-1 rounded"
                >
                    <option value="">Seleccionar...</option>
                    <option value="electiva">Electiva/Programada</option>
                    <option value="urgencia">Urgencia</option>
                    <option value="no cma">No CMA</option>
                </select>
            </td>

            <td className="py-2 text-center w-48 whitespace-nowrap">
                <div className="flex justify-center items-center gap-2">
                    <button
                        type="button"
                        onClick={handleSave}
                        className="text-white bg-emerald-500 hover:bg-emerald-600 px-2 py-1 rounded text-sm"
                        title="Guardar"
                    >
                        Guardar
                    </button>
                    <button
                        type="button"
                        onClick={onCancel}
                        className="text-white bg-gray-500 hover:bg-gray-600 px-2 py-1 rounded text-sm"
                        title="Cancelar"
                    >
                        Cancelar
                    </button>
                </div>
            </td>
        </>
    );
}

export default EditInLine;
