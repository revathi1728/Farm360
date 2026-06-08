import React, { useState, useEffect, useContext } from 'react';
import API from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import { AuthContext } from '../context/AuthContext';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  User,
  Phone,
  MapPin,
  FileText,
  UserPlus,
  Loader,
  X,
  PlusCircle,
  Eye,
  Calendar,
  Banknote,
  IndianRupee,
  TrendingDown,
  TrendingUp,
  CreditCard,
  Notebook
} from 'lucide-react';

const Customers = () => {
  const { user } = useContext(AuthContext);
  
  // State for directories
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [villageFilter, setVillageFilter] = useState('');
  
  // Form Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Selected Customer
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  // Form Fields for Customer
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    village: '',
    address: '',
    notes: ''
  });

  // Form Fields for Payment Collection
  const [paymentData, setPaymentData] = useState({
    amount: '',
    paymentMethod: 'Cash',
    paymentDate: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/customers`);
      if (res.data.success) {
        // Filter locally based on search and village
        let filtered = res.data.data;
        if (search) {
          filtered = filtered.filter(c => 
            c.name.toLowerCase().includes(search.toLowerCase()) || 
            c.phone.includes(search)
          );
        }
        if (villageFilter) {
          filtered = filtered.filter(c => 
            c.village && c.village.toLowerCase().includes(villageFilter.toLowerCase())
          );
        }
        setCustomers(filtered);
      }
    } catch (err) {
      console.error('Failed to fetch customers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [search, villageFilter]);

  // Handle Profile Click
  const handleViewProfile = async (customer) => {
    setSelectedCustomer(customer);
    setShowProfileModal(true);
    setProfileLoading(true);
    try {
      const res = await API.get(`/customers/${customer._id}`);
      if (res.data.success) {
        setProfileData(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load profile details:', err);
    } finally {
      setProfileLoading(false);
    }
  };

  // Open Edit Form
  const handleOpenEdit = (customer) => {
    setSelectedCustomer(customer);
    setFormData({
      name: customer.name,
      phone: customer.phone,
      village: customer.village || '',
      address: customer.address || '',
      notes: customer.notes || ''
    });
    setFormError('');
    setShowEditModal(true);
  };

  // Open Add Form
  const handleOpenAdd = () => {
    setFormData({
      name: '',
      phone: '',
      village: '',
      address: '',
      notes: ''
    });
    setFormError('');
    setShowAddModal(true);
  };

  // Open Payment Modal
  const handleOpenPayment = (customer) => {
    setSelectedCustomer(customer);
    setPaymentData({
      amount: '',
      paymentMethod: 'Cash',
      paymentDate: new Date().toISOString().split('T')[0],
      notes: ''
    });
    setFormError('');
    setShowPaymentModal(true);
  };

  // Submit Add Customer Form
  const handleAddCustomer = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);

    try {
      const res = await API.post('/customers', formData);
      if (res.data.success) {
        setShowAddModal(false);
        fetchCustomers();
      }
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to save customer profile.');
    } finally {
      setFormLoading(false);
    }
  };

  // Submit Edit Customer Form
  const handleEditCustomer = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);

    try {
      const res = await API.put(`/customers/${selectedCustomer._id}`, formData);
      if (res.data.success) {
        setShowEditModal(false);
        fetchCustomers();
      }
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to update customer profile.');
    } finally {
      setFormLoading(false);
    }
  };

  // Delete Customer
  const handleDeleteCustomer = async (id) => {
    if (!window.confirm('Are you sure you want to delete this customer? All associated data will be deleted.')) return;

    try {
      const res = await API.delete(`/customers/${id}`);
      if (res.data.success) {
        fetchCustomers();
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed.');
    }
  };

  // Submit Payment Collection Form
  const handleCollectPayment = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);

    try {
      const res = await API.post('/ledger/payments', {
        customerId: selectedCustomer._id,
        amount: Number(paymentData.amount),
        paymentDate: paymentData.paymentDate,
        paymentMethod: paymentData.paymentMethod,
        notes: paymentData.notes
      });

      if (res.data.success) {
        setShowPaymentModal(false);
        fetchCustomers();
        // Refresh profile view if it's currently open
        if (showProfileModal) {
          handleViewProfile(selectedCustomer);
        }
      }
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to record payment collection.');
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        {/* HEADER AREA */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Customer Directory (Khata Ledger)</h1>
            <p className="text-xs text-slate-500 dark:text-emerald-500 mt-1">
              Manage farmer clients, review outstanding balances, and log credit/payment ledger entries.
            </p>
          </div>
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 py-2.5 px-4 bg-emerald-650 hover:bg-emerald-600 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition shrink-0"
          >
            <UserPlus size={16} />
            Add Customer
          </button>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative sm:col-span-2">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search by customer name or phone number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-emerald-950/60 bg-white dark:bg-[#0b1c15]/50 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
          <div>
            <input
              type="text"
              placeholder="Filter by village..."
              value={villageFilter}
              onChange={(e) => setVillageFilter(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-emerald-950/60 bg-white dark:bg-[#0b1c15]/50 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        {/* DATA CONTAINER */}
        <div className="glass-panel rounded-2xl overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-16 flex flex-col items-center gap-3">
              <Loader className="animate-spin text-emerald-600" size={24} />
              <span className="text-xs text-slate-400">Loading customer database...</span>
            </div>
          ) : customers.length === 0 ? (
            <div className="p-16 text-center text-xs text-slate-400">
              No registered customers found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-slate-50 dark:bg-emerald-950/20 border-b border-slate-100 dark:border-emerald-950/60 text-slate-500 dark:text-slate-400 font-bold text-[11px] uppercase tracking-wider">
                    <th className="px-6 py-4">Customer Name</th>
                    <th className="px-6 py-4">Contact Phone</th>
                    <th className="px-6 py-4">Village</th>
                    <th className="px-6 py-4">Specific Address</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-emerald-950/30 text-xs">
                  {customers.map((customer) => (
                    <tr key={customer._id} className="hover:bg-slate-50/50 dark:hover:bg-emerald-950/10 transition">
                      <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">{customer.name}</td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{customer.phone}</td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-300 font-medium">{customer.village || 'N/A'}</td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400 max-w-[200px] truncate">{customer.address || 'N/A'}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleViewProfile(customer)}
                            title="View Profile & Khata Ledger"
                            className="flex items-center gap-1 py-1.5 px-2.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 transition border border-emerald-100 dark:border-emerald-950/50"
                          >
                            <Eye size={13} />
                            <span className="text-[10px] font-bold">Ledger</span>
                          </button>
                          <button
                            onClick={() => handleOpenPayment(customer)}
                            title="Collect Payment"
                            className="flex items-center gap-1 py-1.5 px-2.5 rounded-lg hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-500 text-emerald-700 bg-emerald-50 dark:bg-emerald-950/20 dark:text-emerald-400 transition"
                          >
                            <IndianRupee size={13} />
                            <span className="text-[10px] font-bold">Collect Pay</span>
                          </button>
                          <button
                            onClick={() => handleOpenEdit(customer)}
                            title="Edit Customer"
                            className="p-1.5 rounded-lg hover:bg-sky-50 dark:hover:bg-sky-900/20 text-sky-600 dark:text-sky-400 transition"
                          >
                            <Edit2 size={13} />
                          </button>
                          {user && (user.role === 'admin' || user.role === 'MAIN_FARMER') && (
                            <button
                              onClick={() => handleDeleteCustomer(customer._id)}
                              title="Delete Profile"
                              className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 dark:text-red-400 transition"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ==========================================
            MODAL: ADD CUSTOMER
           ========================================== */}
        {showAddModal && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="w-full max-w-lg bg-white dark:bg-[#0b1c15] border border-slate-200 dark:border-emerald-950 rounded-2xl overflow-hidden shadow-2xl">
              <div className="px-6 py-4 bg-slate-50 dark:bg-emerald-950/20 border-b border-slate-100 dark:border-emerald-950/40 flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Register New Customer</span>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
              </div>
              <form onSubmit={handleAddCustomer} className="p-6 space-y-4">
                {formError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-xs font-medium">
                    {formError}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Customer Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Phone Number *</label>
                    <input
                      type="text"
                      placeholder="e.g. 9876543210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Village</label>
                    <input
                      type="text"
                      value={formData.village}
                      onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Specific Address</label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Memo Notes / Specific Land Details</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md transition"
                >
                  Save Registration
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ==========================================
            MODAL: EDIT CUSTOMER
           ========================================== */}
        {showEditModal && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="w-full max-w-lg bg-white dark:bg-[#0b1c15] border border-slate-200 dark:border-emerald-950 rounded-2xl overflow-hidden shadow-2xl">
              <div className="px-6 py-4 bg-slate-50 dark:bg-emerald-950/20 border-b border-slate-100 dark:border-emerald-950/40 flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Edit Customer Profile</span>
                <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
              </div>
              <form onSubmit={handleEditCustomer} className="p-6 space-y-4">
                {formError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-xs font-medium">
                    {formError}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Customer Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Phone Number *</label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Village</label>
                    <input
                      type="text"
                      value={formData.village}
                      onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Address</label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md transition"
                >
                  Update Profile
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ==========================================
            MODAL: COLLECT PAYMENT
           ========================================== */}
        {showPaymentModal && selectedCustomer && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="w-full max-w-md bg-white dark:bg-[#0b1c15] border border-slate-200 dark:border-emerald-950 rounded-2xl overflow-hidden shadow-2xl">
              <div className="px-6 py-4 bg-slate-50 dark:bg-emerald-950/20 border-b border-slate-100 dark:border-emerald-950/40 flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Log Payment Collection</span>
                <button onClick={() => setShowPaymentModal(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
              </div>
              <form onSubmit={handleCollectPayment} className="p-6 space-y-4">
                {formError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-xs font-medium">
                    {formError}
                  </div>
                )}
                <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/30 rounded-xl">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Collecting From</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{selectedCustomer.name} ({selectedCustomer.phone})</span>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Amount Received (₹) *</label>
                  <input
                    type="number"
                    value={paymentData.amount}
                    onChange={(e) => setPaymentData({ ...paymentData, amount: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    placeholder="e.g. 5000"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Payment Method</label>
                    <select
                      value={paymentData.paymentMethod}
                      onChange={(e) => setPaymentData({ ...paymentData, paymentMethod: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-850 dark:text-slate-200"
                    >
                      <option value="Cash">Cash</option>
                      <option value="UPI">UPI</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Cheque">Cheque</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Payment Date</label>
                    <input
                      type="date"
                      value={paymentData.paymentDate}
                      onChange={(e) => setPaymentData({ ...paymentData, paymentDate: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Reference / Remarks</label>
                  <input
                    type="text"
                    value={paymentData.notes}
                    onChange={(e) => setPaymentData({ ...paymentData, notes: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    placeholder="e.g. UPI Txn No or Invoice ref"
                  />
                </div>

                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full py-3 bg-emerald-605 bg-emerald-650 hover:bg-emerald-600 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md transition"
                >
                  Record Payment Collection
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ==========================================
            MODAL: DETAILED CUSTOMER KHATA PROFILE
           ========================================== */}
        {showProfileModal && selectedCustomer && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="w-full max-w-4xl bg-white dark:bg-[#0b1c15] border border-slate-200 dark:border-emerald-950 rounded-2xl overflow-hidden shadow-2xl">
              <div className="px-6 py-4 bg-slate-50 dark:bg-emerald-950/20 border-b border-slate-100 dark:border-emerald-950/40 flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Notebook size={14} className="text-emerald-600" />
                  Khata Ledger & Customer Profile
                </span>
                <button onClick={() => setShowProfileModal(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
              </div>
              
              <div className="p-6 overflow-y-auto max-h-[80vh] space-y-6">
                
                {/* Farmer Profile Card & Ledger Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Info Column */}
                  <div className="p-4 bg-slate-50 dark:bg-[#0e271d]/20 rounded-xl border border-slate-100 dark:border-emerald-950/20 space-y-3 col-span-1">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Contact Profile</h4>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2">
                        <User size={14} className="text-emerald-600 shrink-0" />
                        <span className="font-semibold text-slate-500">Name:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{selectedCustomer.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone size={14} className="text-emerald-600 shrink-0" />
                        <span className="font-semibold text-slate-500">Phone:</span>
                        <span className="font-medium">{selectedCustomer.phone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-emerald-600 shrink-0" />
                        <span className="font-semibold text-slate-500">Village:</span>
                        <span>{selectedCustomer.village || 'N/A'}</span>
                      </div>
                      {selectedCustomer.address && (
                        <div className="text-[11px] leading-relaxed pt-1.5 border-t border-slate-200 dark:border-emerald-950/20">
                          <span className="font-semibold text-slate-400 block uppercase text-[9px]">Address:</span>
                          <span className="text-slate-600 dark:text-slate-300">{selectedCustomer.address}</span>
                        </div>
                      )}
                      {selectedCustomer.notes && (
                        <div className="text-[11px] leading-relaxed pt-1.5 border-t border-slate-200 dark:border-emerald-950/20">
                          <span className="font-semibold text-slate-400 block uppercase text-[9px]">Notes:</span>
                          <span className="text-slate-650 dark:text-slate-350 italic">{selectedCustomer.notes}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Balance details */}
                  <div className="md:col-span-2 grid grid-cols-3 gap-4">
                    {profileLoading ? (
                      <div className="col-span-3 py-12 flex justify-center items-center">
                        <Loader className="animate-spin text-emerald-600" size={24} />
                      </div>
                    ) : (
                      <>
                        <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/10 flex flex-col justify-between">
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-bold text-red-500 uppercase tracking-wider">Total Debits</span>
                            <TrendingDown size={16} className="text-red-500" />
                          </div>
                          <div className="mt-4">
                            <span className="text-xs text-slate-400 font-semibold block">Owed Charges</span>
                            <span className="text-lg font-bold text-red-650">₹{profileData?.totalDebits.toLocaleString('en-IN')}</span>
                          </div>
                        </div>

                        <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10 flex flex-col justify-between">
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-wider">Total Credits</span>
                            <TrendingUp size={16} className="text-emerald-500" />
                          </div>
                          <div className="mt-4">
                            <span className="text-xs text-slate-400 font-semibold block">Payments Logged</span>
                            <span className="text-lg font-bold text-emerald-650">₹{profileData?.totalCredits.toLocaleString('en-IN')}</span>
                          </div>
                        </div>

                        <div className={`p-4 rounded-xl border flex flex-col justify-between ${
                          (profileData?.outstandingBalance || 0) > 0 
                            ? 'bg-amber-500/5 border-amber-500/15' 
                            : 'bg-emerald-500/10 border-emerald-500/20'
                        }`}>
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Outstanding</span>
                            <CreditCard size={16} className={profileData?.outstandingBalance > 0 ? 'text-amber-500' : 'text-emerald-500'} />
                          </div>
                          <div className="mt-4">
                            <span className="text-xs text-slate-400 font-semibold block">Net Ledger Balance</span>
                            <span className={`text-lg font-bold ${profileData?.outstandingBalance > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                              ₹{profileData?.outstandingBalance.toLocaleString('en-IN')}
                            </span>
                            <span className="text-[8px] text-slate-400 block mt-0.5">
                              {profileData?.outstandingBalance > 0 ? 'Customer owes money' : 'No dues pending'}
                            </span>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Sub-Ledger breakdowns */}
                {!profileLoading && profileData && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* Khata Transactions Log (Left 2 columns) */}
                    <div className="lg:col-span-2 space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b pb-2">
                        Ledger Audit Trail
                      </h4>
                      {profileData.ledgerLogs.length === 0 ? (
                        <p className="text-xs text-slate-400 py-6 italic text-center">No ledger logs matching this customer.</p>
                      ) : (
                        <div className="overflow-x-auto max-h-[300px] overflow-y-auto border border-slate-100 dark:border-emerald-950/20 rounded-xl">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 dark:bg-emerald-950/20 text-slate-500 dark:text-slate-400 font-bold text-[10px]">
                              <tr>
                                <th className="px-4 py-2">Date</th>
                                <th className="px-4 py-2">Description</th>
                                <th className="px-4 py-2">Type</th>
                                <th className="px-4 py-2 text-right">Amount</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-emerald-950/20">
                              {profileData.ledgerLogs.map((log) => (
                                <tr key={log._id} className="hover:bg-slate-50/50 dark:hover:bg-emerald-950/10">
                                  <td className="px-4 py-2 text-[10px] text-slate-400">
                                    {new Date(log.date).toLocaleDateString()}
                                  </td>
                                  <td className="px-4 py-2">
                                    <div className="font-semibold text-slate-800 dark:text-slate-350">{log.reason}</div>
                                    <div className="text-[9px] text-slate-400 capitalize">Source: {log.refType}</div>
                                  </td>
                                  <td className="px-4 py-2">
                                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded capitalize ${
                                      log.type === 'Debit' 
                                        ? 'bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400' 
                                        : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400'
                                    }`}>
                                      {log.type}
                                    </span>
                                  </td>
                                  <td className={`px-4 py-2 text-right font-bold ${
                                    log.type === 'Debit' ? 'text-red-500' : 'text-emerald-500'
                                  }`}>
                                    {log.type === 'Debit' ? '-' : '+'}₹{log.amount.toLocaleString('en-IN')}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    {/* Operational records (Right column: Active Loans & Bookings) */}
                    <div className="space-y-6">
                      
                      {/* Active Loans */}
                      <div className="space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b pb-2">
                          <Banknote size={14} className="text-emerald-600 shrink-0" />
                          Loans Issued ({profileData.loans.length})
                        </h4>
                        {profileData.loans.length === 0 ? (
                          <p className="text-[10px] text-slate-400 italic">No loan accounts created.</p>
                        ) : (
                          <div className="space-y-2 max-h-[150px] overflow-y-auto pr-1">
                            {profileData.loans.map((loan) => (
                              <div key={loan._id} className="p-2.5 bg-slate-50 dark:bg-emerald-950/10 border border-slate-100 dark:border-emerald-950/20 rounded-lg flex justify-between items-center text-[11px]">
                                <div>
                                  <span className="font-bold">₹{loan.principalAmount.toLocaleString('en-IN')}</span>
                                  <p className="text-[9px] text-slate-400">Rate: {loan.interestRate}% | Due: {new Date(loan.dueDate).toLocaleDateString()}</p>
                                </div>
                                <span className={`text-[8px] px-1.5 py-0.5 rounded font-bold capitalize ${
                                  loan.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                }`}>
                                  {loan.status}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Equipment Bookings */}
                      <div className="space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b pb-2">
                          <Calendar size={14} className="text-sky-600 shrink-0" />
                          Rentals booked ({profileData.bookings.length})
                        </h4>
                        {profileData.bookings.length === 0 ? (
                          <p className="text-[10px] text-slate-400 italic">No rental bookings recorded.</p>
                        ) : (
                          <div className="space-y-2 max-h-[150px] overflow-y-auto pr-1">
                            {profileData.bookings.map((booking) => (
                              <div key={booking._id} className="p-2.5 bg-slate-50 dark:bg-emerald-950/10 border border-slate-100 dark:border-emerald-950/20 rounded-lg flex justify-between items-center text-[11px]">
                                <div>
                                  <span className="font-bold">Total: ₹{booking.totalAmount.toLocaleString('en-IN')}</span>
                                  <p className="text-[9px] text-slate-400">Date: {new Date(booking.workDate).toLocaleDateString()}</p>
                                </div>
                                <span className={`text-[8px] px-1.5 py-0.5 rounded font-bold capitalize ${
                                  booking.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                }`}>
                                  {booking.status}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                    </div>

                  </div>
                )}

              </div>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default Customers;
