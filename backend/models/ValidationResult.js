const { createModel } = require('./storeAdapter');

const validationResultSchema = {
  documentId: { type: String, required: true },
  applicationId: { type: String, required: true },
  documentType: { type: String, required: true },
  qualityScore: { type: Number, default: 0 },
  ocrConfidence: { type: Number, default: 0 },
  rawText: { type: String, default: '' },
  extractedFields: { type: Object, default: {} },
  checks: { type: Array, default: [] },
  issues: { type: Array, default: [] },
  suggestions: { type: Array, default: [] },
  summary: { type: String, default: '' },
  confidence: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['passed', 'fix_needed', 'unreadable'],
    default: 'fix_needed'
  },
  requiresHumanReview: { type: Boolean, default: false },
  qualityMetrics: { type: Object, default: {} },
  createdAt: { type: Date, default: Date.now }
};

module.exports = createModel('ValidationResult', validationResultSchema);
