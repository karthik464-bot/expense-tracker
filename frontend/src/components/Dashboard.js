import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Wallet, TrendingUp, TrendingDown, PieChart, AlertCircle, RotateCcw } from 'lucide-react';

export default function Dashboard({ user }) {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const userId = user?.id || user?.userId || JSON.parse(localStorage.getItem('user'))?.id;

  useEffect(() => {
    if (userId) {
      loadDashboard();
    } else {
      setLoading(false);
      setError(true);
    }
  }, [userId]);

  const loadDashboard = async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await api.getDashboard(userId);
      setDashboardData(data || {});
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-12 rounded-2xl shadow-sm border border-slate-100 text-center space-y-4">
        <div className="inline-flex p-3 bg-rose-50 text-rose-600 rounded-2xl">
          <AlertCircle size={32} />
        </div>
        <h2 className="text-xl font-bold text-slate-800">Error Loading Dashboard</h2>
        <p className="text-slate-500 text-sm">
          Unable to fetch summary metrics. Please check your network connection.
        </p>
        <button
          onClick={loadDashboard}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition inline-flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw size={16} /> Retry
        </button>
      </div>
    );
  }

  // Extract metrics safely with multi-key fallbacks
  const totalSpending = parseFloat(
    dashboardData?.totalSpending ?? dashboardData?.total ?? 0
  );
  const highestExpense = parseFloat(
    dashboardData?.highestExpense ?? dashboardData?.highest ?? 0
  );
  const lowestExpense = parseFloat(
    dashboardData?.lowestExpense ?? dashboardData?.lowest ?? 0
  );

  const categoryBreakdown = dashboardData?.categoryWiseBreakdown || [];

  return (
    <div className="space-y-8">
      {/* Stat Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Spending */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              Total Spending
            </p>
            <h3 className="text-2xl font-extrabold text-slate-900">
              ₹{totalSpending.toFixed(2)}
            </h3>
          </div>
          <div className="p-3.5 bg-indigo-50 rounded-2xl text-indigo-600">
            <Wallet size={24} />
          </div>
        </div>

        {/* Highest Expense */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              Highest Expense
            </p>
            <h3 className="text-2xl font-extrabold text-slate-900">
              ₹{highestExpense.toFixed(2)}
            </h3>
          </div>
          <div className="p-3.5 bg-emerald-50 rounded-2xl text-emerald-600">
            <TrendingUp size={24} />
          </div>
        </div>

        {/* Lowest Expense */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              Lowest Expense
            </p>
            <h3 className="text-2xl font-extrabold text-slate-900">
              ₹{lowestExpense.toFixed(2)}
            </h3>
          </div>
          <div className="p-3.5 bg-amber-50 rounded-2xl text-amber-600">
            <TrendingDown size={24} />
          </div>
        </div>
      </div>

      {/* Category-Wise Breakdown Table */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-3 mb-6">
          <PieChart className="text-indigo-600" size={22} />
          <h2 className="text-xl font-bold text-slate-800">Category-Wise Breakdown</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs font-semibold uppercase">
                <th className="p-4">Category</th>
                <th className="p-4 text-right">Total Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
              {categoryBreakdown.map((item, idx) => {
                const name =
                  item.categoryName || item.CATEGORYNAME || item.category || 'Uncategorized';
                const amount = parseFloat(
                  item.totalAmount ?? item.total ?? item.TOTAL ?? 0
                );

                return (
                  <tr key={idx} className="hover:bg-slate-50 transition">
                    <td className="p-4 font-semibold text-slate-800">{name}</td>
                    <td className="p-4 font-bold text-slate-900 text-right">
                      ₹{amount.toFixed(2)}
                    </td>
                  </tr>
                );
              })}

              {categoryBreakdown.length === 0 && (
                <tr>
                  <td colSpan="2" className="p-8 text-center text-slate-400">
                    No categorical expense data recorded yet.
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