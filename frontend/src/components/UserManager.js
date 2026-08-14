import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Users, UserX, UserCheck, Trash2 } from 'lucide-react';

export default function UserManager({ user }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', msg: '' });

  // Extract current logged-in user details
  const loggedInUser = user || JSON.parse(localStorage.getItem('user'));
  const currentUsername = loggedInUser?.username;

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await api.getUsers();
      setUsers(data || []);
    } catch (err) {
      console.error('Failed to fetch users:', err);
      showFeedback('error', 'Failed to load users list.');
    } finally {
      setLoading(false);
    }
  };

  const showFeedback = (type, msg) => {
    setFeedback({ type, msg });
    setTimeout(() => setFeedback({ type: '', msg: '' }), 4000);
  };

  const handleToggleStatus = async (id, username) => {
    if (username === currentUsername) {
      showFeedback('error', 'You cannot deactivate your own admin account.');
      return;
    }

    try {
      await api.toggleUserStatus(id);
      showFeedback('success', 'User status updated successfully!');
      loadUsers();
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to update user status.';
      showFeedback('error', errMsg);
    }
  };

  const handleDeleteUser = async (id, username) => {
    if (username === currentUsername) {
      showFeedback('error', 'You cannot delete your own admin account.');
      return;
    }

    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await api.deleteUser(id);
        showFeedback('success', 'User deleted successfully.');
        loadUsers();
      } catch (err) {
        const errMsg = err.response?.data?.message || 'Failed to delete user.';
        showFeedback('error', errMsg);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Users className="text-indigo-600" size={28} />
        <h2 className="text-2xl font-bold text-slate-800">User Management</h2>
      </div>

      {feedback.msg && (
        <div className={`p-4 rounded-xl text-sm font-semibold ${
          feedback.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
        }`}>
          {feedback.msg}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs font-semibold uppercase">
                <th className="p-4">Username</th>
                <th className="p-4">Role</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
              {users.map((u) => {
                const isSelf = u.username === currentUsername;

                return (
                  <tr key={u.id} className="hover:bg-slate-50 transition">
                    <td className="p-4 font-semibold text-slate-800">
                      {u.username}
                      {isSelf && (
                        <span className="ml-2 text-xs font-normal text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                          You
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 font-semibold rounded-lg text-xs ${
                        u.role === 'ADMIN' ? 'bg-purple-50 text-purple-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 font-semibold rounded-lg text-xs ${
                        u.active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}>
                        {u.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="p-4 text-right flex justify-end gap-2 items-center">
                      {isSelf ? (
                        <span className="text-xs font-medium text-slate-400 italic pr-2">
                          Current Session
                        </span>
                      ) : (
                        <>
                          <button
                            onClick={() => handleToggleStatus(u.id, u.username)}
                            className={`p-2 rounded-lg transition ${
                              u.active 
                                ? 'text-amber-600 hover:bg-amber-50' 
                                : 'text-emerald-600 hover:bg-emerald-50'
                            }`}
                            title={u.active ? 'Deactivate Account' : 'Activate Account'}
                          >
                            {u.active ? <UserX size={16} /> : <UserCheck size={16} />}
                          </button>
                          <button
                            onClick={() => handleDeleteUser(u.id, u.username)}
                            className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Delete User"
                          >
                            <Trash2 size={16} />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
              {users.length === 0 && !loading && (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-slate-400">
                    No registered users found.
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