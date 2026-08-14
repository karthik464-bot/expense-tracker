import React, { useState } from 'react';
import { api } from '../services/api';
import { Lock, User, AlertCircle, CheckCircle2, UserPlus } from 'lucide-react';

export default function Login({ onLoginSuccess }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (isRegistering) {
      // Register New User Account
      try {
        await api.register({
          ...credentials,
          role: 'USER',
          active: true
        });
        setSuccess('Account created successfully! You can now log in.');
        setIsRegistering(false);
        setCredentials({ username: '', password: '' });
      } catch (err) {
        setError(err.response?.data?.message || 'Registration failed. Try a different username.');
      } finally {
        setLoading(false);
      }
    } else {
      // Login Existing User
      try {
        const userData = await api.login(credentials);
        
        // Persist user data (including id) into localStorage
        localStorage.setItem('user', JSON.stringify(userData));
        
        // Pass user object up to App state
        onLoginSuccess(userData);
      } catch (err) {
        setError(err.response?.data?.message || 'Invalid username or password.');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-indigo-50 text-indigo-600 rounded-2xl mb-2">
            {isRegistering ? <UserPlus size={28} /> : <Lock size={28} />}
          </div>
          <h1 className="text-2xl font-bold text-slate-800">
            {isRegistering ? 'Create an Account' : 'ExpenseTracker Login'}
          </h1>
          <p className="text-slate-500 text-sm">
            {isRegistering
              ? 'Register to start tracking your daily expenses'
              : 'Sign in to manage accounts and track expenses'}
          </p>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold rounded-xl flex items-center gap-2">
            <CheckCircle2 size={16} />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase">Username</label>
            <div className="relative mt-1">
              <input
                type="text"
                required
                value={credentials.username}
                onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                className="w-full p-3 pl-10 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                placeholder="Enter username..."
              />
              <User className="absolute left-3 top-3.5 text-slate-400" size={16} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase">Password</label>
            <div className="relative mt-1">
              <input
                type="password"
                required
                value={credentials.password}
                onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                className="w-full p-3 pl-10 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                placeholder="••••••••"
              />
              <Lock className="absolute left-3 top-3.5 text-slate-400" size={16} />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition text-sm flex justify-center items-center gap-2"
          >
            {loading ? (
              <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
            ) : isRegistering ? (
              'Sign Up'
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            {isRegistering ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              onClick={() => {
                setIsRegistering(!isRegistering);
                setError('');
                setSuccess('');
              }}
              className="text-indigo-600 hover:underline font-bold"
            >
              {isRegistering ? 'Sign In' : 'Create New Account'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}