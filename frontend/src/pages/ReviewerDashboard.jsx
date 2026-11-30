import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText, CheckSquare, Clock, AlertTriangle, CheckCircle2,
  XCircle, Search, Filter, RefreshCw, ArrowUpRight, ShieldCheck, Sparkles
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';

const ReviewerDashboard = () => {
  const [data, setData] = useState({ applications: [], summary: {} });
  const [analytics, setAnalytics] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const [appRes, analyticsRes] = await Promise.all([
        api.get('/reviewer/applications', {
          params: { status: statusFilter, search: searchQuery }
        }),
        api.get('/reviewer/analytics')
      ]);
      setData(appRes.data);
      setAnalytics(analyticsRes.data);
    } catch (err) {
      toast.error('Failed to load compliance queue: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDashboardData();
  };

  const summary = data.summary || {};
  const applications = data.applications || [];
//   console.table(
//   applications.map((app) => ({
//     id: app._id,
//     idType: typeof app._id,
//     customerName: app.customerName,
//     allKeys: Object.keys(app)
//   }))
// );

// console.log("First application object:", applications[0]);

// console.log(
//   "Available fields:",
//   Object.keys(applications[0] || {})
// );
  return (
    <div className="space-y-8">
      {/* Top Title & Refresh */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-card">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#356AE6] text-[11px] font-bold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Compliance Reviewer Workspace</span>
          </div>
          <h1 className="text-2xl font-black text-[#142B4A] tracking-tight">
            KYC Application Queue & Intelligence
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review automated validation signals, inspect extracted document fields, and record compliance decisions.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors flex items-center gap-2"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Top 5 Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 sm:gap-4">
        <div
          onClick={() => setStatusFilter('all')}
          className={`p-4 rounded-xl border cursor-pointer transition-all ${
            statusFilter === 'all'
              ? 'bg-blue-50/70 border-[#356AE6] ring-2 ring-blue-100'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total</span>
            <FileText className="w-4 h-4 text-slate-500" />
          </div>
          <p className="text-2xl font-black text-slate-850 mt-1">{summary.total || 0}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">All applications</p>
        </div>

        <div
          onClick={() => setStatusFilter('ready_for_review')}
          className={`p-4 rounded-xl border cursor-pointer transition-all ${
            statusFilter === 'ready_for_review'
              ? 'bg-blue-50/70 border-[#356AE6] ring-2 ring-blue-100'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Ready</span>
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-2xl font-black text-[#356AE6] mt-1">{summary.ready_for_review || 0}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Awaiting officer review</p>
        </div>

        <div
          onClick={() => setStatusFilter('flagged')}
          className={`p-4 rounded-xl border cursor-pointer transition-all ${
            statusFilter === 'flagged'
              ? 'bg-amber-50/70 border-amber-400 ring-2 ring-amber-100'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Flagged</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-amber-600 mt-1">{summary.flagged || 0}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">AI warnings / errors</p>
        </div>

        <div
          onClick={() => setStatusFilter('approved')}
          className={`p-4 rounded-xl border cursor-pointer transition-all ${
            statusFilter === 'approved'
              ? 'bg-emerald-50/70 border-emerald-400 ring-2 ring-emerald-100'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Approved</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-emerald-600 mt-1">{summary.approved || 0}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Officer verified</p>
        </div>

        <div
          onClick={() => setStatusFilter('rejected')}
          className={`p-4 rounded-xl border cursor-pointer transition-all ${
            statusFilter === 'rejected'
              ? 'bg-rose-50/70 border-rose-400 ring-2 ring-rose-100'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Rejected</span>
            <XCircle className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-black text-rose-600 mt-1">{summary.rejected || 0}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Failed compliance</p>
        </div>
      </div>

      {/* Analytics Charts Section */}
      {analytics && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Status Breakdown */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-card">
            <h3 className="text-xs font-bold text-slate-850 uppercase tracking-wider mb-2">
              Applications by Status
            </h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.statusDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                  >
                    {analytics.statusDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Common Document Issues Bar Chart */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-card">
            <h3 className="text-xs font-bold text-slate-850 uppercase tracking-wider mb-2">
              Common Document Issues Detected by AI
            </h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.issueDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <XAxis dataKey="name" angle={-15} textAnchor="end" interval={0} tick={{ fontSize: 9 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#356AE6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Application Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
        {/* Table Controls */}
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            {[
              { id: 'all', label: 'All Applications' },
              { id: 'ready_for_review', label: 'Ready for Review' },
              { id: 'flagged', label: 'Flagged with Issues' },
              { id: 'approved', label: 'Approved' },
              { id: 'rejected', label: 'Rejected' }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-[#142B4A] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSearchSubmit} className="relative sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search applicant name, email..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#356AE6]"
            />
          </form>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Application ID</th>
                <th className="py-3 px-4">Customer Name</th>
                <th className="py-3 px-4">Submitted Date</th>
                <th className="py-3 px-4">Documents</th>
                <th className="py-3 px-4">AI Flags</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.length > 0 ? (
                applications.map((app) => (
                  
                  <tr
                    key={app._id}
                    onClick={() => navigate(`/reviewer/applications/${app._id}`)}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-4 font-mono font-medium text-slate-600">
                      #{String(app._id).slice(-8)}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-850">{app.customerName}</p>
                      <p className="text-[11px] text-slate-400">{app.customerEmail}</p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {new Date(app.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      <span className="font-semibold text-slate-800">{app.documentsPassed || 0}</span>
                      <span className="text-slate-400">/{app.documentsCount || 0} passed</span>
                    </td>
                    <td className="py-3.5 px-4">
                      {app.hasFlags ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                          <AlertTriangle className="w-3 h-3" />
                          Issues Found
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          Clean Checks
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={app.status} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/reviewer/applications/${app._id}`);
                        }}
                        className="px-3 py-1 bg-slate-100 hover:bg-[#356AE6] hover:text-white text-slate-700 font-bold rounded-lg transition-colors text-[11px]"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400 text-xs">
                    No applications match the current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReviewerDashboard;
