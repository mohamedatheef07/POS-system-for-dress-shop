import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const SettingsContext = createContext(null);

export const SettingsProvider = ({ children }) => {
  const { token } = useAuth();
  const [settings, setSettings] = useState({
    shop_name: 'NEW MALLIKAS',
    shop_address: 'Main Street, Manana, Kalawana, Ratnapura, Sri Lanka',
    shop_phone: '+94 45 225 5588',
    tax_percentage: '8.00',
    currency: 'Rs.',
    receipt_footer: 'Thank you for shopping with NEW MALLIKAS! Come again.'
  });
  const [loading, setLoading] = useState(true);

  // Fetch settings once user is logged in
  useEffect(() => {
    const fetchSettings = async () => {
      if (token) {
        try {
          const res = await api.get('/settings');
          if (res.data.success && res.data.data) {
            // merge with defaults
            setSettings(prev => ({ ...prev, ...res.data.data }));
          }
        } catch (err) {
          console.error('Failed to load shop settings:', err);
        }
      }
      setLoading(false);
    };

    fetchSettings();
  }, [token]);

  // Update Settings
  const updateSettings = async (newSettings) => {
    try {
      const res = await api.put('/settings', newSettings);
      if (res.data.success) {
        setSettings(res.data.data);
        return { success: true };
      }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Failed to update system settings.'
      };
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, loading, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
