import React, { useState, useEffect } from 'react';
import {
  BarChart3, TrendingUp, Clock, CheckCircle2, ShieldCheck,
  AlertTriangle, ArrowUpRight, Zap
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import api from '../services/api';
import toast from 'react-hot-toast';

const AnalyticsPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/reviewer/analytics');
        setAnalytics(res.data);
      } catch (err) {
        toast.error('Failed to load compliance analytics: ' + err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (isLoading || !analytics) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-200 border-t-[#356AE6] rounded-full animate-spin mb-4" />
        <p className="text-xs text-slate-500 font-medium">Computing business intelligence metrics...</p>
      </div>
    );
  }

  const { metrics, statusDistribution, issueDistribution, benchmarkData } = analytics;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-card">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#356AE6] text-[11px] font-bold mb-2">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Operational Efficiency & Performance</span>
        </div>
        <h1 className="text-2xl font-black text-[#142B4A] tracking-tight">
          KYC Compliance Analytics & Turnaround Benchmark
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Demonstrating how instant AI document validation reduces customer rework, rejection loops, and manual reviewer overhead.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-card">
          <span className="text-xs font-semibold text-slate-400">First-Time Pass Rate</span>
          <p className="text-3xl font-black text-emerald-600 mt-2">{metrics.firstTimePassRate}%</p>
          <p className="text-[11px] text-slate-400 mt-1">Clean first submissions</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-card">
          <span className="text-xs font-semibold text-slate-400">Docs Validated by AI</span>
          <p className="text-3xl font-black text-[#356AE6] mt-2">{metrics.totalDocumentsValidated}</p>
          <p className="text-[11px] text-slate-400 mt-1">Zero-delay instant evaluations</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-card">
          <span className="text-xs font-semibold text-slate-400">Avg Time to Validation</span>
          <p className="text-3xl font-black text-slate-850 mt-2">2.4s</p>
          <p className="text-[11px] text-slate-400 mt-1">Instant feedback to applicant</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-card">
          <span className="text-xs font-semibold text-slate-400">Compliance Efficiency</span>
          <p className="text-3xl font-black text-blue-600 mt-2">+86%</p>
          <p className="text-[11px] text-slate-400 mt-1">Reviewer time saved per file</p>
        </div>
      </div>

      {/* Benchmark Table: Manual vs AI-Assisted */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-850 uppercase tracking-wider">
              Workflow Benchmark: Traditional Manual vs KYC SmartCheck
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Simulated comparative study based on banking compliance operational research.
            </p>
          </div>
          <span className="px-2.5 py-1 text-[11px] font-bold text-[#356AE6] bg-blue-50 rounded-lg">
            Impact Analysis
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-5">Operational Metric</th>
                <th className="py-3 px-5">Traditional Manual Workflow</th>
                <th className="py-3 px-5">KYC SmartCheck (AI-Assisted)</th>
                <th className="py-3 px-5 text-right">Efficiency Gain</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {benchmarkData.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70">
                  <td className="py-4 px-5 font-bold text-slate-850">{item.metric}</td>
                  <td className="py-4 px-5 text-slate-500 font-mono">{item.manual}</td>
                  <td className="py-4 px-5 text-[#356AE6] font-bold font-mono">{item.aiAssisted}</td>
                  <td className="py-4 px-5 text-right font-black text-emerald-600">
                    {item.improvement}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-card">
          <h3 className="text-xs font-bold text-slate-850 uppercase tracking-wider mb-2">
            Application Pipeline Distribution
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-card">
          <h3 className="text-xs font-bold text-slate-850 uppercase tracking-wider mb-2">
            Top Detected Rejection Root Causes
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={issueDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <XAxis dataKey="name" angle={-15} textAnchor="end" interval={0} tick={{ fontSize: 9 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#356AE6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
