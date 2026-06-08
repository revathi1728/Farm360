import React, { useState, useEffect } from 'react';
import API from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  TrendingUp,
  PlusCircle,
  FileSpreadsheet,
  Loader,
  X,
  Search,
  ChevronRight,
  TrendingDown,
  Info,
  DollarSign
} from 'lucide-react';

const CropTrading = () => {
  // States
  const [trades, setTrades] = useState([]);
  const [dealers, setDealers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [typeFilter, setTypeFilter] = useState('');
  const [cropFilter, setCropFilter] = useState('');
  const [dealerSearch, setDealerSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });

  // Modal
  const [showTradeModal, setShowTradeModal] = useState(false);
  const [activeTab, setActiveTab] = useState('trades'); // 'trades' or 'dealers' or 'analytics'

  // Form
  const [tradeForm, setTradeForm] = useState({
    customerId: '',
    type: 'purchase', // Default purchase
    cropName: 'Cotton',
    quantity: '',
    pricePerUnit: '',
    dealerName: '',
    dealerContact: '',
    notes: ''
  });

  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tradeRes, dealerRes, analyticRes, customerRes] = await Promise.all([
        API.get(`/crops?type=${typeFilter}&cropName=${cropFilter}&dealerName=${dealerSearch}&page=${page}&limit=10`),
        API.get('/crops/dealers'),
        API.get('/crops/analytics'),
        API.get('/customers')
      ]);

      if (tradeRes.data.success) {
        setTrades(tradeRes.data.data);
        setPagination(tradeRes.data.pagination);
      }
      if (dealerRes.data.success) setDealers(dealerRes.data.data);
      if (analyticRes.data.success) setAnalytics(analyticRes.data.analytics || analyticRes.data);
      if (customerRes.data.success) setCustomers(customerRes.data.data);
    } catch (err) {
      console.error('Failed to load crop trading data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [typeFilter, cropFilter, dealerSearch, page]);

  const handleOpenTrade = () => {
    setTradeForm({
      customerId: '',
      type: 'purchase',
      cropName: 'Cotton',
      quantity: '',
      pricePerUnit: '',
      dealerName: '',
      dealerContact: '',
      notes: ''
    });
    setFormError('');
    setShowTradeModal(true);
  };

  const handleRecordTrade = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);
    try {
      const res = await API.post('/crops', {
        ...tradeForm,
        quantity: Number(tradeForm.quantity),
        pricePerUnit: Number(tradeForm.pricePerUnit)
      });
      if (res.data.success) {
        setShowTradeModal(false);
        fetchData();
      }
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to record crop trade.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDownloadExcel = async () => {
    try {
      const res = await API.get('/reports/crops/excel', { responseType: 'blob' });
      const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'crop_trading_history.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to download Excel sheet.');
    }
  };

  const cropOptions = ['Cotton', 'Chilli', 'Maize', 'Paddy', 'Groundnut', 'Turmeric'];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Crop Trading Ledgers</h1>
            <p className="text-xs text-slate-500 dark:text-emerald-500 mt-1">
              Log transactions for Cotton, Chilli, Maize, Paddy, Groundnut, and Turmeric.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleDownloadExcel}
              className="flex items-center gap-1.5 py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold shadow-md transition"
            >
              <FileSpreadsheet size={14} />
              Export Register
            </button>
            <button
              onClick={handleOpenTrade}
              className="flex items-center gap-1.5 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md transition"
            >
              <PlusCircle size={14} />
              Record Trade
            </button>
          </div>
        </div>

        {/* ANALYTICS SUMMARY GRID */}
        {analytics && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="glass-panel p-5 rounded-2xl flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Total Crop Purchases</span>
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                  ₹{analytics.summary.totalPurchases.toLocaleString('en-IN')}
                </h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                <TrendingDown size={20} />
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Total Crop Sales</span>
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                  ₹{analytics.summary.totalSales.toLocaleString('en-IN')}
                </h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600">
                <TrendingUp size={20} />
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Net Trading Profit</span>
                <h3 className={`text-xl font-bold ${analytics.summary.totalProfit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                  ₹{analytics.summary.totalProfit.toLocaleString('en-IN')}
                </h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                <DollarSign size={20} />
              </div>
            </div>
          </div>
        )}

        {/* TABS SELECT */}
        <div className="flex border-b border-slate-200 dark:border-emerald-950/60 gap-4">
          <button
            onClick={() => setActiveTab('trades')}
            className={`py-3 text-xs font-bold border-b-2 px-1 transition ${
              activeTab === 'trades' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-400 hover:text-slate-500'
            }`}
          >
            Transaction Register
          </button>
          <button
            onClick={() => setActiveTab('dealers')}
            className={`py-3 text-xs font-bold border-b-2 px-1 transition ${
              activeTab === 'dealers' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-400 hover:text-slate-500'
            }`}
          >
            Dealer Directory
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`py-3 text-xs font-bold border-b-2 px-1 transition ${
              activeTab === 'analytics' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-400 hover:text-slate-500'
            }`}
          >
            Commodity Profit Reports
          </button>
        </div>

        {/* TAB CONTENTS */}
        {loading ? (
          <div className="p-16 flex justify-center">
            <Loader className="animate-spin text-emerald-600" size={24} />
          </div>
        ) : (
          <div>
            {/* 1. TRANSACTION REGISTER */}
            {activeTab === 'trades' && (
              <div className="space-y-4">
                {/* FILTERS */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    type="text"
                    placeholder="Search by dealer name..."
                    value={dealerSearch}
                    onChange={(e) => setDealerSearch(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-emerald-950/60 bg-white dark:bg-[#0b1c15]/50 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                  <select
                    value={cropFilter}
                    onChange={(e) => setCropFilter(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-emerald-950/60 bg-white dark:bg-[#0b1c15]/50 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-800 dark:text-slate-200"
                  >
                    <option value="">All Crop Types</option>
                    {cropOptions.map((crop) => (
                      <option key={crop} value={crop}>{crop}</option>
                    ))}
                  </select>
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-emerald-950/60 bg-white dark:bg-[#0b1c15]/50 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-800 dark:text-slate-200"
                  >
                    <option value="">All Trade Types</option>
                    <option value="purchase">Purchases (Buy)</option>
                    <option value="sale">Sales (Sell)</option>
                  </select>
                </div>

                <div className="glass-panel rounded-2xl overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-emerald-950/20 border-b border-slate-100 dark:border-emerald-950/60 text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px]">
                          <th className="px-5 py-3.5">Date</th>
                          <th className="px-5 py-3.5">Crop</th>
                          <th className="px-5 py-3.5 text-center">Type</th>
                          <th className="px-5 py-3.5 text-center">Quantity (Qntl)</th>
                          <th className="px-5 py-3.5 text-right">Price/Qntl</th>
                          <th className="px-5 py-3.5 text-right">Total Price</th>
                          <th className="px-5 py-3.5">Dealer / Client Link</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-emerald-950/30">
                        {trades.length === 0 ? (
                          <tr>
                            <td colSpan="7" className="text-center text-slate-400 py-8 italic">No trades matching current filters.</td>
                          </tr>
                        ) : (
                          trades.map((trade) => (
                            <tr key={trade._id} className="hover:bg-slate-50/50 dark:hover:bg-emerald-950/10 transition">
                              <td className="px-5 py-3.5 text-slate-400">{new Date(trade.date).toLocaleDateString()}</td>
                              <td className="px-5 py-3.5 font-bold text-slate-800 dark:text-slate-200">{trade.cropName}</td>
                              <td className="px-5 py-3.5 text-center">
                                <span className={`text-[9px] px-2 py-0.5 rounded-full font-extrabold uppercase ${
                                  trade.type === 'purchase' ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
                                }`}>
                                  {trade.type}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 text-center font-semibold text-slate-705 text-slate-700 dark:text-slate-300">{trade.quantity}</td>
                              <td className="px-5 py-3.5 text-right text-slate-500 dark:text-slate-400 font-medium">₹{trade.pricePerUnit}</td>
                              <td className="px-5 py-3.5 text-right font-bold text-slate-800 dark:text-slate-200">₹{trade.totalPrice}</td>
                              <td className="px-5 py-3.5">
                                <span className="font-semibold text-slate-700 dark:text-slate-300">{trade.dealerName}</span>
                                {trade.customerId && <div className="text-[9px] text-slate-400 font-medium">Customer: {trade.customerId.name}</div>}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {pagination.pages > 1 && (
                    <div className="px-6 py-4 bg-slate-50 dark:bg-[#0b1c15]/20 border-t border-slate-100 dark:border-emerald-950/40 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500">Page {pagination.page} of {pagination.pages}</span>
                      <div className="flex gap-2">
                        <button disabled={page === 1} onClick={() => setPage(page - 1)} className="px-3 py-1 border rounded disabled:opacity-50 text-[10px] font-bold">Prev</button>
                        <button disabled={page === pagination.pages} onClick={() => setPage(page + 1)} className="px-3 py-1 border rounded disabled:opacity-50 text-[10px] font-bold">Next</button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. DEALER DIRECTORY */}
            {activeTab === 'dealers' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {dealers.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-6 md:col-span-3 text-center">No dealers registered in trading directories.</p>
                ) : (
                  dealers.map((dealer) => (
                    <div key={dealer._id} className="glass-panel p-5 rounded-2xl shadow-sm space-y-3">
                      <div>
                        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">{dealer.name}</h4>
                        <p className="text-xs text-slate-500 mt-1">Phone: {dealer.contact || 'N/A'}</p>
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-slate-450 border-t border-slate-100 dark:border-emerald-950/20 pt-3">
                        <span>Trades count: {dealer.totalTrades}</span>
                        <span>Active since: {new Date(dealer.lastTradeDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* 3. COMMODITY PROFIT REPORTS */}
            {activeTab === 'analytics' && analytics && (
              <div className="glass-panel rounded-2xl overflow-hidden shadow-sm animate-in fade-in duration-200">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-emerald-950/20 border-b border-slate-100 dark:border-emerald-950/60 text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px]">
                      <th className="px-6 py-4">Commodity Crop</th>
                      <th className="px-6 py-4 text-center">Purchases (Qntl)</th>
                      <th className="px-6 py-4 text-right">Purchase Value (₹)</th>
                      <th className="px-6 py-4 text-center">Sales (Qntl)</th>
                      <th className="px-6 py-4 text-right">Sales Value (₹)</th>
                      <th className="px-6 py-4 text-right">Net Profit / Loss</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-emerald-950/30">
                    {analytics.data.map((crop) => (
                      <tr key={crop.cropName} className="hover:bg-slate-50/50 dark:hover:bg-emerald-950/10 transition">
                        <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-200">{crop.cropName}</td>
                        <td className="px-6 py-4 text-center text-slate-600 dark:text-slate-400 font-semibold">{crop.purchaseQuantity}</td>
                        <td className="px-6 py-4 text-right text-slate-500 dark:text-slate-400">₹{crop.purchaseValue.toLocaleString('en-IN')}</td>
                        <td className="px-6 py-4 text-center text-slate-600 dark:text-slate-400 font-semibold">{crop.saleQuantity}</td>
                        <td className="px-6 py-4 text-right text-slate-500 dark:text-slate-400">₹{crop.saleValue.toLocaleString('en-IN')}</td>
                        <td className={`px-6 py-4 text-right font-extrabold ${crop.netProfit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                          ₹{crop.netProfit.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ==========================================
            MODAL: RECORD TRADE
           ========================================== */}
        {showTradeModal && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="w-full max-w-lg bg-white dark:bg-[#0b1c15] border border-slate-200 dark:border-emerald-950 rounded-2xl overflow-hidden shadow-2xl animate-in fade-in duration-200">
              <div className="px-6 py-4 bg-slate-50 dark:bg-emerald-950/20 border-b border-slate-100 dark:border-emerald-950/40 flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Record Commodity Transaction</span>
                <button onClick={() => setShowTradeModal(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
              </div>
              <form onSubmit={handleRecordTrade} className="p-6 space-y-4">
                {formError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-xs font-medium">
                    {formError}
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Trade Action</label>
                    <select
                      value={tradeForm.type}
                      onChange={(e) => setTradeForm({ ...tradeForm, type: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      required
                    >
                      <option value="purchase">Purchase (Buy Commodity)</option>
                      <option value="sale">Sale (Sell Commodity)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Crop Commodity</label>
                    <select
                      value={tradeForm.cropName}
                      onChange={(e) => setTradeForm({ ...tradeForm, cropName: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      required
                    >
                      {cropOptions.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Quantity (Quintals) *</label>
                    <input
                      type="number"
                      step="any"
                      placeholder="e.g. 50"
                      value={tradeForm.quantity}
                      onChange={(e) => setTradeForm({ ...tradeForm, quantity: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Price per Quintal (₹) *</label>
                    <input
                      type="number"
                      step="any"
                      placeholder="e.g. 7500"
                      value={tradeForm.pricePerUnit}
                      onChange={(e) => setTradeForm({ ...tradeForm, pricePerUnit: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Dealer Name *</label>
                    <input
                      type="text"
                      placeholder="e.g. Siva traders"
                      value={tradeForm.dealerName}
                      onChange={(e) => setTradeForm({ ...tradeForm, dealerName: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Dealer Contact Phone</label>
                    <input
                      type="text"
                      placeholder="e.g. 9876543210"
                      value={tradeForm.dealerContact}
                      onChange={(e) => setTradeForm({ ...tradeForm, dealerContact: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Customer Client link (Optional)</label>
                  <select
                    value={tradeForm.customerId}
                    onChange={(e) => setTradeForm({ ...tradeForm, customerId: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                  >
                    <option value="">-- External Trade (No Customer link) --</option>
                    {customers.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} ({c.phone} - {c.village || 'No Village'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Memo Notes</label>
                  <input
                    type="text"
                    value={tradeForm.notes}
                    onChange={(e) => setTradeForm({ ...tradeForm, notes: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md transition"
                >
                  Log Transaction
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default CropTrading;
