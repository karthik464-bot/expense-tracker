import React, { useState } from 'react';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import CategoryManager from './components/CategoryManager';
import ExpenseManager from './components/ExpenseManager';
import MonthlyReports from './components/MonthlyReports';
import UserManager from './components/UserManager';

export default function App() {
  // Safe initialization of user state from localStorage
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState('dashboard');

  const handleLoginSuccess = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  // Redirect to Login view if not authenticated
  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 overflow-hidden w-full">
      {/* Extracted Modular Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onLogout={handleLogout}
      />

      {/* Main Content View */}
      <main className="flex-1 overflow-y-auto p-8 lg:p-12 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          {activeTab === 'dashboard' && <Dashboard user={user} />}
          {activeTab === 'categories' && <CategoryManager user={user} />}
          {activeTab === 'expenses' && <ExpenseManager user={user} />}
          {activeTab === 'reports' && <MonthlyReports user={user} />}
          {activeTab === 'users' && user?.role === 'ADMIN' && <UserManager user={user} />}
        </div>
      </main>
    </div>
  );
}