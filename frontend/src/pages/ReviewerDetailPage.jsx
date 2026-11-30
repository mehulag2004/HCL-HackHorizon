import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FileText, ArrowLeft, CheckCircle2, XCircle, AlertCircle,
  Eye, RefreshCw, ShieldCheck, Sparkles, Check, X,
  Clock, MessageSquare, AlertTriangle
} from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';

const ReviewerDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDocType, setSelectedDocType] = useState('identity');

  // Decision Modal State
  const [decisionModal, setDecisionModal] = useState({
    isOpen: false,
    action: 'approve', // 'approve' | 'reject' | 'request_information'
    notes: '',
    reason: '',
    isSubmitting: false
  });

  const fetchDetails = async () => {
    setIsLoading(true);
    try {
      const res = await api.get(`/reviewer/applications/${id}`);
      setData(res.data);
    } catch (err) {
      toast.error('Failed to load application details: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleDecisionSubmit = async (e) => {
    e.preventDefault();
    const { action, notes, reason } = decisionModal;

    if (action === 'reject' && !reason.trim()) {
      toast.error('A rejection reason is mandatory');
      return;
    }
    if (action === 'request_information' && !reason.trim()) {
      toast.error('Specific instructions are mandatory when requesting information');
      return;
    }

    setDecisionModal(prev => ({ ...prev, isSubmitting: true }));
    try {
      await api.patch(`/reviewer/applications/${id}`, {
        action,
        reviewerNotes: notes,
        rejectionReason: action === 'reject' ? reason : undefined,
        actionRequestedNote: action === 'request_information' ? reason : undefined
      });

      toast.success(`Application marked as ${action.toUpperCase()}!`);
      setDecisionModal({ isOpen: false, action: 'approve', notes: '', reason: '', isSubmitting: false });
      await fetchDetails();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit decision');
    } finally {
      setDecisionModal(prev => ({ ...prev, isSubmitting: false }));
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-200 border-t-[#356AE6] rounded-full animate-spin mb-4" />
        <p className="text-xs text-slate-500 font-medium">Loading application inspection workspace...</p>
      </div>
    );
  }

  if (!data?.application) {
    return (
      <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center">
        <p className="text-sm text-slate-700">Application not found.</p>
        <Link to="/reviewer/dashboard" className="text-xs font-bold text-[#356AE6] mt-2 inline-block">
          Return to Queue
        </Link>
      </div>
    );
  }

  const { application, customer, documents = [], auditLogs = [] } = data;
  const activeDocDetail = documents.find(d => d.document?.type === selectedDocType) || documents[0];
  const activeDoc = activeDocDetail?.document;
  const validation = activeDocDetail?.validation;
  const extracted = validation?.extractedFields || {};
  const checks = validation?.checks || [];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <Link
          to="/reviewer/dashboard"
          className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Application Queue</span>
        </Link>

        {/* Action Decision Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDecisionModal({ isOpen: true, action: 'request_information', notes: '', reason: '', isSubmitting: false })}
            className="px-3.5 py-2 text-xs font-bold rounded-lg border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 transition-colors shadow-sm"
          >
            Request Info / Re-upload
          </button>
          <button
            type="button"
            onClick={() => setDecisionModal({ isOpen: true, action: 'reject', notes: '', reason: '', isSubmitting: false })}
            className="px-3.5 py-2 text-xs font-bold rounded-lg border border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100 transition-colors shadow-sm"
          >
            Reject Application
          </button>
          <button
            type="button"
            onClick={() => setDecisionModal({ isOpen: true, action: 'approve', notes: '', reason: '', isSubmitting: false })}
            className="px-4 py-2 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-sm flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Approve Application</span>
          </button>
        </div>
      </div>

      {/* Applicant Overview Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-bold text-slate-400">
              #{String(application._id).slice(-8)}
            </span>
            <StatusBadge status={application.status} />
            {application.reviewedBy && (
              <span className="text-[11px] text-slate-500">
                &bull; Reviewed by {application.reviewedBy}
              </span>
            )}
          </div>
          <h1 className="text-2xl font-black text-[#142B4A]">
            {application.formData?.full_name || customer?.name}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Email: {application.formData?.email || customer?.email} &bull; DOB: {application.formData?.date_of_birth} &bull; ID: {application.formData?.id_number}
          </p>
        </div>

        {/* Status Alert Banner */}
        {application.rejectionReason && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 max-w-md">
            <span className="font-bold block">Rejection Reason:</span>
            {application.rejectionReason}
          </div>
        )}
        {application.actionRequestedNote && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 max-w-md">
            <span className="font-bold block">Information Requested:</span>
            {application.actionRequestedNote}
          </div>
        )}
      </div>

      {/* Main Inspection Grid (Side-by-Side) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Document Previews & Switcher (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Document Type Selector Tabs */}
          <div className="flex items-center gap-1.5 p-1.5 bg-white rounded-xl border border-slate-200 shadow-card">
            {[
              { id: 'identity', label: 'Identity Proof' },
              { id: 'address', label: 'Address Proof' },
              { id: 'photograph', label: 'Photograph' }
            ].map(tab => {
              const docFound = documents.find(d => d.document?.type === tab.id);
              const valFound = docFound?.validation;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedDocType(tab.id)}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    selectedDocType === tab.id
                      ? 'bg-[#142B4A] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span>{tab.label}</span>
                  {valFound?.status === 'passed' && <Check className="w-3 h-3 text-emerald-400" />}
                  {valFound?.status === 'fix_needed' && <AlertTriangle className="w-3 h-3 text-amber-400" />}
                  {valFound?.status === 'unreadable' && <X className="w-3 h-3 text-rose-400" />}
                </button>
              );
            })}
          </div>

          {/* Visual Document Preview Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-850 text-xs uppercase tracking-wider">
                  Document Preview
                </h3>
                <p className="text-[11px] text-slate-400">
                  {activeDoc?.originalName || 'No document on file'} (v{activeDoc?.version || 1})
                </p>
              </div>

              {activeDoc && (
                <a
                  href={`/api/documents/${activeDoc._id}/file`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1 text-[11px] font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded flex items-center gap-1"
                >
                  <Eye className="w-3 h-3" />
                  Full Size
                </a>
              )}
            </div>

            {/* Document Render Container */}
            <div className="rounded-xl border border-slate-200 bg-slate-100/60 overflow-hidden flex items-center justify-center min-h-[300px] max-h-[420px]">
              {activeDoc ? (
                <img
                  src={`/api/documents/${activeDoc._id}/file`}
                  alt="Document preview"
                  className="w-full h-full object-contain max-h-[400px]"
                  onError={(e) => {
                    // Fallback to sample preview if disk path is mock
                    e.target.onerror = null;
                    e.target.src = `/sample_documents/${activeDoc.originalName}`;
                  }}
                />
              ) : (
                <div className="text-center p-8 text-slate-400 text-xs">
                  <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <span>No document uploaded for this category.</span>
                </div>
              )}
            </div>

            {/* Quality Check Breakdown Box */}
            {validation && (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-700">OpenCV Quality Score</span>
                  <span className={`font-black text-sm ${
                    validation.qualityScore >= 80 ? 'text-emerald-600' :
                    validation.qualityScore >= 60 ? 'text-amber-600' : 'text-rose-600'
                  }`}>
                    {validation.qualityScore} / 100
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-slate-600">
                  <div>
                    <span className="text-slate-400 block">Sharpness (Laplacian)</span>
                    <span className="font-semibold font-mono">
                      {validation.qualityMetrics?.sharpness_laplacian || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Brightness Index</span>
                    <span className="font-semibold font-mono">
                      {validation.qualityMetrics?.brightness_mean || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Side-by-Side Field Comparison & Rule Checks (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Side-by-Side Comparison: Application Form vs Extracted Document */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-850 text-xs uppercase tracking-wider">
                  Field Comparison (Form Data vs OCR Extracted)
                </h3>
                <p className="text-[11px] text-slate-400">
                  Side-by-side verification of applicant information against extracted document values.
                </p>
              </div>
              <StatusBadge status={validation?.status || 'fix_needed'} size="sm" />
            </div>

            <div className="space-y-3 text-xs">
              {/* Field 1: Full Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-slate-400 block text-[11px]">Submitted Application Name</span>
                  <span className="font-bold text-slate-850">{application.formData?.full_name}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">OCR Extracted Name</span>
                  <span className={`font-bold ${
                    extracted.full_name && extracted.full_name.toLowerCase().includes(application.formData?.full_name?.toLowerCase())
                      ? 'text-emerald-700'
                      : extracted.full_name ? 'text-amber-700' : 'text-slate-400'
                  }`}>
                    {extracted.full_name || 'Not detected in document'}
                  </span>
                </div>
              </div>

              {/* Field 2: Date of Birth */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-slate-400 block text-[11px]">Application Date of Birth</span>
                  <span className="font-bold text-slate-850">{application.formData?.date_of_birth}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">OCR Extracted DOB</span>
                  <span className={`font-bold ${
                    extracted.date_of_birth === application.formData?.date_of_birth
                      ? 'text-emerald-700'
                      : extracted.date_of_birth ? 'text-rose-700' : 'text-slate-400'
                  }`}>
                    {extracted.date_of_birth || 'Not present on this document'}
                  </span>
                </div>
              </div>

              {/* Field 3: ID Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-slate-400 block text-[11px]">Application ID Number</span>
                  <span className="font-mono font-bold text-slate-850">{application.formData?.id_number}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">OCR Extracted ID Number</span>
                  <span className="font-mono font-bold text-slate-800">
                    {extracted.id_number || 'Not present on this document'}
                  </span>
                </div>
              </div>

              {/* Field 4: Expiry Date */}
              {extracted.expiry_date && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Document Expiration Date</span>
                    <span className="font-bold text-slate-850">{extracted.expiry_date}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Validity Status</span>
                    <span className={`font-bold ${
                      new Date(extracted.expiry_date) > new Date() ? 'text-emerald-700' : 'text-rose-700'
                    }`}>
                      {new Date(extracted.expiry_date) > new Date() ? 'ACTIVE & VALID' : 'EXPIRED'}
                    </span>
                  </div>
                </div>
              )}

              {/* Field 5: Address */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-slate-400 block text-[11px]">Application Address</span>
                  <span className="font-medium text-slate-800">{application.formData?.address}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">OCR Extracted Address</span>
                  <span className="font-medium text-slate-800">
                    {extracted.address || 'Not present on this document'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Rule Evaluation Checklist */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6 space-y-4">
            <h3 className="font-bold text-slate-850 text-xs uppercase tracking-wider">
              Rule-Based Verification Engine Checklist
            </h3>

            <div className="divide-y divide-slate-100 text-xs">
              {checks.map((chk, idx) => (
                <div key={idx} className="py-2.5 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    {chk.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : chk.severity === 'error' ? (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-bold text-slate-800">{chk.name || chk.rule}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{chk.message}</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    chk.passed
                      ? 'bg-emerald-50 text-emerald-700'
                      : chk.severity === 'error' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'
                  }`}>
                    {chk.passed ? 'PASSED' : (chk.severity === 'error' ? 'FAILED' : 'WARNING')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* AI Explanation & Reviewer Assistant */}
          {validation?.summary && (
            <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-[#142B4A]">
                <Sparkles className="w-4 h-4 text-[#356AE6]" />
                <span>AI Reviewer Assistant Summary</span>
              </div>
              <p className="text-slate-700 leading-relaxed">
                {validation.summary}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Decision Modal */}
      {decisionModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-modal">
            <h3 className="text-base font-bold text-slate-850 capitalize">
              {decisionModal.action === 'approve' && 'Approve KYC Application'}
              {decisionModal.action === 'reject' && 'Reject KYC Application'}
              {decisionModal.action === 'request_information' && 'Request Corrections from Applicant'}
            </h3>

            <p className="text-xs text-slate-500">
              {decisionModal.action === 'approve' && 'Confirm that all documents, identification numbers, and residential records satisfy compliance requirements.'}
              {decisionModal.action === 'reject' && 'Specify the legal reason for rejecting this customer onboarding application.'}
              {decisionModal.action === 'request_information' && 'Provide clear, actionable guidance so the applicant can upload corrected documents.'}
            </p>

            <form onSubmit={handleDecisionSubmit} className="space-y-4 text-xs">
              {/* Mandatory Reason for Reject or Request Info */}
              {decisionModal.action !== 'approve' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {decisionModal.action === 'reject' ? 'Rejection Reason (Mandatory) *' : 'Specific Correction Instructions (Mandatory) *'}
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={decisionModal.reason}
                    onChange={(e) => setDecisionModal(prev => ({ ...prev, reason: e.target.value }))}
                    placeholder="e.g. Identity document appears expired and name differs from application form."
                    className="w-full p-3 rounded-lg border border-slate-300 focus:outline-none focus:border-[#356AE6]"
                  />
                </div>
              )}

              {/* Internal Compliance Notes */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Internal Review Notes (Optional / Audit Record)
                </label>
                <textarea
                  rows={2}
                  value={decisionModal.notes}
                  onChange={(e) => setDecisionModal(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Internal audit notes for compliance log..."
                  className="w-full p-3 rounded-lg border border-slate-300 focus:outline-none focus:border-[#356AE6]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDecisionModal(prev => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={decisionModal.isSubmitting}
                  className={`px-5 py-2 font-bold rounded-lg text-white shadow-sm ${
                    decisionModal.action === 'approve' ? 'bg-emerald-600 hover:bg-emerald-700' :
                    decisionModal.action === 'reject' ? 'bg-rose-600 hover:bg-rose-700' :
                    'bg-amber-600 hover:bg-amber-700'
                  }`}
                >
                  {decisionModal.isSubmitting ? 'Recording Decision...' : 'Confirm Decision'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewerDetailPage;
