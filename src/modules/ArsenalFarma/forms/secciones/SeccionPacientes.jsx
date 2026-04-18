import TextInput from '../../../../components/shared/inputs/TextInput';
import SelectInput from '../../../../components/ui/SelectInput';

/**
 * SeccionPacientes - Información sobre pacientes
 *
 * Basado en la tabla af_pacientes
 */
export default function SeccionPacientes ({
  formData = {},
  errors = {},
  onChange = () => { },
  ld = {}
}) {

  /**
   * Manejador para inputs de texto/número
   */
  const handleInputChange = (e) => {
    let { name, value, type } = e.target;

    // Si es tipo número, asegurar que no sea negativo
    if (type === 'number' && value < 0) {
      value = 0;
    }

    onChange({ [name]: value });
  };

  /**
   * Manejador para selects
   */
  const handleSelectChange = (name, value) => {
    onChange({ [name]: value });
  };

  return (
    <div>
      {/* Título de sección */}
      <div className="bg-sky-500 dark:bg-sky-800 text-white py-2 px-3 mb-3 rounded-lg shadow-lg">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <span className="material-symbols-outlined">groups</span>
          Datos de Pacientes
        </h3>
      </div>

      {/* Contenido */}
      <div className="grid grid-cols-2 gap-6">
        {/* Estimación de casos */}
        <div className="flex gap-4 bg-white dark:bg-slate-700 p-3 rounded-lg shadow-lg">
          <TextInput
            label="Casos anuales estimados"
            name="casos_anuales"
            type="number"
            min="0"
            value={formData.casos_anuales}
            onChange={handleInputChange}
            required
            showError={errors.casos_anuales}
          />
          <TextInput
            label="Casos mensuales estimados"
            name="casos_mensuales"
            type="number"
            min="0"
            value={formData.casos_mensuales}
            onChange={handleInputChange}
            required
            showError={errors.casos_mensuales}
          />
          <TextInput
            label="Casos nuevos por mes"
            name="casos_nuevos_mes"
            type="number"
            min="0"
            value={formData.casos_nuevos_mes}
            onChange={handleInputChange}
            required
            showError={errors.casos_nuevos_mes}
          />
        </div>

        {/* Criterios */}
        <div className="flex gap-4 bg-white dark:bg-slate-700 p-3 rounded-lg shadow-lg">
          <TextInput
            label="Criterios de inclusión"
            name="inc_criterios"
            type="textarea"
            rows={4}
            value={formData.inc_criterios}
            onChange={handleInputChange}
            required
            showError={errors.inc_criterios}
            placeholder="Describa los criterios para incluir pacientes en el tratamiento..."
          />
          <TextInput
            label="Criterios de exclusión"
            name="exc_criterios"
            type="textarea"
            rows={4}
            value={formData.exc_criterios}
            onChange={handleInputChange}
            required
            showError={errors.exc_criterios}
            placeholder="Describa los criterios para excluir pacientes del tratamiento..."
          />
        </div>

        {/* Seguridades */}
        <div className="flex gap-4 bg-white dark:bg-slate-700 p-3 rounded-lg shadow-lg">
          <SelectInput
            label="Seguro en Embarazo/Lactancia"
            name="seguro_emb_lact"
            options={ld.sn}
            defaultValue={formData.seguro_emb_lact}
            onValueChange={(val) => handleSelectChange('seguro_emb_lact', val)}
            required
            showError={errors.seguro_emb_lact}
          />
          <SelectInput
            label="Seguro en Edad Fértil"
            name="seguro_edad_fertil"
            options={ld.sn}
            defaultValue={formData.seguro_edad_fertil}
            onValueChange={(val) => handleSelectChange('seguro_edad_fertil', val)}
            required
            showError={errors.seguro_edad_fertil}
          />
        </div>

        {/* Mediciones */}
        <div className="flex gap-4 bg-white dark:bg-slate-700 p-3 rounded-lg shadow-lg">
          <TextInput
            label="Medición de Seguridad"
            name="medicion_seguridad"
            type="textarea"
            rows={3}
            value={formData.medicion_seguridad}
            onChange={handleInputChange}
            required
            showError={errors.medicion_seguridad}
            placeholder="Método o parámetros para medir la seguridad..."
          />
          <TextInput
            label="Medición de Resultado"
            name="medicion_resultado"
            type="textarea"
            rows={3}
            value={formData.medicion_resultado}
            onChange={handleInputChange}
            required
            showError={errors.medicion_resultado}
            placeholder="Método o parámetros para medir los resultados clínicos..."
          />
        </div>
      </div>
    </div>
  );
}
