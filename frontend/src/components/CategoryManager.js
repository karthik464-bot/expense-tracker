import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Edit2, Trash2, X } from 'lucide-react';

export default function CategoryManager({ user }) {
  const [categories, setCategories] = useState([]);
  const [catName, setCatName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', msg: '' });

  // Extract numeric user ID safely
  const userId = user?.id || user?.userId || JSON.parse(localStorage.getItem('user'))?.id;

  useEffect(() => {
    if (userId) {
      loadCategories();
    } else {
      showFeedback('error', 'Logged in user details are missing ID. Please log out and log back in.');
    }
  }, [userId]);

  const loadCategories = async () => {
    if (!userId) return;
    try {
      const data = await api.getCategories(userId);
      setCategories(data);
    } catch (err) {
      console.error("Failed to load categories:", err);
      showFeedback('error', 'Failed to load categories from server.');
    }
  };

  const showFeedback = (type, msg) => {
    setFeedback({ type, msg });
    setTimeout(() => setFeedback({ type: '', msg: '' }), 4000);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!userId) {
      showFeedback('error', 'Invalid User ID. Please log out and log back in.');
      return;
    }

    if (!catName.trim()) {
      showFeedback('error', 'Category name cannot be empty.');
      return;
    }

    if (catName.length > 50) {
      showFeedback('error', 'Category name cannot exceed 50 characters.');
      return;
    }

    try {
      if (editingId) {
        await api.updateCategory(editingId, { name: catName }, userId);
        showFeedback('success', 'Category modified successfully.');
      } else {
        await api.createCategory({ name: catName }, userId);
        showFeedback('success', 'New category registered!');
      }
      setCatName('');
      setEditingId(null);
      loadCategories();
    } catch (err) {
      const errMsg = err.response?.data?.message || err.toString() || 'Unique constraint violation: name already exists.';
      showFeedback('error', errMsg);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this category? Warning: All mapped expenses will be permanently deleted!")) {
      try {
        await api.deleteCategory(id);
        showFeedback('success', 'Category deleted successfully.');
        loadCategories();
      } catch (err) {
        showFeedback('error', 'Could not delete category.');
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Editor/Creation Form */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-fit">
        <h2 className="text-xl font-bold text-slate-800 mb-5">
          {editingId ? 'Edit Category' : 'Create Category'}
        </h2>

        {feedback.msg && (
          <div className={`p-4 rounded-xl text-sm font-semibold mb-4 ${
            feedback.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
          }`}>
            {feedback.msg}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Category Name</label>
            <input
              type="text"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="e.g. Shopping"
              className="mt-2 w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl text-sm transition">
              {editingId ? 'Save Changes' : 'Add Category'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => { setEditingId(null); setCatName(''); }}
                className="bg-slate-100 hover:bg-slate-200 text-slate-600 p-3 rounded-xl"
              >
                <X size={20} />
              </button>
            )}
          </div>
        </form>
      </div>

      {/* List Panel */}
      <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h2 className="text-xl font-bold text-slate-800 mb-5">Active Categories</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs font-semibold uppercase">
                <th className="p-4">ID</th>
                <th className="p-4">Category Name</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
              {categories.map((cat, index) => (
                <tr key={cat.id} className="hover:bg-slate-50 transition">
                  {/* Displays sequential number (1, 2, 3...) instead of DB sequence ID */}
                  <td className="p-4 text-slate-400 font-medium">{index + 1}</td>
                  <td className="p-4 font-semibold text-slate-800">{cat.name}</td>
                  <td className="p-4 text-right flex justify-end gap-3">
                    <button
                      onClick={() => { setEditingId(cat.id); setCatName(cat.name); }}
                      className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id)}
                      className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan="3" className="p-8 text-center text-slate-400">
                    No categories found. Create one to begin.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}