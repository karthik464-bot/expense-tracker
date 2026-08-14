import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8080/api', // Ensure port matches your Spring Boot server
});

export const api = {
  // --- Admin / User Management ---
  getUsers: async () => {
    const res = await API.get('/admin/users');
    return res.data;
  },
  toggleUserStatus: async (id) => {
    const res = await API.put(`/admin/users/${id}/toggle-status`);
    return res.data;
  },
  deleteUser: async (id) => {
    const res = await API.delete(`/admin/users/${id}`);
    return res.data;
  },

  // --- Expenses ---
  getExpenses: async (userId, filters = {}) => {
    const params = { userId };
    if (filters.title && filters.title.trim()) params.title = filters.title.trim();
    if (filters.categoryId) params.categoryId = filters.categoryId;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;

    const res = await API.get('/expenses', { params });
    return res.data;
  },
  createExpense: async (expense, userId) => {
    const res = await API.post(`/expenses?userId=${userId}`, expense);
    return res.data;
  },
  updateExpense: async (id, expense, userId) => {
    const res = await API.put(`/expenses/${id}?userId=${userId}`, expense);
    return res.data;
  },
  deleteExpense: async (id) => {
    const res = await API.delete(`/expenses/${id}`);
    return res.data;
  },

  // --- Categories ---
  getCategories: async (userId) => {
    const res = await API.get('/categories', { params: { userId } });
    return res.data;
  },
  createCategory: async (category, userId) => {
    const res = await API.post(`/categories?userId=${userId}`, category);
    return res.data;
  },
  updateCategory: async (id, category, userId) => {
    const res = await API.put(`/categories/${id}?userId=${userId}`, category);
    return res.data;
  },
  deleteCategory: async (id) => {
    const res = await API.delete(`/categories/${id}`);
    return res.data;
  },

  // --- Authentication ---
  login: async (credentials) => {
    const res = await API.post('/auth/login', credentials);
    return res.data;
  },
  register: async (userData) => {
    const res = await API.post('/auth/register', userData);
    return res.data;
  },

  // --- Dashboard & Reports ---
  getDashboard: async (userId) => {
    const res = await API.get('/dashboard', { params: { userId } });
    return res.data;
  },
  getMonthlyReports: async (userId) => {
    const res = await API.get('/reports/monthly', { params: { userId } });
    return res.data;
  }
};