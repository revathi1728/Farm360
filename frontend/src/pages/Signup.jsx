import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import AuthLayout from '../layouts/AuthLayout';
import { Mail, Lock, Eye, EyeOff, AlertCircle, Building, User, Phone, MapPin, Milestone } from 'lucide-react';

const Signup = () => {
  const { register, user } = useContext(AuthContext);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    farmName: '',
    ownerName: '',
    phone: '',
    village: '',
    district: '',
    state: '',
    acresOwned: ''
  });

  // Redirect if already authenticated
  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (
      !formData.name ||
      !formData.email ||
      !formData.password ||
      !formData.farmName ||
      !formData.ownerName ||
      !formData.phone
    ) {
      setError('Please fill out all required fields.');
      return;
    }

    setSubmitting(true);
    const result = await register({
      ...formData,
      acresOwned: formData.acresOwned ? Number(formData.acresOwned) : 0
    });
    setSubmitting(false);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.error);
    }
  };

  return (
    <AuthLayout>
      <div className="max-h-[80vh] overflow-y-auto pr-2">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="text-center mb-1">
            <h2 className="text-md font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wide">
              Create Farm Workspace
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Launch your multi-tenant farming ledgers & fleet dashboard.
            </p>
          </div>

          {/* Error Alert Box */}
          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-[11px] flex items-start gap-2.5">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <p className="leading-relaxed font-medium">{error}</p>
            </div>
          )}

          {/* SECTION: Farm Workspace Details */}
          <div className="border-t border-slate-100 dark:border-emerald-950/40 pt-3 space-y-3">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">
              Farm Profile Details
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-500 block pl-1">Farm Name *</label>
                <div className="relative">
                  <Building size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={formData.farmName}
                    onChange={(e) => setFormData({ ...formData, farmName: e.target.value })}
                    placeholder="e.g. Lotus Farms"
                    className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 dark:border-emerald-950/60 bg-white/50 dark:bg-black/20 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
                    required
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-500 block pl-1">Owner Name *</label>
                <div className="relative">
                  <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={formData.ownerName}
                    onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                    placeholder="e.g. Ramu Reddy"
                    className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 dark:border-emerald-950/60 bg-white/50 dark:bg-black/20 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-500 block pl-1">Farm Contact Phone *</label>
                <div className="relative">
                  <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="e.g. 9876543210"
                    className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 dark:border-emerald-950/60 bg-white/50 dark:bg-black/20 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
                    required
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-500 block pl-1">Acres Owned</label>
                <div className="relative">
                  <Milestone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="number"
                    value={formData.acresOwned}
                    onChange={(e) => setFormData({ ...formData, acresOwned: e.target.value })}
                    placeholder="e.g. 15"
                    className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 dark:border-emerald-950/60 bg-white/50 dark:bg-black/20 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-500 block pl-1">Village</label>
                <input
                  type="text"
                  value={formData.village}
                  onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                  placeholder="Village"
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-emerald-950/60 bg-white/50 dark:bg-black/20 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-500 block pl-1">District</label>
                <input
                  type="text"
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  placeholder="District"
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-emerald-950/60 bg-white/50 dark:bg-black/20 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-500 block pl-1">State</label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  placeholder="State"
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-emerald-950/60 bg-white/50 dark:bg-black/20 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
                />
              </div>
            </div>
          </div>

          {/* SECTION: Owner Admin Credentials */}
          <div className="border-t border-slate-100 dark:border-emerald-950/40 pt-3 space-y-3">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">
              Owner Credentials
            </h3>

            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-slate-500 block pl-1">Account User Name *</label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Ramu Reddy (Admin)"
                  className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 dark:border-emerald-950/60 bg-white/50 dark:bg-black/20 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-slate-500 block pl-1">Login Email Address *</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. owner@lotusfarms.com"
                  className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 dark:border-emerald-950/60 bg-white/50 dark:bg-black/20 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-slate-500 block pl-1">Password *</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full pl-8 pr-10 py-2 rounded-lg border border-slate-200 dark:border-emerald-950/60 bg-white/50 dark:bg-black/20 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition disabled:opacity-50 flex items-center justify-center gap-2 mt-4"
          >
            {submitting ? (
              <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
            ) : (
              'Create Farm Workspace'
            )}
          </button>

          <div className="text-center text-xs text-slate-500 dark:text-slate-400 mt-2">
            Already have a workspace?{' '}
            <Link to="/login" className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline">
              Sign In
            </Link>
          </div>
        </form>
      </div>
    </AuthLayout>
  );
};

export default Signup;
