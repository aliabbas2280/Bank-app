import { useState, useEffect } from 'react';
import { STORAGE_KEYS } from '../constants';
import ApiService from '../services/api';

export const useUser = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const userId = localStorage.getItem('userId');
      if (userId) {
        const userData = await ApiService.getUser(userId);
        setUser(userData);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (userData) => {
    try {
      const userId = user?.id || localStorage.getItem('userId');
      const updatedUser = await ApiService.updateUser(userId, userData);
      setUser(updatedUser);
      return updatedUser;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return { user, loading, error, updateUser, refetch: fetchUser };
};