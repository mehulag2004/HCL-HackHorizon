const { createModel } = require('./storeAdapter');

const documentSchema = {
  applicationId: { type: String, required: true },
  type: {
    type: String,
    enum: ['identity', 'address', 'photograph'],
    required: true
  },
  filePath: { type: String, required: true },
  originalName: { type: String, required: true },
  mimeType: { type: String, default: 'image/jpeg' },
  fileSize: { type: Number, default: 0 },
  version: { type: Number, default: 1 },
  isActive: { type: Boolean, default: true },
  uploadedAt: { type: Date, default: Date.now }
};

module.exports = createModel('Document', documentSchema);
