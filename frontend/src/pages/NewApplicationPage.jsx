import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User, FileText, CheckCircle2, ArrowRight, ArrowLeft,
  Sparkles, ShieldCheck, AlertCircle, Info, UploadCloud
} from 'lucide-react';
import api from '../services/api';
import DocumentUploadCard from '../components/DocumentUploadCard';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';

const NewApplicationPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [applicationId, setApplicationId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    full_name: 'Johnathan Doe',
    date_of_birth: '1990-05-15',
    id_number: 'P98765432',
    address: '742 Evergreen Terrace, Springfield, IL 62704',
    email: 'john.doe@example.com',
    phone: '+1-555-019-2834'
  });

  // Uploaded docs and results
  const [documents, setDocuments] = useState({
    identity: null,
    address: null,
    photograph: null
  });

  const [validations, setValidations] = useState({
    identity: null,
    address: null,
    photograph: null
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFillDemoData = () => {
    setFormData({
      full_name: 'Johnathan Doe',
      date_of_birth: '1990-05-15',
      id_number: 'P98765432',
      address: '742 Evergreen Terrace, Springfield, IL 62704',
      email: 'john.doe@example.com',
      phone: '+1-555-019-2834'
    });
    toast.success('Sample applicant data loaded');
  };

  // Step 1: Create application draft on backend
  const handleProceedToUploads = async (e) => {
    e.preventDefault();
    if (!formData.full_name || !formData.date_of_birth || !formData.id_number || !formData.address) {
      toast.error('Please fill in all personal information fields');
      return;
    }

    setIsSubmitting(true);
    try {
      if (!applicationId) {
        const res = await api.post('/applications', { formData });
        setApplicationId(res.data.application._id);
      } else {
        await api.put(`/applications/${applicationId}`, { formData });
      }
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to initialize application');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 2: Handle document upload
  const handleDocumentUpload = async (file, type) => {
    if (!applicationId) {
      toast.error('Application not initialized');
      return;
    }

    const payload = new FormData();
    payload.append('file', file);
    payload.append('type', type);

    const res = await api.post(`/applications/${applicationId}/documents`, payload, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    const doc = res.data.document;
    const val = res.data.validation;

    setDocuments(prev => ({ ...prev, [type]: doc }));
    setValidations(prev => ({ ...prev, [type]: val }));
    return res.data;
  };

  // Quick preset test document loader for demo convenience
  const handleLoadSampleDocument = async (type, sampleFileName) => {
    try {
      toast.loading(`Loading test ${type} sample...`, { id: 'sample' });
      // Fetch synthetic file from sample_documents directory or create synthetic file blob
      const res = await fetch(`/sample_documents/${sampleFileName}`).catch(() => null);
      let blob;
      if (res && res.ok) {
        blob = await res.blob();
      } else {
        // Fallback synthetic canvas generator
        const canvas = document.createElement('canvas');
        canvas.width = 600;
        canvas.height = 400;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, 600, 400);
        ctx.fillStyle = '#142B4A';
        ctx.font = '20px sans-serif';
        ctx.fillText(`KYC DOCUMENT: ${sampleFileName.toUpperCase()}`, 30, 60);
        ctx.fillText(`NAME: ${formData.full_name}`, 30, 120);
        ctx.fillText(`DOB: ${formData.date_of_birth}`, 30, 160);
        ctx.fillText(`ID: ${formData.id_number}`, 30, 200);
        ctx.fillText(`EXPIRY: 2030-01-01`, 30, 240);
        blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg'));
      }

      const file = new File([blob], sampleFileName, { type: 'image/jpeg' });
      await handleDocumentUpload(file, type);
      toast.success(`Loaded and verified ${sampleFileName}!`, { id: 'sample' });
    } catch (err) {
      toast.error('Sample load error: ' + err.message, { id: 'sample' });
    }
  };

  // Step 3: Final Submission
  const handleSubmitApplication = async () => {
    if (!documents.identity || !documents.address || !documents.photograph) {
      toast.error('Please upload all three required documents before submitting');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.post(`/applications/${applicationId}/submit`);
      toast.success(res.data.message || 'Application submitted successfully!');
      navigate(`/customer/applications/${applicationId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Smart Onboarding
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#356AE6]" />
            <span className="text-xs font-semibold text-[#356AE6]">
              Step {step} of 3
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#142B4A] mt-1">
            {step === 1 && 'Personal Information'}
            {step === 2 && 'Instant AI Document Verification'}
            {step === 3 && 'Review & Final Submission'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {step === 1 && 'Enter your identification data accurately to match your legal documents.'}
            {step === 2 && 'Our AI engine will analyze quality, OCR text, and compare data immediately.'}
            {step === 3 && 'Confirm your details and send your application to the compliance queue.'}
          </p>
        </div>

        {/* Step Indicator Pills */}
        <div className="flex items-center gap-2">
          {[1, 2, 3].map((num) => (
            <div
              key={num}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                step === num
                  ? 'bg-[#356AE6] text-white ring-4 ring-blue-50'
                  : step > num
                  ? 'bg-emerald-500 text-white'
                  : 'bg-slate-100 text-slate-400'
              }`}
            >
              {step > num ? <CheckCircle2 className="w-4 h-4" /> : num}
            </div>
          ))}
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* STEP 1: PERSONAL INFORMATION FORM */}
      {/* ------------------------------------------------------------- */}
      {step === 1 && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-card">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-850">Applicant Details</h2>
            <button
              type="button"
              onClick={handleFillDemoData}
              className="text-xs font-semibold text-[#356AE6] hover:text-blue-700 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Autofill Sample Applicant</span>
            </button>
          </div>

          <form onSubmit={handleProceedToUploads} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Legal Name *
                </label>
                <input
                  type="text"
                  name="full_name"
                  required
                  value={formData.full_name}
                  onChange={handleInputChange}
                  placeholder="e.g. Johnathan Doe"
                  className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#356AE6] focus:ring-2 focus:ring-blue-100 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Date of Birth (YYYY-MM-DD) *
                </label>
                <input
                  type="date"
                  name="date_of_birth"
                  required
                  value={formData.date_of_birth}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#356AE6] focus:ring-2 focus:ring-blue-100 text-slate-800 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Identity Document Number (Passport / DL / National ID) *
                </label>
                <input
                  type="text"
                  name="id_number"
                  required
                  value={formData.id_number}
                  onChange={handleInputChange}
                  placeholder="e.g. P98765432"
                  className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#356AE6] focus:ring-2 focus:ring-blue-100 text-slate-800 uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="+1-555-019-2834"
                  className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#356AE6] focus:ring-2 focus:ring-blue-100 text-slate-800"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Residential Address *
                </label>
                <input
                  type="text"
                  name="address"
                  required
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="e.g. 742 Evergreen Terrace, Springfield, IL 62704"
                  className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#356AE6] focus:ring-2 focus:ring-blue-100 text-slate-800"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="john.doe@example.com"
                  className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#356AE6] focus:ring-2 focus:ring-blue-100 text-slate-800"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-[#356AE6] hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2"
              >
                <span>Continue to Document Upload</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* STEP 2: DOCUMENT UPLOAD & REAL-TIME AI VALIDATION */}
      {/* ------------------------------------------------------------- */}
      {step === 2 && (
        <div className="space-y-6">
          {/* Demo Testing Helper Bar */}
          <div className="p-4 bg-white rounded-2xl border border-blue-200/80 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-[#142B4A]">
                <Sparkles className="w-4 h-4 text-[#356AE6]" />
                <span>One-Click Synthetic Test Scenarios (Hackathon / Demo Mode)</span>
              </div>
              <span className="text-[10px] text-slate-400">Loads real synthetic documents into AI pipeline</span>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleLoadSampleDocument('identity', 'passport_valid.jpg')}
                className="px-2.5 py-1 text-[11px] font-semibold rounded bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
              >
                + Valid Passport (Passes)
              </button>
              <button
                type="button"
                onClick={() => handleLoadSampleDocument('identity', 'passport_expired.jpg')}
                className="px-2.5 py-1 text-[11px] font-semibold rounded bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
              >
                + Expired Passport (Flagged)
              </button>
              <button
                type="button"
                onClick={() => handleLoadSampleDocument('identity', 'passport_blurry.jpg')}
                className="px-2.5 py-1 text-[11px] font-semibold rounded bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
              >
                + Blurry Passport (Unreadable)
              </button>
              <button
                type="button"
                onClick={() => handleLoadSampleDocument('address', 'utility_bill_valid.jpg')}
                className="px-2.5 py-1 text-[11px] font-semibold rounded bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
              >
                + Valid Utility Bill (Passes)
              </button>
              <button
                type="button"
                onClick={() => handleLoadSampleDocument('address', 'utility_bill_old.jpg')}
                className="px-2.5 py-1 text-[11px] font-semibold rounded bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
              >
                + Outdated Address Proof (Flagged)
              </button>
              <button
                type="button"
                onClick={() => handleLoadSampleDocument('photograph', 'portrait_valid.jpg')}
                className="px-2.5 py-1 text-[11px] font-semibold rounded bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
              >
                + Valid Face Portrait (Passes)
              </button>
            </div>
          </div>

          {/* 3 Upload Cards */}
          <div className="space-y-4">
            <DocumentUploadCard
              type="identity"
              title="1. Government Identity Proof"
              description="Passport, Driver's License, or National ID. Must clearly show your full name, photo, and expiry date."
              currentDoc={documents.identity}
              validationResult={validations.identity}
              onUpload={handleDocumentUpload}
            />

            <DocumentUploadCard
              type="address"
              title="2. Proof of Residential Address"
              description="Utility bill (electric/water/gas) or bank statement issued within the last 180 days matching your address."
              currentDoc={documents.address}
              validationResult={validations.address}
              onUpload={handleDocumentUpload}
            />

            <DocumentUploadCard
              type="photograph"
              title="3. Live Face Portrait / Photograph"
              description="Clear, well-lit individual portrait facing camera. White or neutral background recommended."
              currentDoc={documents.photograph}
              validationResult={validations.photograph}
              onUpload={handleDocumentUpload}
            />
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-4">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold transition-all flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Personal Details</span>
            </button>

            <button
              type="button"
              onClick={() => setStep(3)}
              disabled={!documents.identity || !documents.address || !documents.photograph}
              className="px-6 py-2.5 bg-[#356AE6] hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2"
            >
              <span>Review Application</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* STEP 3: REVIEW AND SUBMIT */}
      {/* ------------------------------------------------------------- */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-card space-y-6">
            <div>
              <h2 className="text-sm font-bold text-slate-850 uppercase tracking-wider mb-3">
                1. Personal Information Summary
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-400 block text-[11px]">Full Name</span>
                  <span className="font-bold text-slate-800">{formData.full_name}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Date of Birth</span>
                  <span className="font-bold text-slate-800">{formData.date_of_birth}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">ID Document Number</span>
                  <span className="font-bold text-slate-800 font-mono">{formData.id_number}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-400 block text-[11px]">Residential Address</span>
                  <span className="font-bold text-slate-800">{formData.address}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Email</span>
                  <span className="font-bold text-slate-800">{formData.email}</span>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-bold text-slate-850 uppercase tracking-wider mb-3">
                2. Document Validation Summary
              </h2>
              <div className="space-y-2">
                {[
                  { key: 'identity', label: 'Government Identity Proof', doc: documents.identity, val: validations.identity },
                  { key: 'address', label: 'Proof of Address', doc: documents.address, val: validations.address },
                  { key: 'photograph', label: 'Photograph Portrait', doc: documents.photograph, val: validations.photograph }
                ].map(({ key, label, doc, val }) => (
                  <div
                    key={key}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-800">{label}</p>
                      <p className="text-[11px] text-slate-500">
                        {doc?.originalName || 'No file uploaded'} &bull; Quality Score: {val?.qualityScore || 0}/100
                      </p>
                    </div>
                    {val?.status ? (
                      <StatusBadge status={val.status} />
                    ) : (
                      <span className="text-slate-400">Pending</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Advisory confirmation */}
            <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 text-xs text-slate-600 flex items-start gap-3">
              <Info className="w-5 h-5 text-[#356AE6] shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-[#142B4A]">Submission Declaration</h4>
                <p className="mt-0.5 leading-relaxed">
                  By clicking submit, your application will be routed to a human compliance officer. All automated AI validation scores are advisory to speed up your review.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold transition-all flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Document Upload</span>
              </button>

              <button
                type="button"
                onClick={handleSubmitApplication}
                disabled={isSubmitting}
                className="px-8 py-3 bg-[#356AE6] hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2"
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Submit Application for Review</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewApplicationPage;
