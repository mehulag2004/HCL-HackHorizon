import React from 'react';
import { ShieldCheck, Bell, LogOut, User, ArrowRightLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { user, logout, isReviewer, login } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  const handleQuickSwitch = async () => {
    try {
      if (isReviewer) {
        // Switch to Customer Demo
        await login('john.doe@example.com', 'CustomerPass123!');
        navigate('/customer/dashboard');
        toast.success('Switched to Customer persona (John Doe)');
      } else {
        // Switch to Reviewer Demo
        await login('reviewer@kycsmartcheck.com', 'ReviewerPass123!');
        navigate('/reviewer/dashboard');
        toast.success('Switched to Reviewer persona (Eleanor Vance)');
      }
    } catch (err) {
      toast.error('Switch failed: ' + err.message);
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-40 px-4 sm:px-6 flex items-center justify-between">
      {/* Brand */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-[#142B4A] flex items-center justify-center text-white shadow-sm">
          <ShieldCheck className="w-5 h-5 text-[#38BDF8]" />
        </div>
        <div>
          <span className="font-bold text-[#142B4A] text-lg tracking-tight">KYC SmartCheck</span>
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#356AE6] bg-blue-50 px-1.5 py-0.5 rounded ml-2">
            AI Engine
          </span>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        {/* Quick Demo Switcher Button */}
        <button
          type="button"
          onClick={handleQuickSwitch}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors border border-slate-200"
          title="Instantly switch between Reviewer and Customer accounts for demonstration"
        >
          <ArrowRightLeft className="w-3.5 h-3.5 text-[#356AE6]" />
          <span>Switch to {isReviewer ? 'Customer View' : 'Reviewer View'}</span>
        </button>

        {/* Persona Indicator Badge */}
        <div className="hidden md:flex items-center gap-2 pl-2 pr-3 py-1 bg-slate-50 border border-slate-200 rounded-full text-xs">
          <span className={`w-2 h-2 rounded-full ${isReviewer ? 'bg-[#356AE6]' : 'bg-emerald-500'}`} />
          <span className="font-semibold text-slate-700">
            {isReviewer ? 'Reviewer' : 'Customer'}
          </span>
        </div>

        {/* Notifications mock */}
        <button
          type="button"
          className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg relative"
          onClick={() => toast('No unread system alerts')}
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#356AE6] rounded-full" />
        </button>

        {/* User Profile */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-[#142B4A] text-white flex items-center justify-center text-xs font-bold uppercase">
            {user?.name ? user.name.slice(0, 2) : 'US'}
          </div>
          <div className="hidden lg:block text-left">
            <p className="text-xs font-semibold text-slate-850 line-clamp-1">{user?.name || 'User'}</p>
            <p className="text-[10px] text-slate-400 capitalize">{user?.role || 'Guest'}</p>
          </div>
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors ml-1"
          title="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
