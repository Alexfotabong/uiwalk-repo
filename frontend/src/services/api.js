import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const api = {
  // Transactions
  getTransactions: async () => {
    try {
      const response = await axios.get(`${API}/transactions`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
      throw error;
    }
  },

  createTransaction: async (transaction) => {
    try {
      const response = await axios.post(`${API}/transactions`, transaction);
      return response.data;
    } catch (error) {
      console.error('Failed to create transaction:', error);
      throw error;
    }
  },

  deleteTransaction: async (transactionId) => {
    try {
      const response = await axios.delete(`${API}/transactions/${transactionId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to delete transaction:', error);
      throw error;
    }
  },

  // Categories
  getCategories: async () => {
    try {
      const response = await axios.get(`${API}/categories`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      throw error;
    }
  },

  // Statistics
  getStatistics: async () => {
    try {
      const response = await axios.get(`${API}/statistics`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch statistics:', error);
      throw error;
    }
  }
};