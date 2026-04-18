import { createContext, useContext, useState, useEffect } from 'react';
import { apiCall } from '../api/api';
import { useAuth } from './AuthContext';

const MenuContext = createContext();

export const useMenu = () => {
  const context = useContext(MenuContext);
  if (!context) {
    throw new Error('useMenu must be used within a MenuProvider');
  }
  return context;
};

export const MenuProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isAuthenticated) {
      fetchMenu();
    } else {
      setMenuItems([]);
    }
  }, [isAuthenticated]);

  const fetchMenu = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiCall('/backnd/menu-data');
      setMenuItems(data);
    } catch (err) {
      console.error('Error fetching menu:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <MenuContext.Provider value={{ menuItems, loading, error, refreshMenu: fetchMenu }}>
      {children}
    </MenuContext.Provider>
  );
};
