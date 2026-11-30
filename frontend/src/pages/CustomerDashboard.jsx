import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText, PlusCircle, CheckCircle2, AlertCircle, Clock,
  ArrowRight, ShieldCheck, ChevronRight, RefreshCw, Sparkles
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import Timeline from '../components/Timeline';
import toast from 'react-hot-toast';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const fetchApplications = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/applications');
      setApplications(res.data.applications || []);
    } catch (err) {
      toast.error('Failed to load applications: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const latestApp = applications[0];

  const total = applications.length;
  const approved = applications.filter(a => a.status === 'approved').length;
  const needsAction = applications.filter(a => a.status === 'needs_action').length;
  const ready = applications.filter(a => a.status === 'ready_for_review').length;

  return (
    <div className="space-y-8">
      {/* Top Welcome & Action Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-card">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#356AE6] text-[11px] font-bold mb-2">
            <Sparkles className="w-3 h-3" />
            <span>AI Smart Verification Active</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#142B4A] tracking-tight">
            Welcome, {user?.name || 'Customer'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Track your identity verification status or submit documents with instant AI validation.
          </p>
        </div>

        <Link
          to="/customer/applications/new"
          className="px-5 py-2.5 bg-[#356AE6] hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2 shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Start New KYC</span>
        </Link>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-card">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Total Applications</span>
            <FileText className="w-4 h-4 text-slate-500" />
          </div>
          <p className="text-2xl font-black text-slate-850 mt-2">{total}</p>
          <p className="text-[11px] text-slate-400 mt-1">All onboarding records</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-card">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Ready for Review</span>
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-2xl font-black text-[#356AE6] mt-2">{ready}</p>
          <p className="text-[11px] text-slate-400 mt-1">Queued for compliance officer</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-card">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Needs Your Action</span>
            <AlertCircle className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-amber-600 mt-2">{needsAction}</p>
          <p className="text-[11px] text-slate-400 mt-1">Document re-upload required</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-card">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Approved</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-emerald-600 mt-2">{approved}</p>
          <p className="text-[11px] text-slate-400 mt-1">Fully verified KYC accounts</p>
        </div>
      </div>

      {/* Prominent Latest Application Hero Card */}
      {latestApp ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Active Application
                </span>
                <span className="text-xs font-mono font-medium text-slate-500">
                  #{String(latestApp._id).slice(-8)}
                </span>
                <StatusBadge status={latestApp.status} />
              </div>
              <h2 className="text-lg font-bold text-slate-850 mt-1">
                {latestApp.formData?.full_name || user?.name}
              </h2>
              <p className="text-xs text-slate-500">
                Created on {new Date(latestApp.createdAt).toLocaleDateString()} &bull; ID: {latestApp.formData?.id_number || 'N/A'}
              </p>
            </div>

            <Link
              to={`/customer/applications/${latestApp._id}`}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5"
            >
              <span>View Full Details & Status</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-6 bg-slate-50/50">
            <p className="text-xs font-bold text-slate-600 mb-2 uppercase tracking-wider">
              Verification Pipeline Progress
            </p>
            <Timeline currentStatus={latestApp.status} />

            {latestApp.status === 'needs_action' && (
              <div className="mt-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-amber-900">Action Required on Uploaded Documents</h4>
                    <p className="text-xs text-amber-800 mt-0.5">
                      {latestApp.actionRequestedNote || 'One or more documents require correction (blurry image, expired proof, or name mismatch).'}
                    </p>
                  </div>
                </div>
                <Link
                  to={`/customer/applications/${latestApp._id}`}
                  className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold shrink-0"
                >
                  Fix Documents
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#356AE6] mx-auto flex items-center justify-center mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-850">No KYC Applications Yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-6">
            Get started by creating your first KYC application. Our instant AI validation pipeline will check your documents in real time.
          </p>
          <Link
            to="/customer/applications/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#356AE6] hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Start Your KYC Now</span>
          </Link>
        </div>
      )}

      {/* Previous Submissions List */}
      {applications.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-850 text-sm">Application History</h3>
            <button
              onClick={fetchApplications}
              className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {applications.map((app) => (
              <div
                key={app._id}
                onClick={() => navigate(`/customer/applications/${app._id}`)}
                className="p-4 sm:p-5 hover:bg-slate-50/70 transition-colors flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500">
                    <FileText className="w-5 h-5 text-slate-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold text-slate-850">
                        {app.formData?.full_name || 'Application'}
                      </p>
                      <StatusBadge status={app.status} size="sm" />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Submitted on {new Date(app.createdAt).toLocaleDateString()} &bull; {app.documentsCount || 0} Documents uploaded
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-slate-400">
                  <span className="text-xs font-semibold text-[#356AE6] hidden sm:block">View Status</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;
