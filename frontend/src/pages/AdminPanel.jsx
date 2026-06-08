import React, { useState, useEffect } from 'react';
import API from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  Users,
  Shield,
  Activity,
  Loader,
  RefreshCw,
  Search,
  CheckCircle,
  AlertCircle,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';

const AdminPanel = () => {
  // States
  const [usersList, setUsersList] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users'); // 'users' or 'logs'
  const [logPage, setLogPage] = useState(1);
  const [logPagination, setLogPagination] = useState({ page: 1, pages: 1 });
  const [actionSearch, setActionSearch] = useState('');

  // Operations status
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [scanLoading, setScanLoading] = useState(false);

  // Load Admin Data
  const fetchData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [usersRes, logsRes] = await Promise.all([
        API.get('/admin/users'),
        API.get(`/admin/logs?action=${actionSearch}&page=${logPage}&limit=15`)
      ]);

      if (usersRes.data.success) setUsersList(usersRes.data.data);
      if (logsRes.data.success) {
        setLogs(logsRes.data.data);
        setLogPagination(logsRes.data.pagination);
      }
    } catch (err) {
      setErrorMsg('Failed to load administrative details.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [logPage, actionSearch, activeTab]);

  const handleToggleStatus = async (id) => {
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const res = await API.put(`/admin/users/${id}/status`);
      if (res.data.success) {
        setSuccessMsg(`User status adjusted: ${res.data.data.email}`);
        fetchData();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Role adjustment failed.');
    }
  };

  const handleRoleChange = async (id, currentRole) => {
    const nextRole = currentRole === 'admin' ? 'staff' : 'admin';
    if (!window.confirm(`Change user role privileges to ${nextRole.toUpperCase()}?`)) return;

    setSuccessMsg('');
    setErrorMsg('');
    try {
      const res = await API.put(`/admin/users/${id}/role`, { role: nextRole });
      if (res.data.success) {
        setSuccessMsg(`User promoted/demoted: ${res.data.data.email}`);
        fetchData();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to modify role.');
    }
  };

  const handleTriggerManualScan = async () => {
    setSuccessMsg('');
    setErrorMsg('');
    setScanLoading(true);
    try {
      const res = await API.post('/admin/trigger-scan');
      if (res.data.success) {
        setSuccessMsg('Crop loan scanning job completed. Dues flagged & WhatsApp logs dispatched.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to kick off scanning.');
    } finally {
      setScanLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Administrative Control Center</h1>
            <p className="text-xs text-slate-500 dark:text-emerald-500 mt-1">
              Manage system users, toggle staff roles, view security logs, and run scheduled scans.
            </p>
          </div>

          <button
            onClick={handleTriggerManualScan}
            disabled={scanLoading}
            className="flex items-center gap-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg disabled:opacity-50 transition shrink-0"
          >
            <RefreshCw size={14} className={scanLoading ? 'animate-spin' : ''} />
            {scanLoading ? 'Kicking off Scan...' : 'Trigger Due Date Check Scan'}
          </button>
        </div>

        {/* FEEDBACK BANNERS */}
        {successMsg && (
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs flex items-center gap-2 font-medium">
            <CheckCircle size={16} />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl text-xs flex items-center gap-2 font-medium">
            <AlertCircle size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* TABS SELECT */}
        <div className="flex border-b border-slate-200 dark:border-emerald-950/60 gap-4">
          <button
            onClick={() => setActiveTab('users')}
            className={`py-3 text-xs font-bold border-b-2 px-1 transition ${
              activeTab === 'users' ? 'border-emerald-650 text-emerald-650' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            System Users Matrix
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`py-3 text-xs font-bold border-b-2 px-1 transition ${
              activeTab === 'logs' ? 'border-emerald-650 text-emerald-650' : 'border-transparent text-slate-400 hover:text-slate-650'
            }`}
          >
            Platform Audit Logs
          </button>
        </div>

        {/* CONTROLLER PANELS */}
        {loading && activeTab === 'users' ? (
          <div className="p-16 flex justify-center"><Loader className="animate-spin text-emerald-600" size={24} /></div>
        ) : (
          <div>
            {/* 1. USER MANAGEMENT */}
            {activeTab === 'users' && (
              <div className="glass-panel rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-emerald-950/20 border-b border-slate-100 dark:border-emerald-950/60 text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px]">
                        <th className="px-6 py-4">User Name</th>
                        <th className="px-6 py-4">Email Address</th>
                        <th className="px-6 py-4 text-center">System Role</th>
                        <th className="px-6 py-4 text-center">Account Status</th>
                        <th className="px-6 py-4 text-center">Role Adjustment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-emerald-950/30">
                      {usersList.map((usr) => (
                        <tr key={usr._id} className="hover:bg-slate-50/50 dark:hover:bg-emerald-950/10 transition">
                          <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">{usr.name}</td>
                          <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{usr.email}</td>
                          <td className="px-6 py-4 text-center">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                              usr.role === 'admin' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                            }`}>
                              <Shield size={9} />
                              {usr.role}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <button
                              onClick={() => handleToggleStatus(usr._id)}
                              className={`inline-flex items-center gap-1.5 focus:outline-none font-bold text-[11px] ${
                                usr.isActive ? 'text-emerald-600' : 'text-slate-400'
                              }`}
                            >
                              {usr.isActive ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
                              {usr.isActive ? 'Active' : 'Deactivated'}
                            </button>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <button
                              onClick={() => handleRoleChange(usr._id, usr.role)}
                              className="px-3 py-1 border border-slate-200 dark:border-emerald-950 text-slate-650 hover:bg-slate-50 dark:hover:bg-emerald-950/10 rounded-lg text-[10px] font-bold"
                            >
                              Toggle Privilege
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 2. PLATFORM AUDIT LOGS */}
            {activeTab === 'logs' && (
              <div className="space-y-4">
                {/* SEARCH */}
                <div className="relative max-w-md">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="text"
                    placeholder="Filter by action name (e.g. Create Loan)..."
                    value={actionSearch}
                    onChange={(e) => { setActionSearch(e.target.value); setLogPage(1); }}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-emerald-950/60 bg-white dark:bg-[#0b1c15]/50 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div className="glass-panel rounded-2xl overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-emerald-950/20 border-b border-slate-100 dark:border-emerald-950/60 text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px]">
                          <th className="px-5 py-3.5">Timestamp</th>
                          <th className="px-5 py-3.5">Operator</th>
                          <th className="px-5 py-3.5">Action Code</th>
                          <th className="px-5 py-3.5">Audit details</th>
                          <th className="px-5 py-3.5">IP Address</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-emerald-950/30">
                        {logs.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="text-center text-slate-450 py-8 italic">No audit events matches search query.</td>
                          </tr>
                        ) : (
                          logs.map((log) => (
                            <tr key={log._id} className="hover:bg-slate-50/50 dark:hover:bg-emerald-950/10 transition">
                              <td className="px-5 py-3.5 text-slate-400">{new Date(log.createdAt).toLocaleString()}</td>
                              <td className="px-5 py-3.5">
                                <div className="font-semibold text-slate-800 dark:text-slate-200">{log.user?.name || 'Deleted User'}</div>
                                <div className="text-[9px] text-slate-400">{log.user?.email || 'N/A'}</div>
                              </td>
                              <td className="px-5 py-3.5">
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-700 dark:text-emerald-450">
                                  <Activity size={10} className="text-emerald-500" />
                                  {log.action}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 text-slate-500 dark:text-slate-350 font-medium leading-relaxed max-w-[280px] truncate" title={log.details}>
                                {log.details}
                              </td>
                              <td className="px-5 py-3.5 font-mono text-slate-400 text-[10px]">{log.ipAddress}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {logPagination.pages > 1 && (
                    <div className="px-6 py-4 bg-slate-50 dark:bg-[#0b1c15]/20 border-t border-slate-100 dark:border-emerald-950/40 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500">Page {logPagination.page} of {logPagination.pages}</span>
                      <div className="flex gap-2">
                        <button disabled={logPage === 1} onClick={() => setLogPage(logPage - 1)} className="px-3 py-1 border rounded disabled:opacity-50 text-[10px] font-bold">Prev</button>
                        <button disabled={logPage === logPagination.pages} onClick={() => setLogPage(logPage + 1)} className="px-3 py-1 border rounded disabled:opacity-50 text-[10px] font-bold">Next</button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default AdminPanel;
