const { createModel } = require('./storeAdapter');

const applicationSchema = {
  userId: { type: String, required: true },
  formData: {
    full_name: { type: String, default: '' },
    date_of_birth: { type: String, default: '' },
    id_number: { type: String, default: '' },
    address: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' }
  },
  status: {
    type: String,
    enum: ['draft', 'needs_action', 'ready_for_review', 'approved', 'rejected'],
    default: 'draft'
  },
  reviewerNotes: { type: String, default: '' },
  rejectionReason: { type: String, default: '' },
  actionRequestedNote: { type: String, default: '' },
  reviewedBy: { type: String, default: null },
  reviewedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
};

module.exports = createModel('Application', applicationSchema);
