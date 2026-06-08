import React, { useState, useEffect } from 'react';
import API from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  FileText,
  FileSpreadsheet,
  Calendar,
  Loader,
  BarChart2,
  TrendingUp,
  Download
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';

const Reports = () => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Selection States
  const [selectedLoanId, setSelectedLoanId] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('');
  const [selectedType, setSelectedType] = useState('');

  // Local static report visualization data (representing monthly revenue trends)
  const monthlyTrends = [
    { month: 'Jan', Rentals: 45000, CropSales: 120000, LoanReceipts: 60000 },
    { month: 'Feb', Rentals: 52000, CropSales: 180000, LoanReceipts: 75000 },
    { month: 'Mar', Rentals: 68000, CropSales: 290000, LoanReceipts: 90000 },
    { month: 'Apr', Rentals: 40000, CropSales: 95000, LoanReceipts: 110000 },
    { month: 'May', Rentals: 35000, CropSales: 70000, LoanReceipts: 85000 },
    { month: 'Jun', Rentals: 58000, CropSales: 150000, LoanReceipts: 95000 }
  ];

  useEffect(() => {
    const fetchLoans = async () => {
      try {
        const res = await API.get('/loans?limit=100');
        if (res.data.success) {
          setLoans(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLoans();
  }, []);

  const handleDownloadLoanPDF = async () => {
    if (!selectedLoanId) {
      alert('Please select a loan profile first.');
      return;
    }
    try {
      const res = await API.get(`/reports/loans/${selectedLoanId}/pdf`, { responseType: 'blob' });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `statement_${selectedLoanId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to generate PDF statement.');
    }
  };

  const handleDownloadCropExcel = async () => {
    try {
      let query = '';
      if (selectedCrop) query += `cropName=${selectedCrop}&`;
      if (selectedType) query += `type=${selectedType}`;

      const res = await API.get(`/reports/crops/excel?${query}`, { responseType: 'blob' });
      const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'crop_trading_history.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to generate Excel ledger.');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        
        {/* HEADER */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Analytics & Reports Console</h1>
          <p className="text-xs text-slate-500 dark:text-emerald-500 mt-1">
            Export structured registers, generate PDF summaries, and monitor monthly financial trends.
          </p>
        </div>

        {/* EXPORT OPTIONS SECTION */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Card 1: Loan Statement (PDF) */}
          <div className="glass-panel p-6 rounded-2xl shadow-sm space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                <FileText size={18} className="text-emerald-600" />
                <h3 className="text-sm font-bold">Generate Loan Statements (PDF)</h3>
              </div>
              <p className="text-xs text-slate-400">
                Downloads an official farmer statement including loan variables, interest calculations, and transaction records.
              </p>
            </div>

            {loading ? (
              <div className="py-4 flex justify-center"><Loader className="animate-spin text-emerald-600" size={20} /></div>
            ) : (
              <div className="space-y-4 pt-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Select Active Loan</label>
                  <select
                    value={selectedLoanId}
                    onChange={(e) => setSelectedLoanId(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs focus:outline-none"
                  >
                    <option value="">-- Choose Loan Agreement --</option>
                    {loans.map((loan) => (
                      <option key={loan._id} value={loan._id}>
                        {loan.customerId?.name || 'Unknown'} - Principal: ₹{loan.principalAmount} ({new Date(loan.startDate).toLocaleDateString()})
                      </option>
                    ))}
                  </select>
                </div>
                
                <button
                  onClick={handleDownloadLoanPDF}
                  className="w-full py-2.5 bg-emerald-650 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold shadow flex items-center justify-center gap-2 transition"
                >
                  <Download size={14} />
                  Download PDF Statement
                </button>
              </div>
            )}
          </div>

          {/* Card 2: Crop Ledger Register (Excel) */}
          <div className="glass-panel p-6 rounded-2xl shadow-sm space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                <FileSpreadsheet size={18} className="text-amber-500" />
                <h3 className="text-sm font-bold">Export Commodity Registers (Excel)</h3>
              </div>
              <p className="text-xs text-slate-400">
                Compiles purchase and sales records of agricultural inventory items into a spreadsheet.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Crop Name</label>
                  <select
                    value={selectedCrop}
                    onChange={(e) => setSelectedCrop(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs focus:outline-none"
                  >
                    <option value="">All Crops</option>
                    <option value="Cotton">Cotton</option>
                    <option value="Chilli">Chilli</option>
                    <option value="Maize">Maize</option>
                    <option value="Paddy">Paddy</option>
                    <option value="Groundnut">Groundnut</option>
                    <option value="Turmeric">Turmeric</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Transaction Type</label>
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs focus:outline-none"
                  >
                    <option value="">All Types</option>
                    <option value="purchase">Purchases (Buy)</option>
                    <option value="sale">Sales (Sell)</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleDownloadCropExcel}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold shadow flex items-center justify-center gap-2 transition"
              >
                <Download size={14} />
                Download Excel Sheet
              </button>
            </div>
          </div>

        </div>

        {/* MONTHLY REVENUE ANALYSIS CHART */}
        <div className="glass-panel p-6 rounded-2xl shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <BarChart2 size={18} className="text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200">
              Monthly Revenue Performance Analytics (H1 Trend)
            </h3>
          </div>
          
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrends}>
                <defs>
                  <linearGradient id="colorRentals" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2d6a4f" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#2d6a4f" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#d3d3d3" opacity={0.2} />
                <XAxis dataKey="month" stroke="#6b7280" fontSize={11} tickLine={false} />
                <YAxis stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="Rentals" stroke="#2d6a4f" fillOpacity={1} fill="url(#colorRentals)" strokeWidth={2} />
                <Area type="monotone" dataKey="CropSales" stroke="#f59e0b" fillOpacity={1} fill="url(#colorSales)" strokeWidth={2} />
                <Area type="monotone" dataKey="LoanReceipts" stroke="#0077b6" fillOpacity={0} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 mt-4 text-[10px] font-bold text-slate-400 uppercase">
            <div className="flex items-center gap-2">
              <span className="w-3 h-1.5 bg-[#2d6a4f] rounded" />
              <span>Tractor Hire Rentals</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-1.5 bg-[#f59e0b] rounded" />
              <span>Crop Sales Value</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-1.5 bg-[#0077b6] rounded" />
              <span>Loan Collections Receipts</span>
            </div>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default Reports;
