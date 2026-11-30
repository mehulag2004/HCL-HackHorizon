import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck, ArrowRight, Zap, CheckCircle2, Clock,
  Eye, FileText, UserCheck, Lock, Sparkles
} from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-[#F5F7FB] flex flex-col">
      {/* Header */}
      <header className="h-20 bg-white border-b border-slate-200 px-6 sm:px-12 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#142B4A] flex items-center justify-center text-white shadow-sm">
            <ShieldCheck className="w-6 h-6 text-[#38BDF8]" />
          </div>
          <div>
            <span className="font-extrabold text-[#142B4A] text-xl tracking-tight">KYC SmartCheck</span>
            <span className="text-[10px] font-bold text-[#356AE6] bg-blue-50 px-2 py-0.5 rounded-full ml-2">
              Enterprise
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Link
            to="/login"
            className="text-xs font-semibold text-slate-700 hover:text-[#142B4A] transition-colors"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="px-4 py-2 bg-[#356AE6] hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-all flex items-center gap-1.5"
          >
            <span>Get Started</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-6 sm:px-12 max-w-5xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200/60 text-[#356AE6] text-xs font-semibold mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Next-Generation Intelligent Onboarding</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#142B4A] tracking-tight leading-tight">
          Complete Your KYC. <br className="hidden sm:block" />
          <span className="text-[#356AE6]">Without the Back-and-Forth.</span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-[#64748B] max-w-2xl mx-auto leading-relaxed">
          AI-powered document validation that catches blurry, expired, or mismatched documents instantly, helps you fix them on the spot, and accelerates your compliance onboarding.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/login"
            className="w-full sm:w-auto px-7 py-3.5 bg-[#356AE6] hover:bg-blue-700 text-white rounded-xl font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2"
          >
            <span>Launch Live Interactive Demo</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/register"
            className="w-full sm:w-auto px-7 py-3.5 bg-white border border-slate-300 hover:border-slate-400 text-slate-700 rounded-xl font-semibold text-sm transition-all"
          >
            Create Customer Account
          </Link>
        </div>

        {/* Feature Badges */}
        <div className="mt-14 pt-8 border-t border-slate-200/80 grid grid-cols-2 md:grid-cols-4 gap-4 text-left">
          <div className="p-4 bg-white rounded-xl border border-slate-200/60 shadow-card">
            <Zap className="w-5 h-5 text-[#356AE6] mb-2" />
            <h4 className="text-xs font-bold text-[#142B4A]">Instant Feedback</h4>
            <p className="text-[11px] text-slate-500 mt-0.5">Catch errors in &lt;3 seconds during upload.</p>
          </div>
          <div className="p-4 bg-white rounded-xl border border-slate-200/60 shadow-card">
            <Eye className="w-5 h-5 text-emerald-600 mb-2" />
            <h4 className="text-xs font-bold text-[#142B4A]">OpenCV Quality</h4>
            <p className="text-[11px] text-slate-500 mt-0.5">Automatic blur, glare, and resolution check.</p>
          </div>
          <div className="p-4 bg-white rounded-xl border border-slate-200/60 shadow-card">
            <FileText className="w-5 h-5 text-amber-500 mb-2" />
            <h4 className="text-xs font-bold text-[#142B4A]">Smart OCR Matching</h4>
            <p className="text-[11px] text-slate-500 mt-0.5">Deterministic cross-check vs form data.</p>
          </div>
          <div className="p-4 bg-white rounded-xl border border-slate-200/60 shadow-card">
            <UserCheck className="w-5 h-5 text-[#142B4A] mb-2" />
            <h4 className="text-xs font-bold text-[#142B4A]">Human-In-The-Loop</h4>
            <p className="text-[11px] text-slate-500 mt-0.5">Advisory AI; final sign-off by reviewer.</p>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-16 bg-white border-y border-slate-200 px-6 sm:px-12">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#142B4A]">
              How KYC SmartCheck Works
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Three streamlined steps from upload to reviewer sign-off.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="relative p-6 rounded-2xl bg-[#F5F7FB] border border-slate-200">
              <span className="w-8 h-8 rounded-full bg-[#142B4A] text-white flex items-center justify-center font-bold text-xs mb-4">
                1
              </span>
              <h3 className="font-bold text-slate-850 text-base">Upload Your Documents</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Provide your identity document, address proof, and portrait photograph directly through our secure drag-and-drop portal.
              </p>
            </div>

            <div className="relative p-6 rounded-2xl bg-[#F5F7FB] border border-slate-200">
              <span className="w-8 h-8 rounded-full bg-[#356AE6] text-white flex items-center justify-center font-bold text-xs mb-4">
                2
              </span>
              <h3 className="font-bold text-slate-850 text-base">Instant AI Validation</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Computer vision and OCR analyze blur, detect expiration, and cross-reference names immediately. Fix any issues on the spot!
              </p>
            </div>

            <div className="relative p-6 rounded-2xl bg-[#F5F7FB] border border-slate-200">
              <span className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs mb-4">
                3
              </span>
              <h3 className="font-bold text-slate-850 text-base">Reviewer Fast-Track</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Your clean application arrives at the reviewer dashboard ready for final human approval without weeks of back-and-forth delays.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Compliance & Privacy Disclaimer */}
      <section className="py-12 px-6 sm:px-12 max-w-4xl mx-auto text-center text-xs text-slate-500 space-y-2">
        <div className="flex items-center justify-center gap-2 font-semibold text-slate-700">
          <Lock className="w-4 h-4 text-emerald-600" />
          <span>Security & Compliance Standard</span>
        </div>
        <p>
          AI validation is strictly advisory assistance and does not constitute legally binding KYC approval. In compliance with financial regulations, final approval or rejection decisions rest exclusively with human compliance officers. All demo documents use synthetic data.
        </p>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-6 bg-white border-t border-slate-200 text-center text-xs text-slate-400">
        <p>&copy; 2026 KYC SmartCheck Systems Inc. Built for Enterprise Smart Onboarding.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
