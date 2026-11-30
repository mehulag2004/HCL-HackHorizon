import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, FileText, PlusCircle, BarChart3,
  CheckSquare, ShieldAlert, User, LogOut, ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { isReviewer, logout } = useAuth();

  const customerNav = [
    { label: 'Overview', to: '/customer/dashboard', icon: LayoutDashboard },
    { label: 'My Applications', to: '/customer/applications', icon: FileText },
    { label: 'New Application', to: '/customer/applications/new', icon: PlusCircle },
  ];

  const reviewerNav = [
    { label: 'Dashboard', to: '/reviewer/dashboard', icon: LayoutDashboard },
    { label: 'Application Queue', to: '/reviewer/applications', icon: CheckSquare },
    { label: 'Analytics & Insights', to: '/reviewer/analytics', icon: BarChart3 },
  ];

  const navItems = isReviewer ? reviewerNav : customerNav;

  return (
    <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col justify-between shrink-0 min-h-[calc(100vh-4rem)]">
      <div className="p-4 space-y-6">
        <div>
          <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            {isReviewer ? 'Compliance Portal' : 'Onboarding Portal'}
          </p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/customer/dashboard' || item.to === '/reviewer/dashboard'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-blue-50/80 text-[#356AE6]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Advisory Disclaimer Notice Box */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-500 space-y-1.5">
          <div className="flex items-center gap-1.5 font-bold text-slate-700">
            <span className="w-1.5 h-1.5 rounded-full bg-[#356AE6]" />
            Advisory AI Notice
          </div>
          <p className="leading-relaxed">
            AI validation is advisory assistance. Final approval or rejection decisions rest strictly with human compliance officers.
          </p>
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-200 text-xs text-slate-400 text-center">
        <p className="font-medium text-slate-500">KYC SmartCheck v1.0</p>
        <p className="text-[10px] mt-0.5">Enterprise Document Verification</p>
      </div>
    </aside>
  );
};

export default Sidebar;
