const Application = require('../models/Application');
const Document = require('../models/Document');
const ValidationResult = require('../models/ValidationResult');
const AuditLog = require('../models/AuditLog');
const { logAudit } = require('../services/auditService');

exports.createApplication = async (req, res) => {
  try {
    const { formData } = req.body;

    const application = await Application.create({
      userId: req.user._id,
      formData: {
        full_name: formData?.full_name || req.user.name || '',
        date_of_birth: formData?.date_of_birth || '',
        id_number: formData?.id_number || '',
        address: formData?.address || '',
        email: formData?.email || req.user.email || '',
        phone: formData?.phone || ''
      },
      status: 'draft'
    });

    await logAudit({
      applicationId: application._id,
      actor: req.user.name,
      role: req.user.role,
      action: 'APPLICATION_CREATED',
      details: { status: 'draft' }
    });

    return res.status(201).json({
      success: true,
      message: 'KYC Application initialized',
      application
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Could not create application', error: error.message });
  }
};

exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ userId: req.user._id });

    // Enhance each application with document count and validation status summary
    const enhanced = await Promise.all(
      applications.map(async (app) => {
        const docs = await Document.find({ applicationId: app._id, isActive: true });
        const validationResults = await Promise.all(
          docs.map(d => ValidationResult.findOne({ documentId: d._id }))
        );

        return {
          ...app,
          documentsCount: docs.length,
          documents: docs,
          validations: validationResults.filter(Boolean)
        };
      })
    );

    return res.status(200).json({
      success: true,
      applications: enhanced
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Could not fetch applications', error: error.message });
  }
};

exports.getApplicationById = async (req, res) => {
  try {
    const { id } = req.params;
    const application = await Application.findById(id);

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Access control: customer can only see own application, reviewers can see any
    if (req.user.role === 'customer' && String(application.userId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Access denied to this application' });
    }

    // Fetch active documents
    const documents = await Document.find({ applicationId: id, isActive: true });

    // Fetch validation results for all active documents
    const docDetails = await Promise.all(
      documents.map(async (doc) => {
        const validation = await ValidationResult.findOne({ documentId: doc._id });
        // Fetch all prior versions for version history
        const versions = await Document.find({ applicationId: id, type: doc.type });
        return {
          document: doc,
          validation: validation || null,
          history: versions
        };
      })
    );

    // Fetch audit timeline
    const auditLogs = await AuditLog.find({ applicationId: id });
    auditLogs.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    return res.status(200).json({
      success: true,
      application,
      documents: docDetails,
      auditLogs
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Could not fetch application', error: error.message });
  }
};

exports.updateApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const { formData } = req.body;

    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (req.user.role === 'customer' && String(application.userId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const updated = await Application.findByIdAndUpdate(
      id,
      {
        formData: {
          ...application.formData,
          ...formData
        }
      },
      { new: true }
    );

    await logAudit({
      applicationId: id,
      actor: req.user.name,
      role: req.user.role,
      action: 'APPLICATION_UPDATED',
      details: { updatedFields: Object.keys(formData || {}) }
    });

    return res.status(200).json({
      success: true,
      message: 'Application information updated',
      application: updated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Could not update application', error: error.message });
  }
};

exports.submitApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const application = await Application.findById(id);

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (req.user.role === 'customer' && String(application.userId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Check required documents: identity, address, photograph
    const activeDocs = await Document.find({ applicationId: id, isActive: true });
    const uploadedTypes = activeDocs.map(d => d.type);
    const requiredTypes = ['identity', 'address', 'photograph'];

    const missing = requiredTypes.filter(t => !uploadedTypes.includes(t));
    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required documents: ${missing.join(', ')}. Please upload all required documents.`
      });
    }

    // Check validation statuses
    const validations = await Promise.all(
      activeDocs.map(d => ValidationResult.findOne({ documentId: d._id }))
    );

    const hasFixNeeded = validations.some(v => v && v.status === 'fix_needed');
    const hasUnreadable = validations.some(v => v && v.status === 'unreadable');

    let newStatus = 'ready_for_review';
    let message = 'Application successfully submitted and is now Ready for Review by a compliance officer.';

    if (hasFixNeeded || hasUnreadable) {
      newStatus = 'needs_action';
      message = 'Application has documents requiring correction. Please review flagged issues or request human assistance.';
    }

    const updated = await Application.findByIdAndUpdate(
      id,
      { status: newStatus },
      { new: true }
    );

    await logAudit({
      applicationId: id,
      actor: req.user.name,
      role: req.user.role,
      action: 'APPLICATION_SUBMITTED',
      details: { newStatus }
    });

    return res.status(200).json({
      success: true,
      message,
      application: updated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Submission failed', error: error.message });
  }
};
