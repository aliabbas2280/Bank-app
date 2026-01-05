import { useState } from 'react';
import { STORAGE_KEYS } from '../constants';
import ApiService from '../services/api';

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const users = await ApiService.getUserByEmail(email.toLowerCase().trim());
      const validUser = users.find(user => user.password === password.trim());
      
      if (validUser) {
        localStorage.setItem('userId', validUser.id);
        localStorage.setItem('userEmail', validUser.email);
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify({ 
          id: validUser.id,
          email: validUser.email, 
          name: validUser.name,
          loggedIn: true 
        }));
        return validUser;
      } else {
        throw new Error('Invalid email or password');
      }
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (userData) => {
    setLoading(true);
    setError(null);
    try {
      const newUser = await ApiService.createUser({
        ...userData,
        email: userData.email.toLowerCase(),
        role: 'user'
      });
      return newUser;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem('userId');
    localStorage.removeItem('userEmail');
  };

  return { login, signup, logout, loading, error };
};