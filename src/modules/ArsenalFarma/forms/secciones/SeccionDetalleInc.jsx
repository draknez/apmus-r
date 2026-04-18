/**
 * SeccionDetalleInc - Detalle de la incorporación
 *
 * Campos (16):
 * - linea_tratamiento
 * - objetivo_tratamiento (checkbox multiple + otros)
 * - justificacion_inc (checkbox multiple + otros)
 * - uso_cronico
 * - garantia_ges
 * - costo_unitario
 * - costo_mesual
 * - tolerabilidad
 * - interacciones
 * - contraindicaciones
 * - restricciones_uso
 * - evidencia_terapeutica (archivos múltiple)
 * - evidencia_farmacoeconomica (archivos múltiple)
 * - protocolo_url
 */

import SelectInput from '../../../../components/ui/SelectInput.jsx';
import CheckboxGroup from '../../../../components/shared/inputs/CheckboxGroup.jsx';
import RadioButtonGroup from '../../../../components/shared/inputs/RadioButtonGroup.jsx';
import TextInput from '../../../../components/shared/inputs/TextInput.jsx';
import FileInput from '../../../../components/shared/inputs/FileInput.jsx';
import { apiCall } from '../../../../api/api.js';

export default function SeccionDetalleInc ({ formData = {}, onChange = () => { }, ld = {}, errors = {}, solicitudId = null }) {

  const handleInputChange = (e) => {
    let { name, value, type } = e.target;

    // Si es tipo número, asegurar que no sea negativo
    if (type === 'number' && value < 0) {
      value = 0;
    }

    onChange({
      ...formData,
      [name]: value
    });
  };

  const handleSelectChange = (name, value) => {
    onChange({
      ...formData,
      [name]: value
    });
  };

  /**
   * Manejador para eliminar archivos que ya están en el servidor (Explícito)
   */
  const handleRemoveExisting = async (field, file) => {
    if (!solicitudId) return;

    try {
      const type = field === 'evidencia_terapeutica' ? 'terapeutica' : 'farmacoeconomica';
      const response = await apiCall(`/backnd/af/${solicitudId}/delete-file`, 'POST', {
        nombre_guardado: file.nombre_guardado,
        tipo: type
      });

      if (response.success) {
        const currentFiles = formData[field] || [];
        const keptFiles = currentFiles.filter(f => f.nombre_guardado !== file.nombre_guardado);
        onChange({
          ...formData,
          [field]: keptFiles
        });
      }
    } catch (error) {
      console.error('Error al eliminar archivo:', error);
      const msg = error.data?.message || error.message || 'Error desconocido';
      alert('Error al eliminar el archivo del servidor: ' + msg);
    }
  };

  return (
    <div >
      {/* Título de sección */}
      <div className="bg-stone-400 dark:bg-stone-700 text-white py-2 px-3 mb-3 rounded-lg shadow-lg">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <span className="material-symbols-outlined">description</span>
          Detalle Incorporación
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Línea de Tratamiento */}
        <div className="grid grid-cols-3 gap-3 shadow-lg bg-white dark:bg-slate-700 p-3 rounded-lg">
          <div className="col-span-2 md:col-span-1">
            <SelectInput
              label="Línea de Tratamiento"
              name="linea_tratamiento"
              options={ld.lt || {}}
              defaultValue={formData.linea_tratamiento}
              onValueChange={(val) => handleSelectChange('linea_tratamiento', val)}
              required
              showError={errors.linea_tratamiento}
            />
          </div>

          {/* Uso Crónico */}
          <div className="col-span-2 md:col-span-1">
            <SelectInput
              label="¿Es de Uso Crónico?"
              name="uso_cronico"
              options={ld.sn || {}}
              defaultValue={formData.uso_cronico}
              onValueChange={(val) => handleSelectChange('uso_cronico', val)}
              required
              showError={errors.uso_cronico}
            />
          </div>

          {/* Garantía GES */}
          <div className="col-span-2 md:col-span-1">
            <SelectInput
              label="¿Corresponde a Garantía GES?"
              name="garantia_ges"
              options={ld.sn || {}}
              defaultValue={formData.garantia_ges}
              onValueChange={(val) => handleSelectChange('garantia_ges', val)}
              required
              showError={errors.garantia_ges}
            />
          </div>



          {/* Tolerabilidad */}
          <div className="col-span-2">
            <SelectInput
              label="Tolerabilidad"
              name="tolerabilidad"
              options={ld.tl || {}}
              defaultValue={formData.tolerabilidad}
              onValueChange={(val) => handleSelectChange('tolerabilidad', val)}
              showError={errors.tolerabilidad}
              required
            />
          </div>

        </div>
        {/* Costos */}
        <div className="grid grid-cols-1 gap-3 shadow-lg bg-white dark:bg-slate-700 p-3 rounded-lg">
          <TextInput
            label="Costo Referencial Unitario"
            name="costo_unitario"
            type="number"
            min="0"
            value={formData.costo_unitario}
            onChange={handleInputChange}
            className="col-span-2 md:col-span-1"
            required
            showError={errors.costo_unitario}
          />

          <TextInput
            label="Costo Mensual Estimado"
            name="costo_mesual"
            type="number"
            min="0"
            value={formData.costo_mesual}
            onChange={handleInputChange}
            className="col-span-2 md:col-span-1"
            required
            showError={errors.costo_mesual}
          />

        </div>


        <div className="grid grid-cols-2 gap-6 col-span-2 shadow-lg bg-white dark:bg-slate-700 p-3 rounded-lg">
          {/* Objetivo de Tratamiento */}
          <CheckboxGroup
            label="Objetivo de Tratamiento"
            name="objetivo_tratamiento"
            options={ld.ot || {}}
            value={formData.objetivo_tratamiento || []}
            onChange={(val) => handleSelectChange('objetivo_tratamiento', val)}
            otrosValue={formData.objetivo_tratamiento_otros}
            onOtrosChange={(val) => handleSelectChange('objetivo_tratamiento_otros', val)}
            required
            showError={errors.objetivo_tratamiento}
            showErrorOtros={errors.objetivo_tratamiento_otros}
          />

          {/* Justificación de Inclusión */}
          <CheckboxGroup
            label="Justificación de Inclusión"
            name="justificacion_inc"
            options={ld.ji || {}}
            value={formData.justificacion_inc || []}
            onChange={(val) => handleSelectChange('justificacion_inc', val)}
            otrosValue={formData.justificacion_inc_otros}
            onOtrosChange={(val) => handleSelectChange('justificacion_inc_otros', val)}
            required
            showError={errors.justificacion_inc}
            showErrorOtros={errors.justificacion_inc_otros}
          />
        </div>

        {/* Restricciones de Uso (RadioButtonGroup) */}
        <div className="col-span-2 shadow-lg bg-white dark:bg-slate-700 p-3 rounded-lg">
          <RadioButtonGroup
            label="Restricciones de Uso"
            name="restricciones_uso"
            options={ld.rs || {}}
            value={formData.restricciones_uso?.[0] || ''}
            onChange={(val) => handleSelectChange('restricciones_uso', [val])}
            required
            showError={errors.restricciones_uso}
          />
        </div>

        {/* Sección de Evidencias (Multi-archivo) */}
        <div className="grid grid-cols-2 gap-6 col-span-2 shadow-lg bg-white dark:bg-slate-700 p-4 rounded-lg">
          <FileInput
            label="Evidencia Terapéutica"
            name="evidencia_terapeutica_files"
            multiple={true}
            maxFiles={3}
            existingFiles={formData.evidencia_terapeutica || []}
            onChange={(files) => onChange({ ...formData, evidencia_terapeutica_nuevos: files })}
            onRemoveExisting={(file) => handleRemoveExisting('evidencia_terapeutica', file)}
            required={true}
            showError={errors.evidencia_terapeutica}
            errorMessage="Debe incluir al menos un archivo de evidencia terapéutica"
          />

          <FileInput
            label="Evidencia Farmacoeconómica"
            name="evidencia_farmacoeconomica_files"
            multiple={true}
            maxFiles={3}
            existingFiles={formData.evidencia_farmacoeconomica || []}
            onChange={(files) => onChange({ ...formData, evidencia_farmacoeconomica_nuevos: files })}
            onRemoveExisting={(file) => handleRemoveExisting('evidencia_farmacoeconomica', file)}
            required={true}
            showError={errors.evidencia_farmacoeconomica}
            errorMessage="Debe incluir al menos un archivo de evidencia farmacoeconómica"
          />
        </div>

        {/* Protocolo URL */}
        <div className="col-span-2 shadow-lg bg-white dark:bg-slate-700 p-3 rounded-lg">
          <TextInput
            label="URL Protocolo o Guía Clínica"
            name="protocolo_url"
            placeholder="https://ejemplo.com/protocolo.pdf"
            value={formData.protocolo_url}
            onChange={handleInputChange}
            required={true}
            showError={errors.protocolo_url}
          />
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 col-span-2 shadow-lg bg-white dark:bg-slate-700 p-3 rounded-lg'>
          {/* Interacciones y Contraindicaciones */}
          <TextInput
            label="Interacciones de relevancia clínica"
            name="interacciones"
            type="textarea"
            value={formData.interacciones}
            onChange={handleInputChange}
            rows="2"
            required
            showError={errors.interacciones}
          />

          <TextInput
            label="Contraindicaciones / Precauciones especiales de uso"
            name="contraindicaciones"
            type="textarea"
            value={formData.contraindicaciones}
            onChange={handleInputChange}
            rows="2"
            required
            showError={errors.contraindicaciones}
          />
        </div>
      </div>
    </div>
  );
}
