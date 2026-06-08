import React, { useState, useEffect, useContext } from 'react';
import API from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import { AuthContext } from '../context/AuthContext';
import {
  Banknote,
  Plus,
  PlusCircle,
  Clock,
  CheckCircle,
  AlertTriangle,
  Loader,
  X,
  FileText,
  MessageSquare,
  Trash2,
  Calendar,
  Search,
  User,
  AlertCircle
} from 'lucide-react';

const Loans = () => {
  const { user } = useContext(AuthContext);

  // States
  const [loans, setLoans] = useState([]);
  const [customers, setCustomers] = useState([]); // Used for creation dropdown
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState(null);

  // Form states
  const [createForm, setCreateForm] = useState({
    customerId: '',
    principalAmount: '',
    interestType: 'Percentage',
    interestRate: '24', // Default 24% P.A.
    flatInterestAmount: '',
    startDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    notes: ''
  });

  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    transactionId: '',
    notes: ''
  });

  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // Fetch loans
  const fetchLoans = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/loans?status=${statusFilter}&page=${page}&limit=10`);
      if (res.data.success) {
        setLoans(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error('Failed to load loans:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch customers for dropdown
  const fetchCustomers = async () => {
    try {
      const res = await API.get('/customers');
      if (res.data.success) {
        setCustomers(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load customers:', err);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, [statusFilter, page]);

  useEffect(() => {
    if (showCreateModal) {
      fetchCustomers();
    }
  }, [showCreateModal]);

  const handleOpenCreate = () => {
    setCreateForm({
      customerId: '',
      principalAmount: '',
      interestType: 'Percentage',
      interestRate: '24',
      flatInterestAmount: '',
      startDate: new Date().toISOString().split('T')[0],
      dueDate: '',
      notes: ''
    });
    setFormError('');
    setShowCreateModal(true);
  };

  const handleOpenPayment = (loan) => {
    setSelectedLoan(loan);
    setPaymentForm({
      amount: '',
      transactionId: '',
      notes: ''
    });
    setFormError('');
    setShowPaymentModal(true);
  };

  const handleCreateLoan = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);

    try {
      const res = await API.post('/loans', createForm);
      if (res.data.success) {
        setShowCreateModal(false);
        fetchLoans();
      }
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to create loan record.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);

    try {
      const res = await API.post(`/loans/${selectedLoan._id}/payments`, paymentForm);
      if (res.data.success) {
        setShowPaymentModal(false);
        fetchLoans();
      }
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to record payment.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteLoan = async (id) => {
    if (!window.confirm('Delete this loan permanently? All associated data will be deleted.')) return;
    try {
      const res = await API.delete(`/loans/${id}`);
      if (res.data.success) {
        fetchLoans();
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed.');
    }
  };

  const handleSendWhatsApp = async (id) => {
    try {
      const res = await API.post(`/loans/${id}/remind`);
      if (res.data.success) {
        alert('WhatsApp reminder message sent successfully.');
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to send WhatsApp alert.');
    }
  };

  const handleDownloadPDF = (id) => {
    downloadStatement(id);
  };

  const downloadStatement = async (id) => {
    try {
      const res = await API.get(`/reports/loans/${id}/pdf`, { responseType: 'blob' });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `statement_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to download PDF statement.');
    }
  };

  // Filtered loans list by customer name locally
  const filteredLoans = loans.filter((loan) =>
    loan.customerId?.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Loan Portfolio</h1>
            <p className="text-xs text-slate-500 dark:text-emerald-500 mt-1">
              Issue agricultural crop credit, compute simple interest, and record repayments.
            </p>
          </div>
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition shrink-0"
          >
            <PlusCircle size={16} />
            Issue Credit Line
          </button>
        </div>

        {/* CONTROLS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative sm:col-span-2">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search by customer borrower name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-emerald-950/60 bg-white dark:bg-[#0b1c15]/50 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
          <div>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-emerald-950/60 bg-white dark:bg-[#0b1c15]/50 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-800 dark:text-slate-200"
            >
              <option value="">All Loan Statuses</option>
              <option value="active">Active Dues</option>
              <option value="overdue">Overdue Alerts</option>
              <option value="paid">Fully Settled</option>
            </select>
          </div>
        </div>

        {/* REGISTER TABLE */}
        <div className="glass-panel rounded-2xl overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-16 flex flex-col items-center gap-3">
              <Loader className="animate-spin text-emerald-600" size={24} />
              <span className="text-xs text-slate-400">Loading loan records...</span>
            </div>
          ) : filteredLoans.length === 0 ? (
            <div className="p-16 text-center text-xs text-slate-400">
              No loan transactions match these search parameters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-slate-50 dark:bg-emerald-950/20 border-b border-slate-100 dark:border-emerald-950/60 text-slate-500 dark:text-slate-400 font-bold text-[11px] uppercase tracking-wider">
                    <th className="px-5 py-4">Borrower</th>
                    <th className="px-5 py-4">Principal</th>
                    <th className="px-5 py-4 text-center">Interest</th>
                    <th className="px-5 py-4 text-center">Accrued Interest</th>
                    <th className="px-5 py-4 text-right">Balance Due</th>
                    <th className="px-5 py-4 text-center">Status</th>
                    <th className="px-5 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-emerald-950/30 text-xs">
                  {filteredLoans.map((loan) => {
                    const calcs = loan.calculations || { interestAccrued: 0, remainingBalance: 0 };
                    return (
                      <tr key={loan._id} className="hover:bg-slate-50/50 dark:hover:bg-emerald-950/10 transition">
                        <td className="px-5 py-4">
                          <div className="font-semibold text-slate-800 dark:text-slate-200">{loan.customerId?.name}</div>
                          <div className="text-[10px] text-slate-400">{loan.customerId?.village || 'N/A'}</div>
                        </td>
                        <td className="px-5 py-4 font-bold text-slate-700 dark:text-slate-200">
                          ₹{loan.principalAmount.toLocaleString('en-IN')}
                        </td>
                        <td className="px-5 py-4 text-center text-slate-600 dark:text-slate-400">
                          {loan.interestType === 'Flat'
                            ? `Flat ₹${loan.flatInterestAmount}`
                            : `${loan.interestRate}% P.A.`}
                        </td>
                        <td className="px-5 py-4 text-center text-emerald-600 dark:text-emerald-400 font-medium">
                          ₹{calcs.interestAccrued.toLocaleString('en-IN')}
                        </td>
                        <td className="px-5 py-4 text-right font-extrabold text-amber-655 text-amber-600">
                          ₹{calcs.remainingBalance.toLocaleString('en-IN')}
                        </td>
                        <td className="px-5 py-4 text-center">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold capitalize ${
                            loan.status === 'paid'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                              : loan.status === 'overdue'
                              ? 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400'
                              : 'bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400'
                          }`}>
                            {loan.status === 'paid' ? <CheckCircle size={10} /> : loan.status === 'overdue' ? <AlertTriangle size={10} /> : <Clock size={10} />}
                            {loan.status}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-center gap-1">
                            {loan.status !== 'paid' && (
                              <button
                                onClick={() => handleOpenPayment(loan)}
                                title="Add Repayment Log"
                                className="p-1.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400"
                              >
                                <Plus size={14} />
                              </button>
                            )}
                            <button
                              onClick={() => handleDownloadPDF(loan._id)}
                              title="Download PDF Statement"
                              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-emerald-900/10 text-slate-600 dark:text-slate-300"
                            >
                              <FileText size={14} />
                            </button>
                            {loan.status !== 'paid' && (
                              <button
                                onClick={() => handleSendWhatsApp(loan._id)}
                                title="Send WhatsApp Reminder"
                                className="p-1.5 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-900/20 text-amber-600 dark:text-amber-500"
                              >
                                <MessageSquare size={14} />
                              </button>
                            )}
                            {user && (user.role === 'admin' || user.role === 'MAIN_FARMER') && (
                              <button
                                onClick={() => handleDeleteLoan(loan._id)}
                                title="Remove Loan"
                                className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 dark:text-red-400"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ==========================================
            MODAL: ISSUE LOAN
           ========================================== */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="w-full max-w-lg bg-white dark:bg-[#0b1c15] border border-slate-200 dark:border-emerald-950 rounded-2xl overflow-hidden shadow-2xl animate-in fade-in duration-200">
              <div className="px-6 py-4 bg-slate-50 dark:bg-emerald-950/20 border-b border-slate-100 dark:border-emerald-950/40 flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Issue New Crop Loan</span>
                <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
              </div>
              <form onSubmit={handleCreateLoan} className="p-6 space-y-4">
                {formError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-xs font-medium">
                    {formError}
                  </div>
                )}
                
                {/* Customer Select */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Select Borrower Customer</label>
                  <select
                    value={createForm.customerId}
                    onChange={(e) => setCreateForm({ ...createForm, customerId: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    required
                  >
                    <option value="">-- Choose Borrower --</option>
                    {customers.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} ({c.phone} - {c.village || 'No Village'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Principal Amount (₹) *</label>
                    <input
                      type="number"
                      value={createForm.principalAmount}
                      onChange={(e) => setCreateForm({ ...createForm, principalAmount: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Interest Type *</label>
                    <select
                      value={createForm.interestType}
                      onChange={(e) => setCreateForm({ ...createForm, interestType: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      required
                    >
                      <option value="Percentage">Percentage Rate (%)</option>
                      <option value="Flat">Flat Amount (₹)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {createForm.interestType === 'Percentage' ? (
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Annual Interest Rate (%) *</label>
                      <input
                        type="number"
                        value={createForm.interestRate}
                        onChange={(e) => setCreateForm({ ...createForm, interestRate: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                        required
                      />
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Flat Interest Amount (₹) *</label>
                      <input
                        type="number"
                        value={createForm.flatInterestAmount}
                        onChange={(e) => setCreateForm({ ...createForm, flatInterestAmount: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                        required
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Start Date</label>
                    <input
                      type="date"
                      value={createForm.startDate}
                      onChange={(e) => setCreateForm({ ...createForm, startDate: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Due Date</label>
                    <input
                      type="date"
                      value={createForm.dueDate}
                      onChange={(e) => setCreateForm({ ...createForm, dueDate: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Internal Notes</label>
                  <textarea
                    value={createForm.notes}
                    onChange={(e) => setCreateForm({ ...createForm, notes: e.target.value })}
                    rows={2}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-850 dark:text-slate-200"
                  />
                </div>

                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md transition"
                >
                  Confirm Credit Dispatch
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ==========================================
            MODAL: ADD REPAYMENT LOG
           ========================================== */}
        {showPaymentModal && selectedLoan && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="w-full max-w-md bg-white dark:bg-[#0b1c15] border border-slate-200 dark:border-emerald-950 rounded-2xl overflow-hidden shadow-2xl">
              <div className="px-6 py-4 bg-slate-50 dark:bg-emerald-950/20 border-b border-slate-100 dark:border-emerald-950/40 flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Record Loan Repayment</span>
                <button onClick={() => setShowPaymentModal(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
              </div>
              <div className="p-5 bg-amber-500/5 border-b border-slate-100 dark:border-emerald-950/35 text-xs text-slate-600 dark:text-slate-300">
                Borrower: <span className="font-bold">{selectedLoan.customerId?.name}</span> • Principal: ₹{selectedLoan.principalAmount}
              </div>
              <form onSubmit={handleRecordPayment} className="p-6 space-y-4">
                {formError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-xs font-medium">
                    {formError}
                  </div>
                )}
                
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Repayment Amount (₹) *</label>
                  <input
                    type="number"
                    step="any"
                    value={paymentForm.amount}
                    onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Transaction ID / Reference</label>
                  <input
                    type="text"
                    value={paymentForm.transactionId}
                    onChange={(e) => setPaymentForm({ ...paymentForm, transactionId: e.target.value })}
                    placeholder="e.g. Bank Transfer ID, Receipt #"
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Notes</label>
                  <input
                    type="text"
                    value={paymentForm.notes}
                    onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md transition"
                >
                  Log Payment Transaction
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default Loans;
