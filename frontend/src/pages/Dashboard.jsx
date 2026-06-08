import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  Banknote,
  Users,
  Truck,
  TrendingUp,
  AlertTriangle,
  Calendar,
  IndianRupee,
  Loader,
  Package,
  Activity,
  ClipboardList
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await API.get('/dashboard');
        if (res.data.success) {
          setStats(res.data.data);
        }
      } catch (err) {
        setError('Failed to fetch dashboard intelligence.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="min-h-[70vh] flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader className="animate-spin text-emerald-600 dark:text-emerald-400" size={32} />
            <p className="text-sm text-slate-500">Compiling farm analytics...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
          {error}
        </div>
      </DashboardLayout>
    );
  }

  // Reshape financial splits for Bar Chart
  const financialData = [
    { name: 'Active Loans', Amount: stats.loans.totalActivePrincipal },
    { name: 'Pending Collections', Amount: stats.loans.pendingCollections },
    { name: 'Net Outstanding', Amount: stats.outstandingAmount },
    { name: 'Monthly Revenue', Amount: stats.monthlyRevenue }
  ];

  // Reshape equipment status for Pie Chart
  const equipmentStatusData = [
    { name: 'Available', value: stats.equipment.available, color: '#10b981' },
    { name: 'In Use', value: stats.equipment.rented, color: '#3b82f6' },
    { name: 'Maintenance', value: stats.equipment.maintenance, color: '#f59e0b' }
  ].filter(item => item.value > 0);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        
        {/* Welcome Headline */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
            Overview Dashboard
          </h1>
          <p className="text-xs text-slate-500 dark:text-emerald-500 mt-1">
            Real-time financial positions, machinery bookings, and inventory summaries.
          </p>
        </div>

        {/* 4 KPI CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Active Loans Principal */}
          <div className="glass-panel p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400">Total Active Loans</span>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                ₹{stats.loans.totalActivePrincipal.toLocaleString('en-IN')}
              </h3>
              <p className="text-[10px] text-slate-400">Principal granted</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Banknote size={24} />
            </div>
          </div>

          {/* Pending Collections */}
          <div className="glass-panel p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400">Pending Collections</span>
              <h3 className="text-2xl font-bold text-amber-600 dark:text-amber-500">
                ₹{stats.loans.pendingCollections.toLocaleString('en-IN')}
              </h3>
              <p className="text-[10px] text-slate-400">Inc. interest accrued</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-500">
              <IndianRupee size={24} />
            </div>
          </div>

          {/* Net Outstanding Ledger */}
          <div className="glass-panel p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400">Net Ledger Dues</span>
              <h3 className={`text-2xl font-bold ${stats.outstandingAmount > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                ₹{stats.outstandingAmount.toLocaleString('en-IN')}
              </h3>
              <p className="text-[10px] text-slate-400">Customer ledger balance</p>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stats.outstandingAmount > 0 ? 'bg-rose-500/10 text-rose-600' : 'bg-emerald-500/10 text-emerald-600'}`}>
              <Users size={24} />
            </div>
          </div>

          {/* Monthly Revenue */}
          <div className="glass-panel p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400">Monthly Services Revenue</span>
              <h3 className="text-2xl font-bold text-emerald-600">
                ₹{stats.monthlyRevenue.toLocaleString('en-IN')}
              </h3>
              <p className="text-[10px] text-slate-400">Completed bookings this month</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <TrendingUp size={24} />
            </div>
          </div>

        </div>

        {/* CHARTS CONTAINER */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Financial Highlights Chart */}
          <div className="glass-panel p-6 rounded-2xl shadow-sm lg:col-span-2">
            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-6">
              Financial Positions Overview (₹)
            </h4>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={financialData}>
                  <XAxis dataKey="name" stroke="#6b7280" fontSize={11} tickLine={false} />
                  <YAxis stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="Amount" fill="#059669" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Machinery Status Split */}
          <div className="glass-panel p-6 rounded-2xl shadow-sm">
            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-6">
              Machinery Status Split
            </h4>
            {equipmentStatusData.length === 0 ? (
              <div className="h-72 flex items-center justify-center text-xs text-slate-400">
                No equipment configured in fleet.
              </div>
            ) : (
              <div className="h-72 flex flex-col justify-between">
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={equipmentStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {equipmentStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `${value} Assets`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                {/* Labels Legend */}
                <div className="flex flex-col gap-1.5 px-2">
                  {equipmentStatusData.map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-slate-500 dark:text-slate-400 font-medium">{item.name}</span>
                      </div>
                      <span className="font-bold">{item.value} Assets</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>

        {/* DUE LISTS & ADDITIONAL METRICS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Upcoming Due Dates */}
          <div className="glass-panel p-6 rounded-2xl shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                <AlertTriangle size={16} className="text-amber-500" />
                Upcoming Loan Maturities
              </h4>
              <Link
                to="/loans"
                className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                View Register
              </Link>
            </div>
            
            <div className="space-y-3">
              {stats.loans.upcomingDueDates.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400 bg-slate-50/50 dark:bg-emerald-950/5 rounded-xl border border-dashed border-slate-200 dark:border-emerald-950/45">
                  No loans maturing in the next 30 days.
                </div>
              ) : (
                stats.loans.upcomingDueDates.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center p-3.5 bg-slate-50 dark:bg-[#0e271d]/30 border border-slate-100 dark:border-emerald-950/20 rounded-xl"
                  >
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{item.customerName}</span>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1.5">
                        <Calendar size={10} />
                        Due: {new Date(item.dueDate).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="text-right space-y-0.5">
                      <span className="text-xs font-bold text-amber-600">₹{item.remainingBalance.toLocaleString('en-IN')}</span>
                      <p className="text-[9px] text-slate-400">Balance</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Inventory Alerts & Activity Overview */}
          <div className="glass-panel p-6 rounded-2xl shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2 border-b pb-2">
              <Package size={16} className="text-emerald-600" />
              Stock Inventory & Bookings Count
            </h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-emerald-950/20 space-y-1">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Today's Bookings</span>
                <span className="text-xl font-bold text-slate-800 dark:text-white">{stats.bookings.todayCount} Scheduled</span>
                <p className="text-[9.5px] text-slate-400 pt-1 border-t border-slate-100 dark:border-emerald-950/10">In fields today</p>
              </div>

              <div className={`p-4 rounded-xl border space-y-1 ${
                stats.inventory.lowStockAlertsCount > 0 ? 'bg-amber-500/5 border-amber-500/10' : 'bg-slate-50 dark:bg-slate-900 border-slate-100 dark:border-emerald-950/20'
              }`}>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Low Stock Items</span>
                <span className={`text-xl font-bold ${stats.inventory.lowStockAlertsCount > 0 ? 'text-amber-500' : 'text-slate-800 dark:text-white'}`}>
                  {stats.inventory.lowStockAlertsCount} Warning(s)
                </span>
                <p className="text-[9.5px] text-slate-450 pt-1 border-t border-slate-100 dark:border-emerald-950/10">Items below threshold</p>
              </div>
            </div>

            <div className="flex justify-between items-center text-xs p-3.5 bg-slate-50 dark:bg-[#0e271d]/20 rounded-xl">
              <div className="flex items-center gap-2">
                <Activity size={14} className="text-emerald-600" />
                <span className="font-semibold">Registered Customers</span>
              </div>
              <span className="font-bold text-slate-800 dark:text-slate-200">{stats.customers.total} Accounts</span>
            </div>
          </div>

        </div>

      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
