import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowRight, UserCheck, ShieldAlert, Sparkles, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }

    setIsLoading(true);
    try {
      const data = await login(email, password);
      toast.success(`Welcome back, ${data.user.name}!`);
      if (data.user.role === 'reviewer' || data.user.role === 'admin') {
        navigate('/reviewer/dashboard');
      } else {
        navigate('/customer/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Please check credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = async (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setIsLoading(true);
    try {
      const data = await login(demoEmail, demoPass);
      toast.success(`Signed in as ${data.user.name}`);
      if (data.user.role === 'reviewer' || data.user.role === 'admin') {
        navigate('/reviewer/dashboard');
      } else {
        navigate('/customer/dashboard');
      }
    } catch (err) {
      toast.error('Demo login failed: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex flex-col justify-center py-12 px-6 sm:px-12">
      <div className="max-w-md w-full mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-[#142B4A] items-center justify-center text-white mb-4 shadow-sm">
            <ShieldCheck className="w-7 h-7 text-[#38BDF8]" />
          </div>
          <h2 className="text-2xl font-extrabold text-[#142B4A] tracking-tight">
            Sign in to KYC SmartCheck
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Access your onboarding applications or compliance review queue.
          </p>
        </div>

        {/* Quick Demo Personas Selection */}
        <div className="bg-white p-4 rounded-xl border border-blue-200/80 shadow-sm space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#142B4A]">
            <Sparkles className="w-4 h-4 text-[#356AE6]" />
            <span>Instant Demo Access</span>
          </div>
          <p className="text-[11px] text-slate-500">
            Click to sign in immediately without typing passwords:
          </p>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleQuickLogin('reviewer@kycsmartcheck.com', 'ReviewerPass123!')}
              className="p-2.5 text-left rounded-lg border border-blue-200 bg-blue-50/50 hover:bg-blue-100/60 transition-colors"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#356AE6]">
                <UserCheck className="w-3.5 h-3.5" />
                <span>Reviewer Mode</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5">Eleanor Vance (Admin)</p>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('john.doe@example.com', 'CustomerPass123!')}
              className="p-2.5 text-left rounded-lg border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-100/60 transition-colors"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <KeyRound className="w-3.5 h-3.5" />
                <span>Customer Mode</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5">Johnathan Doe</p>
            </button>
          </div>
        </div>

        {/* Standard Form */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#356AE6] focus:ring-2 focus:ring-blue-100 transition-all text-slate-800"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Password
                </label>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#356AE6] focus:ring-2 focus:ring-blue-100 transition-all text-slate-800"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-[#356AE6] hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-[#356AE6] hover:underline">
              Register here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
