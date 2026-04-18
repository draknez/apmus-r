import RadioButtonGroup from '../../../../components/shared/inputs/RadioButtonGroup.jsx';
import TextInput from '../../../../components/shared/inputs/TextInput.jsx';

/**
 * SeccionTratamiento - Información del tratamiento actual
 */
export default function SeccionTratamiento({
  formData = {},
  onChange = () => { },
  errors = {}
}) {
  // Helpers para manejo de cambios anidados (JSON)

  // Cambio en valor principal (Radio Si/No)
  const handleJsonRadioChange = (field, value) => {
    // Si cambia a "No" (0), limpiamos el detalle
    const currentData = formData[field] || {};
    const newData = {
      ...currentData,
      value: value,
      // Limpiar detalle si es '0' (No)
      ...(value === '0' ? (field === 'reportes_ef_adversos' ? { cantidad: '' } : { detalle: '' }) : {})
    };

    onChange({
      ...formData,
      [field]: newData
    });
  };

  // Cambio en detalle (Input texto/numero)
  const handleJsonDetailChange = (field, detailKey, value) => {
    const currentData = formData[field] || { value: '1' }; // Asumimos si escribe es porque es '1'
    onChange({
      ...formData,
      [field]: {
        ...currentData,
        [detailKey]: value
      }
    });
  };

  // Cambio simple
  const handleSimpleChange = (e) => {
    const { name, value } = e.target;
    onChange({
      ...formData,
      [name]: value
    });
  };

  const handleRadioSimpleChange = (name, value) => {
    onChange({
      ...formData,
      [name]: value
    });
  };

  return (
    <div className=" mb-6">
      {/* Título de sección */}
      <div className="bg-teal-400 dark:bg-teal-800 text-white  py-2 px-3 mb-3 rounded-lg shadow-lg">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <span className="material-symbols-outlined">healing</span>
          Tratamiento Actual
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-3">

        <div className="flex gap-3 items-center justify-center">
          {/* 1. ¿Existe Tratamiento Actual? (JSON) */}
          <div className="bg-slate-50 dark:bg-slate-700 p-3 rounded-lg shadow-lg w-full">
            <RadioButtonGroup
              label="1. ¿Existe tratamiento actual para la indicación solicitada?"
              name="existe_trat_actual"
              options={{ '1': 'Sí', '0': 'No' }}
              value={formData.existe_trat_actual?.value ?? ''}
              onChange={(val) => handleJsonRadioChange('existe_trat_actual', val)}
              required
              showError={errors.existe_trat_actual}
              errorMessage="Debe indicar si existe tratamiento"
            />

            {/* Condicional: Cuál */}
            {formData.existe_trat_actual?.value === '1' && (
              <div className="pl-4 border-l-4 border-teal-500 animate-fadeIn mt-3">
                <TextInput
                  label="¿Cuál?"
                  name="existe_trat_actual_detalle" // Nombre dummy, manejado manualmente
                  value={formData.existe_trat_actual?.detalle || ''}
                  onChange={(e) => handleJsonDetailChange('existe_trat_actual', 'detalle', e.target.value)}
                  placeholder="Describa el tratamiento actual..."
                  required
                  showError={errors.existe_trat_actual_detalle}
                  errorMessage="Debe especificar el tratamiento"
                />
              </div>
            )}
          </div>

          {/* 4. Reportes de Efectos Adversos */}
          <div className="bg-slate-50 dark:bg-slate-700 p-3 rounded-lg shadow-lg w-full">
            <RadioButtonGroup
              label="4. Existencia de reportes de efectos adversos en el hospital"
              name="reportes_ef_adversos"
              options={{ '1': 'Sí', '0': 'No' }}
              value={formData.reportes_ef_adversos?.value ?? ''}
              onChange={(val) => handleJsonRadioChange('reportes_ef_adversos', val)}
              required
              showError={errors.reportes_ef_adversos}
            />

            {/* Condicional: Cantidad */}
            {formData.reportes_ef_adversos?.value === '1' && (
              <div className="pl-4 border-l-4 border-teal-500 animate-fadeIn mt-3">
                <TextInput
                  label="Cantidad"
                  name="reportes_ef_adversos_cantidad"
                  type="number"
                  min="0"
                  value={formData.reportes_ef_adversos?.cantidad || ''}
                  onChange={(e) => handleJsonDetailChange('reportes_ef_adversos', 'cantidad', e.target.value)}
                  placeholder="0"
                  required
                  showError={errors.reportes_ef_adversos_cantidad}
                  errorMessage="Debe indicar la cantidad"
                />
              </div>
            )}
          </div>


          {/* 5. Mantener en Arsenal  */}
          <div className="bg-slate-50 dark:bg-slate-700 p-3 rounded-lg shadow-lg w-full">
            <RadioButtonGroup
              label="¿Se recomienda mantener en el arsenal actual?"
              name="mantener_actual"
              options={{ '1': 'Sí', '0': 'No' }}
              value={formData.mantener_actual !== null ? String(formData.mantener_actual) : ''}
              onChange={(val) => handleRadioSimpleChange('mantener_actual', val)}
              required
              showError={errors.mantener_actual}
            />
          </div>
        </div>

        <div className="flex gap-3">
          {/* 2. Esquema Terapéutico Actual */}
          <div className="bg-slate-50 dark:bg-slate-700 p-3 rounded-lg shadow-lg w-full">
            <TextInput
              label="2. Esquema Terapéutico Actual"
              name="esquema_terapeutico_actual"
              type="textarea"
              rows={3}
              value={formData.esquema_terapeutico_actual || ''}
              onChange={handleSimpleChange}
              placeholder="Dosis, frecuencia, duración..."
              showError={errors.esquema_terapeutico_actual}
              errorMessage="Campo obligatorio"
            />
          </div>

          {/* 3. Tolerabilidad */}
          <div className="bg-slate-50 dark:bg-slate-700 p-3 rounded-lg shadow-lg w-full">
            <TextInput
              label="3. Tolerabilidad del Tratamiento Actual"
              name="tolerabilidad_actual"
              type="textarea"
              rows={3}
              value={formData.tolerabilidad_actual || ''}
              onChange={handleSimpleChange}
              placeholder="Descripción de la tolerabilidad..."
              showError={errors.tolerabilidad_actual}
              errorMessage="Campo obligatorio"
            />
          </div>
        </div>
      </div>
    </div >
  );
}
