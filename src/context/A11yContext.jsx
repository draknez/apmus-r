import { createContext, useContext, useState, useEffect } from 'react';
import { apiCall } from '../api/api';

const A11yContext = createContext();

export function useA11y() {
  return useContext(A11yContext);
}

export const A11yProvider = ({ children }) => {
  // Configuración inicial desde Blade
  const config = window.APMUS || {};

  // ========================================================================
  // ESTADO: TEMA (DARK MODE)
  // ========================================================================
  const [theme, setTheme] = useState(() => {
    // 1. Preferencia guardada en localStorage (si es guest)
    if (!config.isAuthenticated) {
      return localStorage.getItem(config.storageKeys?.theme) || 'light';
    }
    // 2. Si está autenticado, asumimos que Laravel ya renderizó la clase 'dark' si correspondía
    // O podríamos leerlo de una prop inyectada, pero chequear la clase html es seguro
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  });

  // ========================================================================
  // ESTADO: TAMAÑO DE FUENTE
  // ========================================================================
  const DEFAULT_FONT_SIZE = 15;
  const MIN_FONT_SIZE = 10;
  const MAX_FONT_SIZE = 28;

  const [fontSize, setFontSize] = useState(() => {
    if (config.isAuthenticated) {
      return config.user?.font_size ? parseInt(config.user.font_size) : DEFAULT_FONT_SIZE;
    }
    const saved = localStorage.getItem(config.storageKeys?.fontSize);
    return saved ? parseInt(saved) : DEFAULT_FONT_SIZE;
  });

  // ========================================================================
  // EFECTOS Y HANDLERS
  // ========================================================================

  // Aplicar Tema
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Aplicar Fuente (CSS Variable para React)
  useEffect(() => {
    document.documentElement.style.setProperty('--app-font-size', `${fontSize}px`);
    // También aplicar a la clase legacy por compatibilidad si hay elementos híbridos
    document.documentElement.style.fontSize = `${fontSize}px`; // Ajuste global base
  }, [fontSize]);


  // Toggle Tema
  const toggleTheme = async () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);

    // Persistencia
    if (!config.isAuthenticated) {
      localStorage.setItem(config.storageKeys?.theme, newTheme);
    } else if (config.routes?.toggleDarkMode) {
      try {
        await apiCall(config.routes.toggleDarkMode, 'POST', { theme: newTheme === 'dark' ? 1 : 0 });
      } catch (error) {
        console.error('Error guardando tema:', error);
      }
    }
  };

  // Manejo Fuente
  const increaseFontSize = () => {
    if (fontSize < MAX_FONT_SIZE) updateFontSize(fontSize + 2);
  };

  const decreaseFontSize = () => {
    if (fontSize > MIN_FONT_SIZE) updateFontSize(fontSize - 2);
  };

  const resetFontSize = () => {
    updateFontSize(DEFAULT_FONT_SIZE);
  };

  const updateFontSize = async (newSize) => {
    setFontSize(newSize);

    if (!config.isAuthenticated) {
      localStorage.setItem(config.storageKeys?.fontSize, newSize);
    } else if (config.routes?.updateFontSize) {
      // Implementación guardado en DB
      try {
        await apiCall(config.routes.updateFontSize, 'POST', { font_size: newSize });
      } catch (error) {
        console.error('Error guardando tamaño de fuente:', error);
      }
    }
  };

  const value = {
    theme,
    toggleTheme,
    fontSize,
    increaseFontSize,
    decreaseFontSize,
    resetFontSize,
    ip: config.ip,
    isAuthenticated: config.isAuthenticated
  };

  return (
    <A11yContext.Provider value={value}>
      {children}
    </A11yContext.Provider>
  );
};
