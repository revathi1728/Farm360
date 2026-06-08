import React, { useState, useEffect, useContext } from 'react';
import API from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import { AuthContext } from '../context/AuthContext';
import {
  Package,
  PlusCircle,
  Loader,
  X,
  Plus,
  Trash2,
  Edit2,
  AlertTriangle,
  FileText,
  Search,
  Filter,
  Layers,
  Archive
} from 'lucide-react';

const Inventory = () => {
  const { user } = useContext(AuthContext);

  // States
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [alertsCount, setAlertsCount] = useState(0);

  // Modal controls
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Forms states
  const [formData, setFormData] = useState({
    itemName: '',
    category: 'Fertilizers',
    stockQuantity: '',
    unit: 'Bags',
    lowStockThreshold: '5',
    notes: ''
  });

  const [selectedItem, setSelectedItem] = useState(null);
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // Load inventory items
  const fetchInventory = async () => {
    setLoading(true);
    try {
      const res = await API.get('/inventory');
      if (res.data.success) {
        setItems(res.data.data);
        
        // Calculate low stock alerts count locally
        const alerts = res.data.data.filter(item => item.stockQuantity <= item.lowStockThreshold);
        setAlertsCount(alerts.length);
      }
    } catch (err) {
      console.error('Failed to load inventory:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  // Filtered items
  const filteredItems = items.filter(item => {
    const matchesSearch = item.itemName.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter ? item.category === categoryFilter : true;
    return matchesSearch && matchesCategory;
  });

  // Open modals
  const handleOpenAdd = () => {
    setFormData({
      itemName: '',
      category: 'Fertilizers',
      stockQuantity: '',
      unit: 'Bags',
      lowStockThreshold: '5',
      notes: ''
    });
    setFormError('');
    setShowAddModal(true);
  };

  const handleOpenEdit = (item) => {
    setSelectedItem(item);
    setFormData({
      itemName: item.itemName,
      category: item.category,
      stockQuantity: item.stockQuantity,
      unit: item.unit,
      lowStockThreshold: item.lowStockThreshold,
      notes: item.notes || ''
    });
    setFormError('');
    setShowEditModal(true);
  };

  // Submit Operations
  const handleAddItem = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);
    try {
      const res = await API.post('/inventory', {
        ...formData,
        stockQuantity: Number(formData.stockQuantity),
        lowStockThreshold: Number(formData.lowStockThreshold)
      });
      if (res.data.success) {
        setShowAddModal(false);
        fetchInventory();
      }
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to add inventory item.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditItem = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);
    try {
      const res = await API.put(`/inventory/${selectedItem._id}`, {
        ...formData,
        stockQuantity: Number(formData.stockQuantity),
        lowStockThreshold: Number(formData.lowStockThreshold)
      });
      if (res.data.success) {
        setShowEditModal(false);
        fetchInventory();
      }
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to update inventory item.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm('Delete this inventory item?')) return;
    try {
      const res = await API.delete(`/inventory/${id}`);
      if (res.data.success) {
        fetchInventory();
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed.');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        {/* HEADER AREA */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Agricultural Inventory Ledger</h1>
            <p className="text-xs text-slate-500 dark:text-emerald-500 mt-1">
              Track stock levels for seeds, fertilizers, pesticides, and machinery spare parts.
            </p>
          </div>
          
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 py-2.5 px-4 bg-emerald-650 hover:bg-emerald-600 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md transition shrink-0"
          >
            <PlusCircle size={15} />
            Add Stock Item
          </button>
        </div>

        {/* METRICS ROW */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-white dark:bg-[#0b1c15] rounded-xl border border-slate-200 dark:border-emerald-950/60 shadow-sm flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-650 dark:text-emerald-400 flex items-center justify-center font-bold">
              <Archive size={20} />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Total Items</span>
              <span className="text-lg font-bold text-slate-850 dark:text-slate-200">{items.length} Configured</span>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-[#0b1c15] rounded-xl border border-slate-200 dark:border-emerald-950/60 shadow-sm flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-550 flex items-center justify-center font-bold">
              <Layers size={20} />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Categories</span>
              <span className="text-lg font-bold text-slate-850 dark:text-slate-200">
                {new Set(items.map(i => i.category)).size} Active
              </span>
            </div>
          </div>

          <div className={`p-4 rounded-xl border shadow-sm flex items-center gap-4 transition ${
            alertsCount > 0 
              ? 'bg-amber-500/5 border-amber-500/15' 
              : 'bg-white dark:bg-[#0b1c15] border-slate-200 dark:border-emerald-950/60'
          }`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
              alertsCount > 0 
                ? 'bg-amber-100 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 animate-pulse' 
                : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400'
            }`}>
              <AlertTriangle size={20} />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Low Stock Warnings</span>
              <span className={`text-lg font-bold ${alertsCount > 0 ? 'text-amber-600' : 'text-slate-800'}`}>
                {alertsCount} Items Alerting
              </span>
            </div>
          </div>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative sm:col-span-2">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search by stock item name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-emerald-950/60 bg-white dark:bg-[#0b1c15]/50 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-emerald-950/60 bg-white dark:bg-[#0b1c15]/50 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-800 dark:text-slate-200"
            >
              <option value="">-- All Categories --</option>
              <option value="Fertilizers">Fertilizers</option>
              <option value="Seeds">Seeds</option>
              <option value="Pesticides">Pesticides</option>
              <option value="Spare Parts">Spare Parts</option>
            </select>
          </div>
        </div>

        {/* DATA CONTAINER */}
        <div className="glass-panel rounded-2xl overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-16 flex flex-col items-center gap-3">
              <Loader className="animate-spin text-emerald-600" size={24} />
              <span className="text-xs text-slate-400">Loading inventory logs...</span>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="p-16 text-center text-xs text-slate-400">
              No inventory stock records match your conditions.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-slate-50 dark:bg-emerald-950/20 border-b border-slate-100 dark:border-emerald-950/60 text-slate-500 dark:text-slate-400 font-bold text-[11px] uppercase tracking-wider">
                    <th className="px-6 py-4">Item Name</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4 text-center">Current Stock</th>
                    <th className="px-6 py-4 text-center">Alert Threshold</th>
                    <th className="px-6 py-4">Notes</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-emerald-950/30 text-xs">
                  {filteredItems.map((item) => {
                    const isLowStock = item.stockQuantity <= item.lowStockThreshold;

                    return (
                      <tr 
                        key={item._id} 
                        className={`transition ${
                          isLowStock 
                            ? 'bg-amber-500/5 hover:bg-amber-500/10' 
                            : 'hover:bg-slate-50/50 dark:hover:bg-emerald-950/10'
                        }`}
                      >
                        <td className="px-6 py-4 font-semibold text-slate-850 dark:text-slate-200">
                          <div className="flex items-center gap-2">
                            <span>{item.itemName}</span>
                            {isLowStock && (
                              <span className="flex items-center gap-0.5 px-1.5 py-0.5 text-[8px] font-extrabold bg-amber-500 text-white rounded uppercase tracking-wider shrink-0">
                                <AlertTriangle size={10} /> Low Stock
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{item.category}</td>
                        <td className="px-6 py-4 text-center font-bold text-slate-800 dark:text-slate-200">
                          <span className={isLowStock ? 'text-amber-600 font-extrabold' : ''}>
                            {item.stockQuantity} {item.unit}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center text-slate-500 font-medium">
                          {item.lowStockThreshold} {item.unit}
                        </td>
                        <td className="px-6 py-4 text-slate-500 dark:text-slate-400 max-w-[200px] truncate">
                          {item.notes || 'N/A'}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleOpenEdit(item)}
                              title="Edit/Update Stock"
                              className="p-1.5 rounded-lg hover:bg-sky-50 dark:hover:bg-sky-900/20 text-sky-600 dark:text-sky-400 transition"
                            >
                              <Edit2 size={14} />
                            </button>
                            {user && (user.role === 'admin' || user.role === 'MAIN_FARMER') && (
                              <button
                                onClick={() => handleDeleteItem(item._id)}
                                title="Delete Item"
                                className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-550 dark:text-red-400 transition"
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
            MODAL: ADD STOCK ITEM
           ========================================== */}
        {showAddModal && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="w-full max-w-md bg-white dark:bg-[#0b1c15] border border-slate-200 dark:border-emerald-950 rounded-2xl overflow-hidden shadow-2xl">
              <div className="px-6 py-4 bg-slate-50 dark:bg-emerald-950/20 border-b border-slate-100 dark:border-emerald-950/40 flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Add Stock Item</span>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
              </div>
              <form onSubmit={handleAddItem} className="p-6 space-y-4">
                {formError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-xs font-medium">
                    {formError}
                  </div>
                )}
                
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Item Supply Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Urea Fertilizer, Hybrid Tomato Seeds"
                    value={formData.itemName}
                    onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    >
                      <option value="Fertilizers">Fertilizers</option>
                      <option value="Seeds">Seeds</option>
                      <option value="Pesticides">Pesticides</option>
                      <option value="Spare Parts">Spare Parts</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Packaging Unit</label>
                    <select
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    >
                      <option value="Bags">Bags</option>
                      <option value="Kg">Kg</option>
                      <option value="Liters">Liters</option>
                      <option value="Packets">Packets</option>
                      <option value="Units">Units (Pieces)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Initial Stock Qty *</label>
                    <input
                      type="number"
                      placeholder="e.g. 50"
                      value={formData.stockQuantity}
                      onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Alert Threshold *</label>
                    <input
                      type="number"
                      placeholder="e.g. 5"
                      value={formData.lowStockThreshold}
                      onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Remarks / Storage Notes</label>
                  <input
                    type="text"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    placeholder="e.g. Store in Room A, keep dry"
                  />
                </div>

                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full py-3 bg-emerald-655 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md transition"
                >
                  Save Stock Item
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ==========================================
            MODAL: EDIT STOCK ITEM / STOCK REPLENISH
           ========================================== */}
        {showEditModal && selectedItem && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="w-full max-w-md bg-white dark:bg-[#0b1c15] border border-slate-200 dark:border-emerald-950 rounded-2xl overflow-hidden shadow-2xl">
              <div className="px-6 py-4 bg-slate-50 dark:bg-emerald-950/20 border-b border-slate-100 dark:border-emerald-950/40 flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Update Stock Level</span>
                <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
              </div>
              <form onSubmit={handleEditItem} className="p-6 space-y-4">
                {formError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-xs font-medium">
                    {formError}
                  </div>
                )}
                
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Item Supply Name *</label>
                  <input
                    type="text"
                    value={formData.itemName}
                    onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    >
                      <option value="Fertilizers">Fertilizers</option>
                      <option value="Seeds">Seeds</option>
                      <option value="Pesticides">Pesticides</option>
                      <option value="Spare Parts">Spare Parts</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Packaging Unit</label>
                    <select
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-850 dark:text-white"
                    >
                      <option value="Bags">Bags</option>
                      <option value="Kg">Kg</option>
                      <option value="Liters">Liters</option>
                      <option value="Packets">Packets</option>
                      <option value="Units">Units (Pieces)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Current Stock Qty *</label>
                    <input
                      type="number"
                      value={formData.stockQuantity}
                      onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Alert Threshold *</label>
                    <input
                      type="number"
                      value={formData.lowStockThreshold}
                      onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Remarks / Storage Notes</label>
                  <input
                    type="text"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full py-3 bg-emerald-655 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md transition"
                >
                  Update Item Details
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default Inventory;
