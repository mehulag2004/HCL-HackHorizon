const { createModel } = require('./storeAdapter');

const auditLogSchema = {
  applicationId: { type: String, required: true },
  actor: { type: String, required: true },
  role: { type: String, default: 'system' },
  action: { type: String, required: true },
  details: { type: Object, default: {} },
  timestamp: { type: Date, default: Date.now }
};

module.exports = createModel('AuditLog', auditLogSchema);
