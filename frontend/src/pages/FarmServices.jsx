import React, { useState, useEffect, useContext } from 'react';
import API from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import { AuthContext } from '../context/AuthContext';
import {
  Truck,
  PlusCircle,
  Calendar,
  Wrench,
  Loader,
  X,
  Plus,
  Trash2,
  AlertTriangle,
  User,
  Clock,
  CheckCircle,
  HelpCircle,
  Activity,
  Layers,
  DollarSign,
  UserPlus
} from 'lucide-react';

const FarmServices = () => {
  const { user } = useContext(AuthContext);

  // States
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal controls
  const [showAddService, setShowAddService] = useState(false);
  const [showBookService, setShowBookService] = useState(false);

  // Forms states
  const [serviceForm, setServiceForm] = useState({
    equipmentName: '',
    category: 'Tractor',
    defaultRate: '',
    billingType: 'Per Hour',
    status: 'available'
  });

  // Toggle inline customer creation
  const [useInlineCustomer, setUseInlineCustomer] = useState(false);

  const [bookingForm, setBookingForm] = useState({
    customerId: '',
    inlineCustomer: {
      name: '',
      phone: '',
      village: '',
      address: ''
    },
    equipmentIds: [],
    workDate: new Date().toISOString().split('T')[0],
    hours: '',
    acres: '',
    trips: '',
    rate: '',
    totalAmount: '',
    notes: '',
    status: 'Pending'
  });

  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // Load database entities
  const fetchData = async () => {
    setLoading(true);
    try {
      const [srvRes, bookRes, customerRes] = await Promise.all([
        API.get('/services'),
        API.get('/services/bookings'),
        API.get('/customers')
      ]);

      if (srvRes.data.success) setServices(srvRes.data.data);
      if (bookRes.data.success) setBookings(bookRes.data.data);
      if (customerRes.data.success) setCustomers(customerRes.data.data);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Compute Cost automatically on booking form changes
  useEffect(() => {
    if (bookingForm.equipmentIds.length > 0) {
      const selectedService = services.find((s) => s._id === bookingForm.equipmentIds[0]);
      if (selectedService) {
        let quantity = 0;
        if (selectedService.billingType === 'Per Hour') quantity = parseFloat(bookingForm.hours) || 0;
        else if (selectedService.billingType === 'Per Acre') quantity = parseFloat(bookingForm.acres) || 0;
        else if (selectedService.billingType === 'Per Trip') quantity = parseFloat(bookingForm.trips) || 0;
        else quantity = 1; // Fixed rate

        const selectedRate = parseFloat(bookingForm.rate) || selectedService.defaultRate || 0;
        const total = selectedRate * quantity;
        
        setBookingForm((prev) => ({ 
          ...prev, 
          rate: selectedRate,
          totalAmount: total > 0 ? total.toFixed(2) : '' 
        }));
      }
    }
  }, [bookingForm.equipmentIds, bookingForm.hours, bookingForm.acres, bookingForm.trips, bookingForm.rate, services]);

  // Handle Equipment Selection in Booking
  const handleEquipmentChange = (e) => {
    const serviceId = e.target.value;
    const selectedService = services.find((s) => s._id === serviceId);
    
    if (selectedService) {
      setBookingForm(prev => ({
        ...prev,
        equipmentIds: [serviceId],
        rate: selectedService.defaultRate,
        hours: '',
        acres: '',
        trips: '',
        totalAmount: ''
      }));
    } else {
      setBookingForm(prev => ({
        ...prev,
        equipmentIds: [],
        rate: '',
        hours: '',
        acres: '',
        trips: '',
        totalAmount: ''
      }));
    }
  };

  // Open modals
  const handleOpenAddService = () => {
    setServiceForm({
      equipmentName: '',
      category: 'Tractor',
      defaultRate: '',
      billingType: 'Per Hour',
      status: 'available'
    });
    setFormError('');
    setShowAddService(true);
  };

  const handleOpenBook = () => {
    setBookingForm({
      customerId: '',
      inlineCustomer: {
        name: '',
        phone: '',
        village: '',
        address: ''
      },
      equipmentIds: [],
      workDate: new Date().toISOString().split('T')[0],
      hours: '',
      acres: '',
      trips: '',
      rate: '',
      totalAmount: '',
      notes: '',
      status: 'Pending'
    });
    setUseInlineCustomer(false);
    setFormError('');
    setShowBookService(true);
  };

  // Submit operations
  const handleAddService = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);
    try {
      const res = await API.post('/services', {
        ...serviceForm,
        defaultRate: Number(serviceForm.defaultRate)
      });
      if (res.data.success) {
        setShowAddService(false);
        fetchData();
      }
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to add equipment.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleBookService = async (e) => {
    e.preventDefault();
    setFormError('');
    
    if (!bookingForm.equipmentIds.length) {
      setFormError('Please select at least one machinery item.');
      return;
    }

    if (!useInlineCustomer && !bookingForm.customerId) {
      setFormError('Please select a customer or toggle inline registration.');
      return;
    }

    if (useInlineCustomer && (!bookingForm.inlineCustomer.name || !bookingForm.inlineCustomer.phone)) {
      setFormError('Please fill out the inline customer name and phone.');
      return;
    }

    setFormLoading(true);
    try {
      const payload = {
        equipmentIds: bookingForm.equipmentIds,
        workDate: bookingForm.workDate,
        hours: bookingForm.hours ? Number(bookingForm.hours) : 0,
        acres: bookingForm.acres ? Number(bookingForm.acres) : 0,
        trips: bookingForm.trips ? Number(bookingForm.trips) : 0,
        rate: Number(bookingForm.rate),
        totalAmount: Number(bookingForm.totalAmount),
        notes: bookingForm.notes,
        status: bookingForm.status
      };

      if (useInlineCustomer) {
        payload.inlineCustomer = bookingForm.inlineCustomer;
      } else {
        payload.customerId = bookingForm.customerId;
      }

      const res = await API.post('/services/bookings', payload);
      if (res.data.success) {
        setShowBookService(false);
        fetchData();
      }
    } catch (err) {
      setFormError(err.response?.data?.error || 'Service booking failed.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdateBookingStatus = async (id, status) => {
    if (!window.confirm(`Update booking status to ${status.toUpperCase()}?`)) return;
    try {
      const res = await API.put(`/services/bookings/${id}`, { status });
      if (res.data.success) {
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Update failed.');
    }
  };

  const handleDeleteService = async (id) => {
    if (!window.confirm('Remove this equipment from list?')) return;
    try {
      const res = await API.delete(`/services/${id}`);
      if (res.data.success) {
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed.');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        
        {/* HEADER AREA */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Agricultural Services & Equipment</h1>
            <p className="text-xs text-slate-500 dark:text-emerald-500 mt-1">
              Manage machinery assets (tractors, rotavators, harvesters), customize billing category rates, and schedule hire bookings.
            </p>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleOpenBook}
              className="flex items-center gap-1.5 py-2.5 px-3.5 bg-emerald-650 hover:bg-emerald-600 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md transition"
            >
              <Calendar size={14} />
              Book Service/Rental
            </button>
            <button
              onClick={handleOpenAddService}
              className="flex items-center gap-1.5 py-2.5 px-3.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold shadow-md transition"
            >
              <PlusCircle size={14} />
              Add Equipment Asset
            </button>
          </div>
        </div>

        {loading ? (
          <div className="min-h-[50vh] flex items-center justify-center">
            <Loader className="animate-spin text-emerald-600" size={28} />
          </div>
        ) : (
          <div className="space-y-8">
            
            {/* 1. FLEET DIRECTORY */}
            <div>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Machinery Fleet & Equipment Asset List ({services.length})</h3>
              {services.length === 0 ? (
                <div className="glass-panel p-8 text-center text-xs text-slate-400 rounded-2xl">No agricultural machinery assets configured. Add a tractor or harvester to begin.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {services.map((service) => (
                    <div key={service._id} className="glass-panel p-5 rounded-2xl shadow-sm space-y-4 hover:shadow-md transition">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[9px] font-bold text-emerald-600 uppercase bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-full">
                            {service.category}
                          </span>
                          <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm mt-1">{service.equipmentName}</h4>
                        </div>
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          service.status === 'available'
                            ? 'bg-emerald-100 text-emerald-700'
                            : service.status === 'in-use'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-red-150 text-red-700 bg-red-100'
                        }`}>
                          {service.status}
                        </span>
                      </div>

                      <div className="flex justify-between items-center text-xs border-t border-slate-50 dark:border-emerald-950/30 pt-3">
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase">Billing Type</span>
                          <span className="font-semibold">{service.billingType}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase">Default Rate</span>
                          <span className="font-bold text-emerald-650">₹{service.defaultRate}/{service.billingType === 'Per Hour' ? 'Hr' : service.billingType === 'Per Acre' ? 'Acre' : service.billingType === 'Per Trip' ? 'Trip' : 'Fixed'}</span>
                        </div>
                        {user && (user.role === 'admin' || user.role === 'MAIN_FARMER') && (
                          <button
                            onClick={() => handleDeleteService(service._id)}
                            className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-slate-50 dark:hover:bg-slate-900"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 2. BOOKINGS LOGS */}
            <div className="glass-panel rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Booked Services Ledger Schedule</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-emerald-950/20 border-b border-slate-100 dark:border-emerald-950/60 text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px]">
                      <th className="px-4 py-3">Equipment</th>
                      <th className="px-4 py-3">Customer (Farmer)</th>
                      <th className="px-4 py-3">Work Date</th>
                      <th className="px-4 py-3 text-center">Work Units</th>
                      <th className="px-4 py-3 text-right">Rate</th>
                      <th className="px-4 py-3 text-right">Total Charges</th>
                      <th className="px-4 py-3 text-center">Status</th>
                      <th className="px-4 py-3 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 dark:divide-emerald-950/30">
                    {bookings.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="text-center text-slate-400 py-8 italic">No bookings scheduled.</td>
                      </tr>
                    ) : (
                      bookings.map((booking) => {
                        const firstEq = booking.equipmentIds[0];
                        const billingType = firstEq?.billingType || 'Per Hour';
                        
                        let units = 0;
                        if (billingType === 'Per Hour') units = booking.hours;
                        else if (billingType === 'Per Acre') units = booking.acres;
                        else if (billingType === 'Per Trip') units = booking.trips;
                        else units = 1;

                        return (
                          <tr key={booking._id} className="hover:bg-slate-50/50 dark:hover:bg-emerald-950/10 transition">
                            <td className="px-4 py-3 font-medium">
                              {booking.equipmentIds.map(e => e.equipmentName).join(', ')}
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-semibold">{booking.customerId?.name}</div>
                              <div className="text-[10px] text-slate-400">{booking.customerId?.phone}</div>
                            </td>
                            <td className="px-4 py-3 text-[10px]">
                              {new Date(booking.workDate).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-3 text-center font-medium">
                              {units} {billingType === 'Per Hour' ? 'Hrs' : billingType === 'Per Acre' ? 'Acres' : billingType === 'Per Trip' ? 'Trips' : 'Fixed'}
                            </td>
                            <td className="px-4 py-3 text-right font-medium">₹{booking.rate}</td>
                            <td className="px-4 py-3 text-right font-bold text-slate-700 dark:text-slate-200">
                              ₹{booking.totalAmount.toLocaleString('en-IN')}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold capitalize ${
                                booking.status === 'Completed'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : booking.status === 'Cancelled'
                                  ? 'bg-red-100 text-red-700'
                                  : booking.status === 'Confirmed'
                                  ? 'bg-blue-100 text-blue-700'
                                  : 'bg-amber-100 text-amber-700'
                              }`}>
                                {booking.status}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-center gap-1.5">
                                {booking.status === 'Pending' && (
                                  <button
                                    onClick={() => handleUpdateBookingStatus(booking._id, 'Confirmed')}
                                    className="px-2 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded text-[10px] font-bold"
                                  >
                                    Confirm
                                  </button>
                                )}
                                {booking.status === 'Confirmed' && (
                                  <button
                                    onClick={() => handleUpdateBookingStatus(booking._id, 'Completed')}
                                    title="Marking Completed automatically generates ledger debit"
                                    className="px-2 py-1 bg-sky-500 hover:bg-sky-600 text-white rounded text-[10px] font-bold"
                                  >
                                    Complete
                                  </button>
                                )}
                                {(booking.status === 'Pending' || booking.status === 'Confirmed') && (
                                  <button
                                    onClick={() => handleUpdateBookingStatus(booking._id, 'Cancelled')}
                                    className="px-2 py-1 border border-red-200 text-red-500 rounded text-[10px] font-bold hover:bg-red-50"
                                  >
                                    Cancel
                                  </button>
                                )}
                                {booking.status === 'Completed' && (
                                  <span className="text-[10px] text-slate-400 italic">No Actions (Khata debited)</span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* ==========================================
            MODAL: ADD EQUIPMENT
           ========================================== */}
        {showAddService && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="w-full max-w-md bg-white dark:bg-[#0b1c15] border border-slate-200 dark:border-emerald-950 rounded-2xl overflow-hidden shadow-2xl">
              <div className="px-6 py-4 bg-slate-50 dark:bg-emerald-950/20 border-b border-slate-100 dark:border-emerald-950/40 flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Add Equipment Asset</span>
                <button onClick={() => setShowAddService(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
              </div>
              <form onSubmit={handleAddService} className="p-6 space-y-4">
                {formError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-xs font-medium">
                    {formError}
                  </div>
                )}
                
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Equipment Name / Plate No.</label>
                  <input
                    type="text"
                    placeholder="e.g. John Deere Tractor (AP39T12)"
                    value={serviceForm.equipmentName}
                    onChange={(e) => setServiceForm({ ...serviceForm, equipmentName: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Category</label>
                    <select
                      value={serviceForm.category}
                      onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    >
                      <option value="Tractor">Tractor</option>
                      <option value="Rotavator">Rotavator</option>
                      <option value="Truck">Truck</option>
                      <option value="Seed Transmitter">Seed Transmitter</option>
                      <option value="Blade">Blade</option>
                      <option value="Nagallu">Nagallu</option>
                      <option value="Other">Other Equipment</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Billing Type</label>
                    <select
                      value={serviceForm.billingType}
                      onChange={(e) => setServiceForm({ ...serviceForm, billingType: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    >
                      <option value="Per Hour">Per Hour</option>
                      <option value="Per Acre">Per Acre</option>
                      <option value="Per Trip">Per Trip</option>
                      <option value="Fixed">Fixed Rate</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Default Rate (₹)</label>
                    <input
                      type="number"
                      placeholder="e.g. 800"
                      value={serviceForm.defaultRate}
                      onChange={(e) => setServiceForm({ ...serviceForm, defaultRate: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Availability Status</label>
                    <select
                      value={serviceForm.status}
                      onChange={(e) => setServiceForm({ ...serviceForm, status: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    >
                      <option value="available">Available</option>
                      <option value="in-use">In Use</option>
                      <option value="maintenance">Maintenance</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full py-3 bg-emerald-650 hover:bg-emerald-600 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md transition"
                >
                  Save Equipment Asset
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ==========================================
            MODAL: RENT / BOOK SERVICE
           ========================================== */}
        {showBookService && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="w-full max-w-lg bg-white dark:bg-[#0b1c15] border border-slate-200 dark:border-emerald-950 rounded-2xl overflow-hidden shadow-2xl">
              <div className="px-6 py-4 bg-slate-50 dark:bg-emerald-950/20 border-b border-slate-100 dark:border-emerald-950/40 flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Book Agricultural Service</span>
                <button onClick={() => setShowBookService(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
              </div>
              <form onSubmit={handleBookService} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                {formError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-xs font-medium">
                    {formError}
                  </div>
                )}
                
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Select Machinery / Equipment *</label>
                  <select
                    value={bookingForm.equipmentIds[0] || ''}
                    onChange={handleEquipmentChange}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    required
                  >
                    <option value="">-- Choose Equipment --</option>
                    {services.filter(s => s.status === 'available').map((srv) => (
                      <option key={srv._id} value={srv._id}>
                        {srv.equipmentName} ({srv.category} - ₹{srv.defaultRate}/{srv.billingType})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Customer selection toggle */}
                <div className="p-3 bg-slate-50 dark:bg-[#0e271d]/20 border border-slate-100 dark:border-emerald-950/20 rounded-xl space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-450 uppercase">Customer Information</span>
                    <button
                      type="button"
                      onClick={() => setUseInlineCustomer(!useInlineCustomer)}
                      className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 hover:underline"
                    >
                      <UserPlus size={12} />
                      {useInlineCustomer ? 'Select Existing Customer' : 'Create New Customer Inline'}
                    </button>
                  </div>

                  {!useInlineCustomer ? (
                    <div className="space-y-1">
                      <select
                        value={bookingForm.customerId}
                        onChange={(e) => setBookingForm({ ...bookingForm, customerId: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-white dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      >
                        <option value="">-- Choose Customer --</option>
                        {customers.map((c) => (
                          <option key={c._id} value={c._id}>
                            {c.name} ({c.phone} - {c.village || 'No Village'})
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase">Customer Name *</label>
                          <input
                            type="text"
                            value={bookingForm.inlineCustomer.name}
                            onChange={(e) => setBookingForm({
                              ...bookingForm,
                              inlineCustomer: { ...bookingForm.inlineCustomer, name: e.target.value }
                            })}
                            className="w-full p-2 rounded-lg border border-slate-200 dark:border-emerald-950 bg-white dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                            placeholder="Name"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase">Phone Number *</label>
                          <input
                            type="text"
                            value={bookingForm.inlineCustomer.phone}
                            onChange={(e) => setBookingForm({
                              ...bookingForm,
                              inlineCustomer: { ...bookingForm.inlineCustomer, phone: e.target.value }
                            })}
                            className="w-full p-2 rounded-lg border border-slate-200 dark:border-emerald-950 bg-white dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                            placeholder="Phone"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase">Village</label>
                          <input
                            type="text"
                            value={bookingForm.inlineCustomer.village}
                            onChange={(e) => setBookingForm({
                              ...bookingForm,
                              inlineCustomer: { ...bookingForm.inlineCustomer, village: e.target.value }
                            })}
                            className="w-full p-2 rounded-lg border border-slate-200 dark:border-emerald-950 bg-white dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                            placeholder="Village"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase">Address</label>
                          <input
                            type="text"
                            value={bookingForm.inlineCustomer.address}
                            onChange={(e) => setBookingForm({
                              ...bookingForm,
                              inlineCustomer: { ...bookingForm.inlineCustomer, address: e.target.value }
                            })}
                            className="w-full p-2 rounded-lg border border-slate-200 dark:border-emerald-950 bg-white dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                            placeholder="Address"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Work Date</label>
                    <input
                      type="date"
                      value={bookingForm.workDate}
                      onChange={(e) => setBookingForm({ ...bookingForm, workDate: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Work Rate (₹ Override)</label>
                    <input
                      type="number"
                      value={bookingForm.rate}
                      onChange={(e) => setBookingForm({ ...bookingForm, rate: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                      placeholder="Rate per unit"
                      required
                    />
                  </div>
                </div>

                {/* Quantity input fields depending on Billing Type */}
                {bookingForm.equipmentIds.length > 0 && (() => {
                  const srv = services.find(s => s._id === bookingForm.equipmentIds[0]);
                  if (!srv) return null;

                  if (srv.billingType === 'Per Hour') {
                    return (
                      <div className="space-y-1 animate-in slide-in-from-top-1 duration-150">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Total Hours Worked *</label>
                        <input
                          type="number"
                          step="any"
                          value={bookingForm.hours}
                          onChange={(e) => setBookingForm({ ...bookingForm, hours: e.target.value })}
                          className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                          required
                        />
                      </div>
                    );
                  } else if (srv.billingType === 'Per Acre') {
                    return (
                      <div className="space-y-1 animate-in slide-in-from-top-1 duration-150">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Total Acres Tilled *</label>
                        <input
                          type="number"
                          step="any"
                          value={bookingForm.acres}
                          onChange={(e) => setBookingForm({ ...bookingForm, acres: e.target.value })}
                          className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                          required
                        />
                      </div>
                    );
                  } else if (srv.billingType === 'Per Trip') {
                    return (
                      <div className="space-y-1 animate-in slide-in-from-top-1 duration-150">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Total Trips *</label>
                        <input
                          type="number"
                          value={bookingForm.trips}
                          onChange={(e) => setBookingForm({ ...bookingForm, trips: e.target.value })}
                          className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                          required
                        />
                      </div>
                    );
                  }
                  return null;
                })()}

                {bookingForm.totalAmount && (
                  <div className="p-3 bg-emerald-500/5 rounded-lg border border-emerald-500/25 flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-400">Total Booking Estimate:</span>
                    <span className="font-extrabold text-emerald-650 text-sm">₹{Number(bookingForm.totalAmount).toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Notes / Work Location Description</label>
                  <input
                    type="text"
                    value={bookingForm.notes}
                    onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-emerald-950 bg-slate-50 dark:bg-black/20 text-xs text-slate-800 dark:text-white"
                    placeholder="e.g. Ramu's Kovvur field"
                  />
                </div>

                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full py-3 bg-emerald-650 hover:bg-emerald-600 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md transition"
                >
                  Save Booking Schedule
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default FarmServices;
