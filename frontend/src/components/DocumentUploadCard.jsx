import React, { useState, useRef } from 'react';
import {
  UploadCloud, FileText, CheckCircle2, AlertCircle, ShieldAlert,
  ChevronDown, ChevronUp, RefreshCw, Eye, Sparkles, Check, X
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import toast from 'react-hot-toast';

const DocumentUploadCard = ({
  type, // 'identity' | 'address' | 'photograph'
  title,
  description,
  acceptedFormats = 'JPG, PNG, PDF up to 10MB',
  currentDoc,
  validationResult,
  onUpload, // async (file, type) => returns result
  disabled = false
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressStep, setProgressStep] = useState('');
  const [showExtracted, setShowExtracted] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);

  const processingSteps = [
    'Checking image quality (resolution, blur, lighting)...',
    'Extracting document text with OCR...',
    'Identifying structured document fields...',
    'Comparing information with application data...',
    'Generating validation feedback...'
  ];

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files[0];
    if (file) processUpload(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) processUpload(file);
  };

  const processUpload = async (file) => {
    // Basic validation
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File exceeds 10MB maximum size');
      return;
    }

    // Set preview URL
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    setIsProcessing(true);

    // Animate through pipeline stages for authentic user feedback
    let stepIndex = 0;
    setProgressStep(processingSteps[0]);
    const stepInterval = setInterval(() => {
      stepIndex++;
      if (stepIndex < processingSteps.length) {
        setProgressStep(processingSteps[stepIndex]);
      }
    }, 700);

    try {
      await onUpload(file, type);
      toast.success(`${title} verified by AI!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      clearInterval(stepInterval);
      setIsProcessing(false);
      setProgressStep('');
    }
  };

  const status = validationResult?.status; // 'passed' | 'fix_needed' | 'unreadable'
  const qualityScore = validationResult?.qualityScore;
  const issues = validationResult?.issues || [];
  const suggestions = validationResult?.suggestions || [];
  const extracted = validationResult?.extractedFields || {};
  const checks = validationResult?.checks || [];

  return (
    <div className={`bg-white rounded-xl border transition-all ${
      status === 'passed' ? 'border-emerald-200 shadow-sm' :
      status === 'fix_needed' ? 'border-amber-300 shadow-sm' :
      status === 'unreadable' ? 'border-rose-300 shadow-sm' :
      'border-slate-200 hover:border-slate-300'
    }`}>
      {/* Header */}
      <div className="p-5 border-b border-slate-100 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-slate-850 text-base">{title}</h3>
            {status && <StatusBadge status={status} size="sm" />}
          </div>
          <p className="text-xs text-slate-500 mt-1">{description}</p>
        </div>
        {qualityScore !== undefined && (
          <div className="text-right">
            <span className="text-[11px] text-slate-400 font-medium block">Quality Score</span>
            <span className={`text-sm font-bold ${
              qualityScore >= 80 ? 'text-emerald-600' :
              qualityScore >= 60 ? 'text-amber-600' : 'text-rose-600'
            }`}>
              {qualityScore} / 100
            </span>
          </div>
        )}
      </div>

      <div className="p-5">
        {/* Processing State */}
        {isProcessing ? (
          <div className="py-8 px-4 flex flex-col items-center justify-center text-center bg-blue-50/50 rounded-lg border border-blue-100">
            <div className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-[#356AE6] animate-spin mb-4" />
            <div className="flex items-center gap-2 text-sm font-semibold text-[#142B4A]">
              <Sparkles className="w-4 h-4 text-[#356AE6] animate-pulse" />
              <span>AI Validation Pipeline Running</span>
            </div>
            <p className="text-xs text-slate-500 mt-2 transition-all duration-300 max-w-sm">
              {progressStep}
            </p>
          </div>
        ) : currentDoc || validationResult ? (
          /* Document Uploaded State */
          <div className="space-y-4">
            {/* Preview Banner */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200/80">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100/70 text-[#356AE6] flex items-center justify-center font-bold">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800 line-clamp-1">
                    {currentDoc?.originalName || `${type}_document.jpg`}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Version v{currentDoc?.version || 1} &bull; Uploaded {new Date(currentDoc?.uploadedAt || Date.now()).toLocaleTimeString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Replace
                </button>
              </div>
            </div>

            {/* Validation Outcome Banner */}
            {status === 'passed' && (
              <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-emerald-900">Verification Passed</h4>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    {validationResult?.summary || 'Document is sharp, unexpired, and details match your application.'}
                  </p>
                </div>
              </div>
            )}

            {status === 'fix_needed' && (
              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-300 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div className="space-y-1.5 text-xs text-amber-900">
                  <h4 className="font-bold text-amber-950">Action Needed on this Document</h4>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {issues.map((issue, idx) => (
                      <li key={idx} className="font-medium">{issue}</li>
                    ))}
                  </ul>
                  {suggestions.length > 0 && (
                    <div className="pt-1 text-[11px] text-amber-800">
                      <span className="font-semibold">Suggested Action: </span>
                      {suggestions[0]}
                    </div>
                  )}
                </div>
              </div>
            )}

            {status === 'unreadable' && (
              <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-300 flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs text-rose-900">
                  <h4 className="font-bold text-rose-950">Unreadable Document</h4>
                  <p className="font-medium">
                    {validationResult?.summary || 'We could not clearly extract text from this document. Please upload a clear photo.'}
                  </p>
                  {suggestions.length > 0 && (
                    <p className="text-[11px] text-rose-800 pt-0.5">
                      Recommendation: {suggestions[0]}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Collapsible Extracted Information Details */}
            {Object.keys(extracted).length > 0 && (
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowExtracted(!showExtracted)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-xs font-semibold text-slate-700 transition-colors"
                >
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#356AE6]" />
                    View AI-Extracted Fields & Rules
                  </span>
                  {showExtracted ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {showExtracted && (
                  <div className="p-3.5 bg-white text-xs space-y-3 divide-y divide-slate-100">
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <span className="text-slate-400 block text-[11px]">Detected Document Type</span>
                        <span className="font-medium text-slate-800 capitalize">
                          {extracted.document_type || 'Unknown'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Extracted Name</span>
                        <span className="font-medium text-slate-800">
                          {extracted.full_name || 'Not detected'}
                        </span>
                      </div>
                      {extracted.date_of_birth && (
                        <div>
                          <span className="text-slate-400 block text-[11px]">Date of Birth</span>
                          <span className="font-medium text-slate-800">{extracted.date_of_birth}</span>
                        </div>
                      )}
                      {extracted.id_number && (
                        <div>
                          <span className="text-slate-400 block text-[11px]">ID Number</span>
                          <span className="font-medium text-slate-800 font-mono">
                            {extracted.id_number.slice(0, -4).replace(/./g, '•') + extracted.id_number.slice(-4)}
                          </span>
                        </div>
                      )}
                      {extracted.expiry_date && (
                        <div>
                          <span className="text-slate-400 block text-[11px]">Expiry Date</span>
                          <span className="font-medium text-slate-800">{extracted.expiry_date}</span>
                        </div>
                      )}
                      {extracted.address && (
                        <div className="col-span-2">
                          <span className="text-slate-400 block text-[11px]">Extracted Address</span>
                          <span className="font-medium text-slate-800">{extracted.address}</span>
                        </div>
                      )}
                    </div>

                    {/* Check items list */}
                    {checks.length > 0 && (
                      <div className="pt-2.5 space-y-1">
                        <span className="text-slate-500 font-semibold text-[11px] uppercase tracking-wider block mb-1">
                          Rule Evaluations
                        </span>
                        {checks.map((chk, i) => (
                          <div key={i} className="flex items-center justify-between text-[11px]">
                            <span className="text-slate-600">{chk.name || chk.rule}</span>
                            <span className={`font-semibold flex items-center gap-1 ${
                              chk.passed ? 'text-emerald-600' : (chk.severity === 'error' ? 'text-rose-600' : 'text-amber-600')
                            }`}>
                              {chk.passed ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                              {chk.passed ? 'PASS' : (chk.severity === 'error' ? 'FAIL' : 'FLAG')}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* Empty / Initial Upload Dropzone */
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
              isDragging
                ? 'border-[#356AE6] bg-blue-50/50'
                : 'border-slate-300 hover:border-slate-400 hover:bg-slate-50/50'
            }`}
          >
            <div className="w-12 h-12 rounded-full bg-blue-50 text-[#356AE6] mx-auto flex items-center justify-center mb-3">
              <UploadCloud className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-850">
              Click to upload or drag & drop
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {acceptedFormats}
            </p>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/jpg,image/webp,application/pdf"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    </div>
  );
};

export default DocumentUploadCard;
