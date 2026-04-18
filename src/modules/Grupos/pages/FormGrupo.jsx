/**
 * Formulario de Grupo
 *
 * Formulario para crear/editar grupos.
 */

import React, { useState, useEffect } from 'react';
import TextInput from '../../../components/shared/inputs/TextInput.jsx';
import SelectInput from '../../../components/ui/SelectInput.jsx';
import Checkbox from '../../../components/shared/inputs/Checkbox';
import PageTitle from '../../../components/ui/PageTitle.jsx';
import { useGrupos } from '../context/GruposContext.jsx';

export default function FormGrupo ({ grupo = null }) {
  const { crearGrupo, actualizarGrupo, volverALista, moduloContexto } = useGrupos();
  const isEditing = !!grupo;

  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    modulo_contexto: moduloContexto || '',
    orden_flujo: '',
    activo: true,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (grupo) {
      setFormData({
        nombre: grupo.nombre || '',
        descripcion: grupo.descripcion || '',
        modulo_contexto: grupo.modulo_contexto || '',
        orden_flujo: grupo.orden_flujo || '',
        activo: grupo.activo ?? true,
      });
    }
  }, [grupo]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: null }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.nombre.trim()) newErrors.nombre = 'El nombre es requerido';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const dataToSend = {
        ...formData,
        orden_flujo: formData.orden_flujo ? parseInt(formData.orden_flujo) : null,
      };
      if (isEditing) {
        await actualizarGrupo(grupo.id, dataToSend);
      } else {
        await crearGrupo(dataToSend);
      }
    } catch (error) {
      if (import.meta.env.DEV) console.error('FormGrupo submit:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const moduloOptions = {
    '': 'Sin módulo (General)',
    'arsenal-farma': 'Arsenal Farma',
  };

  return (
    <div className="p-3 max-w-2xl mx-auto">
      <div className="flex items-center mb-3 gap-3">
        <button
          onClick={volverALista}
          className="bg-slate-300 hover:bg-slate-200 dark:bg-slate-500 dark:hover:bg-slate-300 rounded-full transition-colors flex p-2"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <PageTitle>{isEditing ? 'Editar Grupo' : 'Nuevo Grupo'}</PageTitle>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-3 grid grid-cols-1 gap-4">
          <TextInput
            label="Nombre del grupo"
            value={formData.nombre}
            onChange={(e) => handleChange('nombre', e.target.value)}
            error={errors.nombre}
            placeholder="Ej: Comité Farmacia"
            required
          />

          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Descripción
            </label>
            <textarea
              value={formData.descripcion}
              onChange={(e) => handleChange('descripcion', e.target.value)}
              placeholder="Descripción del propósito del grupo..."
              rows={3}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
            />
          </div>

          <SelectInput
            label="Módulo asociado"
            value={formData.modulo_contexto}
            onChange={(e) => handleChange('modulo_contexto', e.target.value)}
            options={moduloOptions}
          />

          <TextInput
            label="Orden en flujo de aprobación"
            type="number"
            value={formData.orden_flujo}
            onChange={(e) => handleChange('orden_flujo', e.target.value)}
            placeholder="1, 2, 3..."
            min="1"
          />

          <div className="flex items-center gap-3 px-4 py-3 rounded-md border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/40">
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Visibilidad del grupo</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">Los grupos inactivos no están disponibles para asignación</p>
            </div>
            <Checkbox
              checked={formData.activo}
              onChange={() => handleChange('activo', !formData.activo)}
              label="Activo"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={volverALista}
              className="px-4 py-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-6 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white font-semibold rounded-md shadow-sm transition-colors"
            >
              {submitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Guardando...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-base">save</span>
                  {isEditing ? 'Actualizar' : 'Crear'}
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
