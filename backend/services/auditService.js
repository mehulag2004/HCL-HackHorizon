const AuditLog = require('../models/AuditLog');

const logAudit = async ({ applicationId, actor, role = 'system', action, details = {} }) => {
  try {
    return await AuditLog.create({
      applicationId: String(applicationId),
      actor: String(actor || 'System'),
      role,
      action,
      details,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('[AuditService] Failed to record audit log:', error.message);
  }
};

module.exports = { logAudit };
