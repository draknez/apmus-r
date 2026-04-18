import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { usersApi } from '../services/usersApi';
import TextInput from '../../../components/shared/inputs/TextInput';
import SelectInput from '../../../components/ui/SelectInput';
import Select2Input from '../../../components/shared/inputs/Select2Input';
import Checkbox from '../../../components/shared/inputs/Checkbox';
import PageTitle from '../../../components/ui/PageTitle';

const UserForm = ({ mode = 'create' }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(mode === 'edit');
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    rut: '',
    name: '',
    sec_name: '',
    last_name: '',
    sec_last_name: '',
    email: '',
    cargo: '',
    usr_uni_id: '',
    usr_pis_id: '',
    usr_rl_id: '',
    usr_roles_adicionales: [],
    usr_slc_perm: false,
    usr_arch_perm: false,
    password: '',
    password_confirmation: ''
  });

  const [metadata, setMetadata] = useState({
    unidades: {},
    roles: {},
    rolesAdicionales: {},
    edificios: [],
    pisos: []
  });

  const [selectedEdificio, setSelectedEdificio] = useState('');
  const [errors, setErrors] = useState({});

  // Cargar metadatos (unidades, roles, etc)
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const data = await usersApi.getFormData();
        setMetadata(data);
      } catch (error) {
        console.error('Error fetching metadata:', error);
      }
    };
    fetchMetadata();
  }, []);

  // Cargar datos del usuario si es modo edición
  useEffect(() => {
    if (mode === 'edit' && id) {
      const fetchUser = async () => {
        try {
          const data = await usersApi.show(id);
          const user = data.user;
          setFormData({
            ...user,
            sec_name: user.sec_name || '',
            sec_last_name: user.sec_last_name || '',
            cargo: user.cargo || '',
            usr_uni_id: user.usr_uni_id || '',
            usr_pis_id: user.usr_pis_id || '',
            usr_roles_adicionales: (data.rolesAsignados || []).map(Number),
            usr_rl_id: data.rolPrincipalId || '',
            usr_slc_perm: data.permisos.slc,
            usr_arch_perm: data.permisos.arch,
            password: '',
            password_confirmation: ''
          });

          if (user.usr_pis_id) {
            // Encontrar el edificio del piso
            const dataMetadata = await usersApi.getFormData();
            const piso = dataMetadata.pisos.find(p => p.pis_id == user.usr_pis_id);
            if (piso) setSelectedEdificio(piso.pis_edf_id);
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchUser();
    }
  }, [mode, id]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (value === null ? '' : value)
    }));

    // Limpiar error al escribir
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleRolesAdicionalesChange = (roles) => {
    setFormData(prev => ({ ...prev, usr_roles_adicionales: roles || [] }));
  };

  const handleRutBlur = async () => {
    if (mode === 'create' && formData.rut.length > 5) {
      try {
        const response = await usersApi.buscarPorRut(formData.rut);
        if (response.success && response.user) {
          const user = response.user;
          // Autocompletar para reactivación
          setFormData(prev => ({
            ...prev,
            name: user.name,
            last_name: user.last_name,
            sec_last_name: user.sec_last_name,
            email: user.email,
            cargo: user.cargo,
            usr_rl_id: user.usr_rl_id
          }));
          alert('Se ha encontrado un funcionario inactivo con este RUT. Los datos se han autocompletado para su reactivación.');
        }
      } catch (error) {
        console.error('Error searching user by RUT:', error);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    try {
      const payload = {
        ...formData,
        usr_slc_perm: formData.usr_slc_perm ? 'on' : 'off',
        usr_arch_perm: formData.usr_arch_perm ? 'on' : 'off',
      };

      const response = mode === 'create'
        ? await usersApi.store(payload)
        : await usersApi.update(id, payload);

      if (response.success) {
        navigate('/workspace/usr');
      }
    } catch (error) {
      console.error('Error al guardar:', error);
      if (error.data?.errors) {
        setErrors(error.data.errors);
        console.table(error.data.errors);
      } else {
        alert(error.message || 'Error al guardar el usuario');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Cargando datos del funcionario...</div>;

  return (
    <div className="p-3 max-w-5xl mx-auto">
      <div className="flex items-center mb-3 gap-3">
        <button
          onClick={() => navigate('/workspace/usr')}
          className="bg-slate-300 hover:bg-slate-200 dark:bg-slate-500 dark:hover:bg-slate-300 rounded-full transition-colors flex p-2"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <PageTitle>{mode === 'create' ? 'Crear Nuevo Funcionario' : 'Editar Funcionario'}</PageTitle>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Datos Personales */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-3">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center">
            <span className="material-symbols-outlined mr-2 text-emerald-500">person</span>
            Datos Personales
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput
              label="RUT"
              name="rut"
              value={formData.rut}
              onChange={handleInputChange}
              onBlur={handleRutBlur}
              showError={!!errors.rut}
              errorMessage={errors.rut?.[0]}
              placeholder="12345678-9"
              required
              disabled={mode === 'edit'}
            />
            <TextInput
              label="Email Institucional"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              showError={!!errors.email}
              errorMessage={errors.email?.[0]}
              placeholder="ejemplo@salud.gob.cl"
              required
            />
            <TextInput
              label="Primer Nombre"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              showError={!!errors.name}
              errorMessage={errors.name?.[0]}
              required
            />
            <TextInput
              label="Segundo Nombre (Opcional)"
              name="sec_name"
              value={formData.sec_name}
              onChange={handleInputChange}
              showError={!!errors.sec_name}
              errorMessage={errors.sec_name?.[0]}
            />
            <TextInput
              label="Apellido Paterno"
              name="last_name"
              value={formData.last_name}
              onChange={handleInputChange}
              showError={!!errors.last_name}
              errorMessage={errors.last_name?.[0]}
              required
            />
            <TextInput
              label="Apellido Materno"
              name="sec_last_name"
              value={formData.sec_last_name}
              onChange={handleInputChange}
              showError={!!errors.sec_last_name}
              errorMessage={errors.sec_last_name?.[0]}
            />
          </div>
        </div>

        {/* Datos Institucionales */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-3">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center">
            <span className="material-symbols-outlined mr-2 text-blue-500">corporate_fare</span>
            Datos Institucionales
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select2Input
              label="Unidad"
              name="usr_uni_id"
              defaultValue={formData.usr_uni_id}
              onValueChange={(val) => handleInputChange({ target: { name: 'usr_uni_id', value: val } })}
              options={metadata.unidades}
              showError={!!errors.usr_uni_id}
              errorMessage={errors.usr_uni_id?.[0]}
              required
              width="100%"
              placeholder="Buscar unidad..."
            />
            <TextInput
              label="Cargo"
              name="cargo"
              value={formData.cargo}
              onChange={handleInputChange}
              showError={!!errors.cargo}
              errorMessage={errors.cargo?.[0]}
            />
            <Select2Input
              label="Edificio"
              width="100%"
              defaultValue={selectedEdificio}
              onValueChange={(val) => setSelectedEdificio(val)}
              options={metadata.edificios.reduce((acc, e) => ({ ...acc, [e.edf_id]: e.edf_nombre }), {})}
              placeholder="Seleccione edificio..."
              allowClear
            />
            <SelectInput
              label="Piso"
              name="usr_pis_id"
              defaultValue={formData.usr_pis_id}
              onValueChange={(val) => handleInputChange({ target: { name: 'usr_pis_id', value: val } })}
              options={metadata.pisos
                .filter(p => !selectedEdificio || p.pis_edf_id == selectedEdificio)
                .reduce((acc, p) => ({ ...acc, [p.pis_id]: p.pis_nombre }), {})}
              showError={!!errors.usr_pis_id}
              errorMessage={errors.usr_pis_id?.[0]}
              disabled={!selectedEdificio}
              required
            />
          </div>
        </div>

        {/* Roles y Privilegios */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-3">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center">
            <span className="material-symbols-outlined mr-2 text-orange-500">admin_panel_settings</span>
            Roles y Privilegios
          </h3>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SelectInput
                label="Rol Principal"
                name="usr_rl_id"
                defaultValue={formData.usr_rl_id}
                onValueChange={(val) => handleInputChange({ target: { name: 'usr_rl_id', value: val } })}
                options={metadata.roles}
                showError={!!errors.usr_rl_id}
                errorMessage={errors.usr_rl_id?.[0]}
                required
              />
            </div>

            {Object.keys(metadata.rolesAdicionales).length > 0 && (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Roles Adicionales
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 p-4 bg-slate-50 dark:bg-slate-700/30 rounded-lg border border-slate-100 dark:border-slate-700">
                  {Object.entries(metadata.rolesAdicionales).map(([roleId, roleName]) => {
                    const isChecked = formData.usr_roles_adicionales.includes(parseInt(roleId));
                    return (
                      <Checkbox
                        key={roleId}
                        label={roleName}
                        checked={isChecked}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          const currentRoles = [...formData.usr_roles_adicionales];
                          const id = parseInt(roleId);

                          if (checked && !currentRoles.includes(id)) {
                            handleRolesAdicionalesChange([...currentRoles, id]);
                          } else if (!checked) {
                            handleRolesAdicionalesChange(currentRoles.filter(r => r !== id));
                          }
                        }}
                      />
                    );
                  })}
                </div>
                {errors.usr_roles_adicionales && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400 font-semibold flex items-center gap-1">
                    <span className="material-symbols-outlined text-xs">error</span>
                    {errors.usr_roles_adicionales[0]}
                  </p>
                )}
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                Permisos de Módulo
              </label>
              <div className="flex flex-wrap gap-6">
                <Checkbox
                  label="Solicitudes TIC (Ver Solicitudes)"
                  checked={formData.usr_slc_perm}
                  onChange={(e) => handleInputChange({ target: { name: 'usr_slc_perm', type: 'checkbox', checked: e.target.checked } })}
                />
                <Checkbox
                  label="Módulo de Archivos (Publicar)"
                  checked={formData.usr_arch_perm}
                  onChange={(e) => handleInputChange({ target: { name: 'usr_arch_perm', type: 'checkbox', checked: e.target.checked } })}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Acciones */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/workspace/usr')}
            className="px-6 py-2 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className={`px-8 py-2 bg-emerald-600 text-white rounded-lg font-medium shadow-sm hover:bg-emerald-700 transition-all flex items-center ${saving ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {saving && (
              <span className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
            )}
            {mode === 'create' ? 'Crear Funcionario' : 'Guardar Cambios'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserForm;
