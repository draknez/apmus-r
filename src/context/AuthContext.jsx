import { createContext, useContext, useState, useEffect } from 'react';
import { apiCall, getAppPrefix } from '../api/api';

// Contexto para compartir el estado de autenticación en toda la app
const AuthContext = createContext();

// Hook personalizado para acceder al contexto de autenticación
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Componente proveedor que envuelve la aplicación y gestiona el estado de autenticación
export const AuthProvider = ({ children }) => {
  // Almacena la información del usuario autenticado (id, nombre, email, etc.)
  const [user, setUser] = useState(null);

  // Indica si el usuario ha iniciado sesión correctamente (true/false)
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Estado de carga inicial mientras se verifica la sesión
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Leer configuración inyectada desde Blade (window.APMUS)
    if (window.APMUS) {
      setIsAuthenticated(!!window.APMUS.isAuthenticated);
      if (window.APMUS.user) {
        setUser(window.APMUS.user);
      }
    }
    setLoading(false);
  }, []);

  // Función para redirigir al login de Laravel
  const login = () => {
    // Redirigir al login de Laravel
    window.location.href = '/apmus/react/login';
  };

  // Función para cerrar sesión via API y redirigir
  const logout = async () => {
    try {
      // Intentar logout via API
      await apiCall('/logout', 'POST');
    } catch (error) {
      console.warn('Logout API failed, falling back to redirect', error);
    } finally {
      // Forzar redirección a /react (Home de la SPA)
      window.location.href = `${getAppPrefix()}/react`;
    }
  };

  // Valores y funciones expuestos a los consumidores del contexto
  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
