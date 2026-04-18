import { useState } from 'react';
import { apiCall } from '../../../api/api';

export const useLogin = () => {
  const [formData, setFormData] = useState({
    rut: '',
    password: '',
    remember: false
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [generalError, setGeneralError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Limpiar error del campo al escribir
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const login = async () => {
    setLoading(true);
    setErrors({});
    setGeneralError('');

    try {
      // withBacknd = false porque /login está fuera del prefijo /backnd
      //apiCall(url, method, data, headers, withBacknd)
      const response = await apiCall('/login', 'POST', formData, {}, false);

      return { success: true, user: response };
    } catch (error) {
      console.error('Login error:', error);

      if (error.errors) {
        // Errores de validación de Laravel (422)
        setErrors(error.errors);
      } else if (error.message) {
        setGeneralError(error.message);
      } else {
        setGeneralError('Ocurrió un error al intentar ingresar. Por favor intente nuevamente.');
      }

      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  return {
    formData,
    handleChange,
    login,
    errors,
    loading,
    generalError
  };
};
