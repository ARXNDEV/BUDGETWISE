import { useState, useCallback } from 'react';
// import { supabase } from '../supabaseClient';
import { useAuth } from '../context/AuthContext';

export const useTransactions = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({ income: 0, expense: 0, balance: 0, categoryBreakdown: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const calculateSummary = (txs) => {
    let income = 0;
    let expense = 0;
    const catMap = {};

    txs.forEach(t => {
      const amount = Number(t.amount);
      if (t.type === 'income') {
        income += amount;
      } else {
        expense += amount;
        catMap[t.category] = (catMap[t.category] || 0) + amount;
      }
    });

    const categoryBreakdown = Object.entries(catMap)
      .map(([id, total]) => ({ _id: id, total }))
      .sort((a, b) => b.total - a.total);

    setSummary({
      income,
      expense,
      balance: income - expense,
      categoryBreakdown
    });
  };

  const loadFromLocalStorage = () => {
    try {
      const stored = localStorage.getItem(`transactions_${user?.id || 'temp'}`);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  };

  const saveToLocalStorage = (txs) => {
    try {
      localStorage.setItem(`transactions_${user?.id || 'temp'}`, JSON.stringify(txs));
    } catch (e) { }
  };

  const fetchTransactions = useCallback(async (filters = {}) => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      // Simulate network request
      await new Promise(resolve => setTimeout(resolve, 300));

      let allData = loadFromLocalStorage();
      let txs = [...allData];

      if (filters.type) txs = txs.filter(t => t.type === filters.type);
      if (filters.startDate) txs = txs.filter(t => new Date(t.date) >= new Date(filters.startDate));
      if (filters.endDate) txs = txs.filter(t => new Date(t.date) <= new Date(filters.endDate));

      // sort by date descending
      txs.sort((a, b) => new Date(b.date) - new Date(a.date));

      if (filters.limit) txs = txs.slice(0, filters.limit);

      setTransactions(txs);
      calculateSummary(allData);

    } catch (err) {
      setError('Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  }, [user]);

  const addTransaction = useCallback(async (transactionData) => {
    if (!user) return;
    const newTx = {
      ...transactionData,
      id: Date.now().toString(),
      _id: Date.now().toString(),
      user_id: user.id,
      created_at: new Date().toISOString()
    };

    const allTxs = loadFromLocalStorage();
    allTxs.push(newTx);
    saveToLocalStorage(allTxs);

    setTransactions((prev) => [newTx, ...prev]);
    calculateSummary(allTxs);
    return newTx;
  }, [user]);

  const updateTransaction = useCallback(async (id, updates) => {
    let allTxs = loadFromLocalStorage();
    const index = allTxs.findIndex(t => t.id === id || t._id === id);
    if (index === -1) return;

    const updatedTx = { ...allTxs[index], ...updates };
    allTxs[index] = updatedTx;
    saveToLocalStorage(allTxs);

    setTransactions((prev) => prev.map((t) => (t.id === id || t._id === id ? updatedTx : t)));
    calculateSummary(allTxs);
    return updatedTx;
  }, [user]);

  const deleteTransaction = useCallback(async (id) => {
    let allTxs = loadFromLocalStorage();
    allTxs = allTxs.filter(t => t.id !== id && t._id !== id);
    saveToLocalStorage(allTxs);

    setTransactions((prev) => prev.filter((t) => t.id !== id && t._id !== id));
    calculateSummary(allTxs);
  }, [user]);

  return {
    transactions,
    summary,
    loading,
    error,
    fetchTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  };
};
