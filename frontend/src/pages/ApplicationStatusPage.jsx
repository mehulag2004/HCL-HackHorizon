import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FileText, ArrowLeft, RefreshCw, CheckCircle2, AlertCircle,
  XCircle, Clock, ShieldCheck, UserCheck, Sparkles, ChevronDown, ChevronUp
} from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Timeline from '../components/Timeline';
import DocumentUploadCard from '../components/DocumentUploadCard';
import toast from 'react-hot-toast';

const ApplicationStatusPage = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchApplicationDetails = async () => {
    setIsLoading(true);
    try {
      const res = await api.get(`/applications/${id}`);
      setData(res.data);
    } catch (err) {
      toast.error('Failed to load application status: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicationDetails();
  }, [id]);

  const handleDocumentReupload = async (file, type) => {
    const payload = new FormData();
    payload.append('file', file);
    payload.append('type', type);

    const res = await api.post(`/applications/${id}/documents`, payload, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    toast.success('Document updated and re-verified!');
    await fetchApplicationDetails();
    return res.data;
  };

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-200 border-t-[#356AE6] rounded-full animate-spin mb-4" />
        <p className="text-xs text-slate-500 font-medium">Fetching application verification details...</p>
      </div>
    );
  }

  if (!data?.application) {
    return (
      <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center">
        <p className="text-sm text-slate-700">Application not found.</p>
        <Link to="/customer/dashboard" className="text-xs font-bold text-[#356AE6] mt-2 inline-block">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const { application, documents = [], auditLogs = [] } = data;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex items-center justify-between">
        <Link
          to="/customer/dashboard"
          className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Applications</span>
        </Link>

        <button
          onClick={fetchApplicationDetails}
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Status</span>
        </button>
      </div>

      {/* Main Status Hero Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-card space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Application Status</span>
              <span className="font-mono text-xs text-slate-500">#{String(application._id).slice(-8)}</span>
              <StatusBadge status={application.status} />
            </div>
            <h1 className="text-2xl font-black text-[#142B4A]">
              {application.formData?.full_name || 'Application Overview'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Submitted on {new Date(application.createdAt).toLocaleString()} &bull; Last updated {new Date(application.updatedAt).toLocaleTimeString()}
            </p>
          </div>
        </div>

        {/* Visual Progress Timeline */}
        <div className="bg-slate-50/70 p-5 rounded-xl border border-slate-200/70">
          <Timeline currentStatus={application.status} auditLogs={auditLogs} />
        </div>

        {/* Decision Banner Alerts */}
        {application.status === 'approved' && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold text-emerald-900">Application Approved</h3>
              <p className="text-xs text-emerald-800 mt-0.5">
                Your onboarding verification has been approved by compliance officer {application.reviewedBy || 'reviewer'}.
              </p>
              {application.reviewerNotes && (
                <p className="text-[11px] text-emerald-700 italic mt-1 bg-emerald-100/60 p-2 rounded">
                  Compliance Officer Note: "{application.reviewerNotes}"
                </p>
              )}
            </div>
          </div>
        )}

        {application.status === 'rejected' && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3">
            <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold text-rose-900">Application Not Approved</h3>
              <p className="text-xs text-rose-800 mt-0.5">
                Reason: {application.rejectionReason || 'Documents did not meet compliance criteria.'}
              </p>
              {application.reviewerNotes && (
                <p className="text-[11px] text-rose-700 italic mt-1 bg-rose-100/60 p-2 rounded">
                  Internal Note: "{application.reviewerNotes}"
                </p>
              )}
            </div>
          </div>
        )}

        {application.status === 'needs_action' && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold text-amber-950">Action Required: Correction Needed</h3>
              <p className="text-xs text-amber-900 mt-0.5">
                {application.actionRequestedNote || 'One or more of your documents failed automated checks. Please review the highlighted issues below and upload a corrected document.'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Document Validation Results & Re-upload Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-850 uppercase tracking-wider">
            Uploaded Documents & AI Verification Results
          </h2>
          <span className="text-xs text-slate-400">
            Re-upload only the flagged documents
          </span>
        </div>

        {['identity', 'address', 'photograph'].map((typeKey) => {
          const docItem = documents.find(d => d.document?.type === typeKey);
          const title = typeKey === 'identity' ? 'Identity Proof (Passport/ID)' :
                        typeKey === 'address' ? 'Proof of Address (Utility Bill/Bank)' : 'Photograph Portrait';
          const desc = typeKey === 'identity' ? 'Must be unexpired with clear photo and name.' :
                       typeKey === 'address' ? 'Issued within the last 180 days.' : 'Single frontal facial portrait.';

          return (
            <DocumentUploadCard
              key={typeKey}
              type={typeKey}
              title={title}
              description={desc}
              currentDoc={docItem?.document}
              validationResult={docItem?.validation}
              onUpload={handleDocumentReupload}
              disabled={application.status === 'approved'}
            />
          );
        })}
      </div>

      {/* Audit Log Timeline */}
      {auditLogs.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-card">
          <h3 className="text-xs font-bold text-slate-850 uppercase tracking-wider mb-4">
            Application Audit Trail
          </h3>
          <div className="space-y-3">
            {auditLogs.map((log, idx) => (
              <div key={idx} className="flex items-start gap-3 text-xs">
                <span className="w-2 h-2 rounded-full bg-[#356AE6] mt-1.5 shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">
                      {log.action.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    By {log.actor} ({log.role})
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicationStatusPage;
