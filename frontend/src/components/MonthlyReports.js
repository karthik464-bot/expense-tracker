import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  AlertCircle, 
  RotateCcw, 
  Calendar, 
  Download, 
  TrendingUp, 
  ChevronRight, 
  X, 
  FileText 
} from 'lucide-react';

export default function MonthlyReports({ user }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Drill-down states
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [monthExpenses, setMonthExpenses] = useState([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const userId = user?.id || user?.userId || JSON.parse(localStorage.getItem('user'))?.id;

  useEffect(() => {
    if (userId) {
      fetchMonthlyReports();
    } else {
      setLoading(false);
      setError(true);
    }
  }, [userId]);

  const fetchMonthlyReports = async () => {
    setLoading(true);
    setError(false);
    try {
      const apiMethod = api.getMonthlyReport || api.getMonthlyReports;
      const data = await apiMethod(userId);
      setReports(data || []);
    } catch (err) {
      console.error('Failed to fetch monthly reports:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  // Fetch detailed transactions for a specific month (e.g. "2026-07")
  const handleSelectMonth = async (monthStr) => {
    if (selectedMonth === monthStr) return;

    setSelectedMonth(monthStr);
    setLoadingDetails(true);

    try {
      const [year, month] = monthStr.split('-');
      const lastDay = new Date(parseInt(year, 10), parseInt(month, 10), 0).getDate();

      const startDate = `${year}-${month.padStart(2, '0')}-01`;
      const endDate = `${year}-${month.padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

      const data = await api.getExpenses(userId, { startDate, endDate });
      setMonthExpenses(data || []);
    } catch (err) {
      console.error(`Failed to load expenses for ${monthStr}:`, err);
    } finally {
      setLoadingDetails(false);
    }
  };

  // Calculate grand total across all months
  const grandTotal = reports.reduce((acc, curr) => {
    const val = parseFloat(curr.total || curr.TOTAL || 0);
    return acc + (isNaN(val) ? 0 : val);
  }, 0);

  // Export high-level monthly summary to CSV
  const handleExportSummaryCSV = () => {
    if (reports.length === 0) return;

    const headers = ['Month', 'Total Expenses (INR)'];
    const rows = reports.map((item) => [
      item.month || item.MONTH || 'Unknown',
      parseFloat(item.total || item.TOTAL || 0).toFixed(2)
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    downloadBlob(csvContent, `Monthly_Summary_Report_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  // Export specific selected month's detailed transactions to CSV
  const handleExportMonthCSV = () => {
    if (monthExpenses.length === 0 || !selectedMonth) return;

    const headers = ['Title', 'Category', 'Date', 'Amount (INR)', 'Description'];
    const rows = monthExpenses.map((exp) => [
      `"${(exp.title || '').replace(/"/g, '""')}"`,
      `"${(exp.category?.name || exp.categoryName || 'Uncategorized').replace(/"/g, '""')}"`,
      exp.expenseDate || '',
      parseFloat(exp.amount || 0).toFixed(2),
      `"${(exp.description || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    downloadBlob(csvContent, `Expenses_${selectedMonth}.csv`);
  };

  // Helper function to trigger browser CSV file download
  const downloadBlob = (content, filename) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
        <h2 className="text-xl font-bold text-slate-800">Error Loading Data</h2>
        <p className="text-slate-500 text-sm">
          Unable to load monthly report data. Please check your connection.
        </p>
        <button
          onClick={fetchMonthlyReports}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition inline-flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw size={16} /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Stat Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-6 rounded-2xl text-white flex justify-between items-center shadow-lg">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Monthly Expenditure
          </p>
          <h2 className="text-3xl font-extrabold mt-1">₹{grandTotal.toFixed(2)}</h2>
        </div>
        <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-sm">
          <TrendingUp size={28} className="text-indigo-400" />
        </div>
      </div>

      {/* Monthly Summary Table */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Calendar className="text-indigo-600" size={22} />
            <h2 className="text-xl font-bold text-slate-800">Monthly Expense Summary</h2>
          </div>

          <button
            onClick={handleExportSummaryCSV}
            disabled={reports.length === 0}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-sm rounded-xl transition shadow-sm cursor-pointer"
          >
            <Download size={16} /> Export Summary CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs font-semibold uppercase">
                <th className="p-4">Month</th>
                <th className="p-4">Total Expenses</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
              {reports.map((item, idx) => {
                const monthStr = item.month || item.MONTH || 'Unknown';
                const totalVal = parseFloat(item.total || item.TOTAL || 0);
                const isSelected = selectedMonth === monthStr;

                return (
                  <tr
                    key={idx}
                    onClick={() => handleSelectMonth(monthStr)}
                    className={`cursor-pointer transition ${
                      isSelected
                        ? 'bg-indigo-50/70 border-l-4 border-indigo-600'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="p-4 font-semibold text-slate-800 flex items-center gap-2">
                      {monthStr}
                      {isSelected && (
                        <span className="text-xs px-2 py-0.5 bg-indigo-600 text-white font-medium rounded-md">
                          Selected
                        </span>
                      )}
                    </td>
                    <td className="p-4 font-bold text-slate-900">₹{totalVal.toFixed(2)}</td>
                    <td className="p-4 text-right text-indigo-600 font-semibold text-xs">
                      <span className="inline-flex items-center gap-1 hover:underline">
                        View Log <ChevronRight size={16} />
                      </span>
                    </td>
                  </tr>
                );
              })}
              {reports.length === 0 && (
                <tr>
                  <td colSpan="3" className="p-8 text-center text-slate-400">
                    No monthly transaction data available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Transactions for Selected Month */}
      {selectedMonth && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-indigo-100 space-y-4 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <FileText className="text-indigo-600" size={22} />
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  Detailed Expenses — {selectedMonth}
                </h3>
                <p className="text-xs text-slate-400">
                  Showing all recorded logs for {selectedMonth}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleExportMonthCSV}
                disabled={monthExpenses.length === 0 || loadingDetails}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-xs rounded-xl transition shadow-sm cursor-pointer"
              >
                <Download size={14} /> Export {selectedMonth} CSV
              </button>

              <button
                onClick={() => {
                  setSelectedMonth(null);
                  setMonthExpenses([]);
                }}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition"
                title="Close Breakdown"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {loadingDetails ? (
            <div className="p-8 text-center text-slate-400">
              <div className="animate-spin h-6 w-6 border-2 border-indigo-600 border-t-transparent rounded-full mx-auto mb-2" />
              Loading expenses for {selectedMonth}...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs font-semibold uppercase">
                    <th className="p-3">Title</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                  {monthExpenses.map((exp) => (
                    <tr key={exp.id} className="hover:bg-slate-50 transition">
                      <td className="p-3">
                        <p className="font-semibold text-slate-800">{exp.title}</p>
                        {exp.description && (
                          <p className="text-xs text-slate-400">{exp.description}</p>
                        )}
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 font-semibold rounded-md text-xs ${
                          exp.category?.name 
                            ? 'bg-indigo-50 text-indigo-700' 
                            : 'bg-slate-100 text-slate-500 italic'
                        }`}>
                          {exp.category?.name || exp.categoryName || 'Uncategorized'}
                        </span>
                      </td>
                      <td className="p-3 text-slate-500">{exp.expenseDate}</td>
                      <td className="p-3 font-bold text-slate-800">
                        ₹{parseFloat(exp.amount).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                  {monthExpenses.length === 0 && (
                    <tr>
                      <td colSpan="4" className="p-8 text-center text-slate-400">
                        No individual logs found for {selectedMonth}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}