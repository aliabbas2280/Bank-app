import { useState, useEffect } from 'react';
import ApiService from '../services/api';

export const useTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const data = await ApiService.getTransactions();
      setTransactions(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createTransaction = async (transactionData) => {
    try {
      console.log('Creating transaction with data:', transactionData);
      const newTransaction = await ApiService.createTransaction(transactionData);
      setTransactions(prev => [...prev, newTransaction]);
      return newTransaction;
    } catch (err) {
      console.error('Create transaction error:', err);
      setError(err.message);
      throw err;
    }
  };

  return { transactions, loading, error, createTransaction, refetch: fetchTransactions };
};