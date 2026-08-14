import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Edit2, Trash2, X, RotateCcw } from 'lucide-react';

export default function ExpenseManager({ user }) {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    expenseDate: '',
    categoryId: '',
    description: ''
  });
  const [filters, setFilters] = useState({
    title: '',
    categoryId: '',
    startDate: '',
    endDate: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', msg: '' });

  const userId = user?.id || user?.userId || JSON.parse(localStorage.getItem('user'))?.id;

  useEffect(() => {
    if (userId) {
      loadCategories();
      loadExpenses({});
    } else {
      showFeedback('error', 'Logged in user details are missing ID. Please log out and log back in.');
    }
  }, [userId]);

  const loadCategories = async () => {
    if (!userId) return;
    try {
      const data = await api.getCategories(userId);
      setCategories(data || []);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const loadExpenses = async (appliedFilters = filters) => {
    if (!userId) return;
    try {
      const cleanFilters = {};

      if (appliedFilters.title && appliedFilters.title.trim() !== '') {
        cleanFilters.title = appliedFilters.title.trim();
      }
      if (appliedFilters.startDate) {
        cleanFilters.startDate = appliedFilters.startDate;
      }
      if (appliedFilters.endDate) {
        cleanFilters.endDate = appliedFilters.endDate;
      }

      if (
        appliedFilters.categoryId &&
        appliedFilters.categoryId !== '' &&
        appliedFilters.categoryId !== 'uncategorized'
      ) {
        cleanFilters.categoryId = appliedFilters.categoryId;
      }

      const data = await api.getExpenses(userId, cleanFilters);

      if (appliedFilters.categoryId === 'uncategorized') {
        setExpenses((data || []).filter((exp) => !exp.category && !exp.categoryId));
      } else {
        setExpenses(data || []);
      }
    } catch (err) {
      console.error('Failed to load expenses:', err);
      showFeedback('error', 'Could not load expenses list.');
    }
  };

  const showFeedback = (type, msg) => {
    setFeedback({ type, msg });
    setTimeout(() => setFeedback({ type: '', msg: '' }), 4000);
  };

  const handleSaveExpense = async (e) => {
    e.preventDefault();
    if (!userId) {
      showFeedback('error', 'User ID is missing. Please re-login.');
      return;
    }
    if (!formData.categoryId) {
      showFeedback('error', 'Please choose a category.');
      return;
    }

    const selectedCat = categories.find(
      (cat) => cat.id === parseInt(formData.categoryId, 10)
    );

    const payload = {
      title: formData.title,
      amount: parseFloat(formData.amount),
      expenseDate: formData.expenseDate,
      description: formData.description,
      categoryName: selectedCat ? selectedCat.name : '',
      category: {
        id: parseInt(formData.categoryId, 10),
        name: selectedCat ? selectedCat.name : ''
      }
    };

    try {
      if (editingId) {
        await api.updateExpense(editingId, payload, userId);
        showFeedback('success', 'Expense updated successfully!');
      } else {
        await api.createExpense(payload, userId);
        showFeedback('success', 'Expense created successfully!');
      }

      setFormData({ title: '', amount: '', expenseDate: '', categoryId: '', description: '' });
      setEditingId(null);

      const emptyFilters = { title: '', categoryId: '', startDate: '', endDate: '' };
      setFilters(emptyFilters);
      loadExpenses(emptyFilters);
    } catch (err) {
      const errMsg = err.response?.data?.message || err.response?.data?.error || 'Failed to save expense log.';
      showFeedback('error', errMsg);
    }
  };

  const handleDeleteExpense = async (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        await api.deleteExpense(id);
        showFeedback('success', 'Expense deleted successfully.');
        loadExpenses(filters);
      } catch (err) {
        showFeedback('error', 'Failed to delete expense.');
      }
    }
  };

  const handleApplyFilters = (e) => {
    e.preventDefault();
    loadExpenses(filters);
  };

  const handleResetFilters = () => {
    const emptyFilters = { title: '', categoryId: '', startDate: '', endDate: '' };
    setFilters(emptyFilters);
    loadExpenses(emptyFilters);
  };

  const handleEditClick = (exp) => {
    setEditingId(exp.id);
    setFormData({
      title: exp.title,
      amount: exp.amount,
      expenseDate: exp.expenseDate,
      categoryId: exp.category?.id ? String(exp.category.id) : '',
      description: exp.description || ''
    });
  };

  // Unique list of existing expense titles for auto-suggestions
  const titleSuggestions = [...new Set(expenses.map((exp) => exp.title))];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Create / Edit Form */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-fit">
        <h2 className="text-xl font-bold text-slate-800 mb-5">
          {editingId ? 'Edit Expense Log' : 'Add Expense Log'}
        </h2>

        {feedback.msg && (
          <div className={`p-4 rounded-xl text-sm font-semibold mb-4 ${
            feedback.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
          }`}>
            {feedback.msg}
          </div>
        )}

        <form onSubmit={handleSaveExpense} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Title *</label>
            <input
              type="text"
              required
              list="form-title-suggestions"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Grocery Shopping"
              className="mt-1 w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
            />
            <datalist id="form-title-suggestions">
              {titleSuggestions.map((title, index) => (
                <option key={index} value={title} />
              ))}
            </datalist>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Amount (₹) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                placeholder="0.00"
                className="mt-1 w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Date *</label>
              <input
                type="date"
                required
                value={formData.expenseDate}
                onChange={(e) => setFormData({ ...formData, expenseDate: e.target.value })}
                className="mt-1 w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Category *</label>
            <select
              required
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
              className="mt-1 w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 bg-white"
            >
              <option value="">Choose Category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Description (Optional)</label>
            <textarea
              rows="3"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Additional details..."
              className="mt-1 w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl text-sm transition"
            >
              {editingId ? 'Update Log' : 'Create Log'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setFormData({ title: '', amount: '', expenseDate: '', categoryId: '', description: '' });
                }}
                className="bg-slate-100 hover:bg-slate-200 text-slate-600 p-3 rounded-xl"
              >
                <X size={20} />
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Transactions List & Filters */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-4">
            Search & Dynamic Filters
          </h2>
          <form onSubmit={handleApplyFilters} className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <input
                type="text"
                list="filter-title-suggestions"
                placeholder="Search by title..."
                value={filters.title}
                onChange={(e) => setFilters({ ...filters, title: e.target.value })}
                className="w-full p-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
              />
              <datalist id="filter-title-suggestions">
                {titleSuggestions.map((title, index) => (
                  <option key={index} value={title} />
                ))}
              </datalist>
            </div>

            <select
              value={filters.categoryId}
              onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })}
              className="p-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 bg-white"
            >
              <option value="">All Categories</option>
              <option value="uncategorized">Uncategorized</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              className="p-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
            />
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              className="p-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
            />

            <div className="md:col-span-4 flex gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 bg-slate-800 hover:bg-slate-900 text-white font-semibold py-2.5 rounded-xl text-sm transition"
              >
                Apply Filters
              </button>
              <button
                type="button"
                onClick={handleResetFilters}
                className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold px-4 py-2.5 rounded-xl text-sm transition flex items-center gap-2"
              >
                <RotateCcw size={16} /> Reset
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-xl font-bold text-slate-800 mb-5">Transactions</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs font-semibold uppercase">
                  <th className="p-4">Expense Details</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-50 transition">
                    <td className="p-4">
                      <p className="font-semibold text-slate-800">{exp.title}</p>
                      {exp.description && (
                        <p className="text-xs text-slate-400 mt-0.5">{exp.description}</p>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 font-semibold rounded-lg text-xs ${
                        exp.category?.name 
                          ? 'bg-indigo-50 text-indigo-700' 
                          : 'bg-slate-100 text-slate-500 italic'
                      }`}>
                        {exp.category?.name || exp.categoryName || 'Uncategorized'}
                      </span>
                    </td>
                    <td className="p-4 text-slate-500">{exp.expenseDate}</td>
                    <td className="p-4 font-bold text-slate-800">₹{exp.amount}</td>
                    <td className="p-4 text-right flex justify-end gap-2">
                      <button
                        onClick={() => handleEditClick(exp)}
                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteExpense(exp.id)}
                        className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                {expenses.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-8 text-center text-slate-400">
                      No registered expenses match your query.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}