import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import AuthLayout from '../layouts/AuthLayout';
import { Mail, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResetToken('');

    if (!email) {
      setError('Please specify your email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await API.post('/auth/forgotpassword', { email });
      if (res.data.success) {
        setSubmitted(true);
        // Expose token for local developer convenience
        setResetToken(res.data.token);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'No account associated with this email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      {!submitted ? (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="text-center mb-2">
            <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-300">
              Recover Password
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Enter your email and we'll dispatch a secure reset token.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-xs flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block pl-1">
              Email Address
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-emerald-600" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. admin@farm360.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-emerald-950/60 bg-white/50 dark:bg-black/20 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-600 transition"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-600/10 hover:shadow-emerald-600/20 transition disabled:opacity-50 flex items-center justify-center"
          >
            {loading ? (
              <span className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
            ) : (
              'Send Reset Link'
            )}
          </button>

          <Link
            to="/login"
            className="flex items-center justify-center gap-2 text-xs font-bold text-slate-500 hover:text-emerald-600 transition"
          >
            <ArrowLeft size={14} />
            Back to Login
          </Link>
        </form>
      ) : (
        <div className="space-y-5 text-center">
          <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mx-auto">
            <CheckCircle size={24} />
          </div>
          
          <div>
            <h3 className="text-sm font-semibold">Reset Link Generated</h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              We have generated your password recovery code. Since this is in development, click below to set a new password:
            </p>
          </div>

          {resetToken && (
            <div className="p-3.5 rounded-xl bg-emerald-500/5 dark:bg-emerald-500/5 border border-emerald-500/10 text-xs">
              <span className="text-slate-400 block mb-1">Development Reset Token:</span>
              <code className="font-mono text-emerald-600 dark:text-emerald-400 font-bold break-all bg-emerald-500/5 px-2 py-1 rounded">
                {resetToken}
              </code>
            </div>
          )}

          <Link
            to={`/reset-password/${resetToken}`}
            className="w-full block py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-bold shadow-md transition"
          >
            Proceed to Reset Password
          </Link>

          <Link
            to="/login"
            className="flex items-center justify-center gap-2 text-xs font-bold text-slate-500 hover:text-emerald-600 transition"
          >
            <ArrowLeft size={14} />
            Back to Login
          </Link>
        </div>
      )}
    </AuthLayout>
  );
};

export default ForgotPassword;
