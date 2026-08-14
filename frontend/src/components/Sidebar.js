import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Tags, 
  Receipt, 
  BarChart3, 
  Users, 
  LogOut, 
  Wallet,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, user, onLogout }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'categories', label: 'Categories', icon: Tags },
    { id: 'expenses', label: 'Expenses', icon: Receipt },
    { id: 'reports', label: 'Monthly Reports', icon: BarChart3 },
  ];

  return (
    <aside 
      className={`${
        isCollapsed ? 'w-20' : 'w-64'
      } bg-slate-900 text-slate-300 flex flex-col justify-between shadow-xl flex-shrink-0 transition-all duration-300 relative z-20 h-screen`}
    >
      <div>
        {/* Header / Logo + Collapse Toggle */}
        <div className={`p-4 border-b border-slate-800 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
          {!isCollapsed && (
            <div className="flex items-center gap-3 overflow-hidden">
              <Wallet className="text-indigo-500 shrink-0" size={24} />
              <span className="font-extrabold text-lg tracking-wide text-white whitespace-nowrap">
                ExpenseTracker
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer"
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center ${
                  isCollapsed ? 'justify-center px-0' : 'px-4'
                } py-3 rounded-xl text-left text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={20} className="shrink-0" />
                {!isCollapsed && (
                  <span className="ml-3.5 whitespace-nowrap overflow-hidden">
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}

          {/* Admin-only Nav Item */}
          {user?.role === 'ADMIN' && (
            <button
              type="button"
              onClick={() => setActiveTab('users')}
              title={isCollapsed ? 'User Management' : undefined}
              className={`w-full flex items-center ${
                isCollapsed ? 'justify-center px-0' : 'px-4'
              } py-3 rounded-xl text-left text-sm font-semibold transition-all duration-200 cursor-pointer ${
                activeTab === 'users'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Users size={20} className="shrink-0" />
              {!isCollapsed && (
                <span className="ml-3.5 whitespace-nowrap overflow-hidden">
                  User Management
                </span>
              )}
            </button>
          )}
        </nav>
      </div>

      {/* User Profile Footer & Logout */}
      <div className="p-3 border-t border-slate-800 space-y-3">
        {!isCollapsed && (
          <div className="px-3">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Logged in as</p>
            <p className="text-sm font-semibold text-white truncate">
              {user?.username} <span className="text-xs text-indigo-400">({user?.role})</span>
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onLogout}
          title={isCollapsed ? "Logout" : undefined}
          className={`w-full flex items-center ${
            isCollapsed ? 'justify-center px-0' : 'px-4'
          } py-2.5 rounded-xl text-sm font-semibold text-rose-400 hover:bg-rose-950/30 transition cursor-pointer`}
        >
          <LogOut size={20} className="shrink-0" />
          {!isCollapsed && (
            <span className="ml-3 whitespace-nowrap overflow-hidden">
              Logout
            </span>
          )}
        </button>
      </div>
    </aside>
  );
}