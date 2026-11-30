import React from 'react';
import { Check, Clock, AlertTriangle, X } from 'lucide-react';

const Timeline = ({ currentStatus, auditLogs = [] }) => {
  const steps = [
    { key: 'created', label: 'Application Created', desc: 'Personal details entered' },
    { key: 'uploaded', label: 'Documents Uploaded', desc: 'Identity, Address, Photo' },
    { key: 'validated', label: 'AI Validation', desc: 'Instant quality & OCR check' },
    { key: 'ready', label: 'Ready for Review', desc: 'Queued for compliance' },
    { key: 'decision', label: 'Compliance Decision', desc: 'Approved or Action Needed' },
  ];

  // Determine stage progression index (0 to 4)
  let activeIndex = 1;
  let decisionState = 'pending'; // 'approved' | 'rejected' | 'needs_action'

  if (currentStatus === 'draft') {
    activeIndex = 1;
  } else if (currentStatus === 'needs_action') {
    activeIndex = 2;
    decisionState = 'needs_action';
  } else if (currentStatus === 'ready_for_review') {
    activeIndex = 3;
  } else if (currentStatus === 'approved') {
    activeIndex = 4;
    decisionState = 'approved';
  } else if (currentStatus === 'rejected') {
    activeIndex = 4;
    decisionState = 'rejected';
  }

  return (
    <div className="w-full py-4">
      <div className="flex items-center justify-between relative">
        {/* Connector line */}
        <div className="absolute top-5 left-6 right-6 h-0.5 bg-slate-200 -z-0" />
        <div
          className="absolute top-5 left-6 h-0.5 bg-[#356AE6] transition-all duration-500 -z-0"
          style={{ width: `${(Math.min(activeIndex, 4) / 4) * 88}%` }}
        />

        {steps.map((step, idx) => {
          const isCompleted = idx < activeIndex || (idx === 4 && (currentStatus === 'approved' || currentStatus === 'rejected'));
          const isCurrent = idx === activeIndex;
          const isPending = idx > activeIndex;

          let badgeBg = 'bg-white border-2 border-slate-300 text-slate-400';
          let Icon = Clock;

          if (isCompleted) {
            if (idx === 4 && currentStatus === 'rejected') {
              badgeBg = 'bg-rose-600 border-2 border-rose-600 text-white';
              Icon = X;
            } else {
              badgeBg = 'bg-[#356AE6] border-2 border-[#356AE6] text-white';
              Icon = Check;
            }
          } else if (isCurrent) {
            if (currentStatus === 'needs_action') {
              badgeBg = 'bg-amber-500 border-2 border-amber-500 text-white ring-4 ring-amber-100';
              Icon = AlertTriangle;
            } else {
              badgeBg = 'bg-white border-2 border-[#356AE6] text-[#356AE6] ring-4 ring-blue-50';
              Icon = Clock;
            }
          }

          return (
            <div key={step.key} className="flex flex-col items-center text-center relative z-10 w-28">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${badgeBg}`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className={`mt-2 text-xs font-semibold ${isCurrent ? 'text-[#142B4A]' : isCompleted ? 'text-slate-800' : 'text-slate-400'}`}>
                {step.label}
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5 hidden sm:block">
                {step.desc}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Timeline;
