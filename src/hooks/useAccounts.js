import { useState, useEffect } from 'react';
import ApiService from '../services/api';

export const useAccounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const userId = localStorage.getItem('userId');
      const data = await ApiService.getAccounts();

      
      const userAccounts = data.filter(account => account.userId === userId);
      setAccounts(userAccounts);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createAccount = async (accountData) => {
    try {
      const newAccount = await ApiService.createAccount(accountData);
      setAccounts(prev => [...prev, newAccount]);
      return newAccount;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const deleteAccount = async (id) => {
    try {
      await ApiService.deleteAccount(id);
      setAccounts(prev => prev.filter(account => account.id !== id));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return { accounts, loading, error, createAccount, deleteAccount, refetch: fetchAccounts };
};