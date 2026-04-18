/**
 * SeccionMedicamento - Datos básicos del medicamento a incorporar
 *
 * Campos (7):
 * - nombre_generico
 * - dosis_presentacion
 * - registro_isp
 * - indicaciones_uso
 * - esquema_terapeutico
 * - dosis_maxima
 * - duracion_estimada
 */

import SelectInput from '../../../../components/ui/SelectInput.jsx';
import TextInput from '../../../../components/shared/inputs/TextInput.jsx';

export default function SeccionMedicamento ({ formData = {}, onChange = () => { }, ld = {}, errors = {} }) {

  const handleInputChange = (e) => {
    const { name, value } = e.target;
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

  return (
    <div>
      {/* Título de sección */}
      <div className="bg-emerald-400 dark:bg-emerald-800 text-white py-2 px-3 shadow-lg rounded-lg">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <span className="material-symbols-outlined">medication</span>
          Medicamento a incorporar
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
        {/* Nombre Genérico */}
        <div className="grid grid-cols-1 gap-3 bg-white dark:bg-slate-700 shadow-lg rounded-lg p-3">
          <TextInput
            label="Nombre Genérico"
            name="nombre_generico"
            value={formData.nombre_generico}
            onChange={handleInputChange}
            required
            showError={errors.nombre_generico}
          />

          <div className="grid grid-cols-2 gap-3">
            {/* Dosis de Presentación */}
            <TextInput
              label="Dosis de Presentación"
              name="dosis_presentacion"
              value={formData.dosis_presentacion}
              onChange={handleInputChange}
              required
              showError={errors.dosis_presentacion}
            />
            {/* Dosis Máxima */}
            <TextInput
              label="Dosis Máxima"
              name="dosis_maxima"
              value={formData.dosis_maxima}
              onChange={handleInputChange}
              required
              showError={errors.dosis_maxima}
            />
          </div>
        </div>

        {/* Registro ISP */}
        <div className="grid grid-cols-1 gap-3 bg-white dark:bg-slate-700 shadow-lg rounded-lg p-3">
          <SelectInput
            label="¿Cuenta con Registro ISP?"
            name="registro_isp"
            options={ld.sn || {}}
            defaultValue={formData.registro_isp}
            onValueChange={(val) => handleSelectChange('registro_isp', val)}
            required
            showError={errors.registro_isp}
          />

          {/* Duración Estimada */}
          <TextInput
            label="Duración Estimada del Tratamiento"
            name="duracion_estimada"
            value={formData.duracion_estimada}
            onChange={handleInputChange}
            required
            showError={errors.duracion_estimada}
          />

        </div>
        <div className="grid grid-cols-2 gap-3 col-span-2 bg-white dark:bg-slate-700 shadow-lg rounded-lg p-3">
          {/* Indicaciones de Uso */}
          <TextInput
            label="Indicaciones de Uso"
            name="indicaciones_uso"
            type="textarea"
            value={formData.indicaciones_uso}
            onChange={handleInputChange}
            rows="3"
            showError={errors.indicaciones_uso}
            required
          />

          {/* Esquema Terapéutico */}
          <TextInput
            label="Esquema Terapéutico"
            name="esquema_terapeutico"
            type="textarea"
            value={formData.esquema_terapeutico}
            onChange={handleInputChange}
            rows="3"
            showError={errors.esquema_terapeutico}
            required
          />
        </div>
      </div>
    </div>
  );
}
