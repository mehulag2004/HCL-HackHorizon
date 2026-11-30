const path = require('path');
const fs = require('fs');
const Application = require('../models/Application');
const Document = require('../models/Document');
const ValidationResult = require('../models/ValidationResult');
const { validateDocumentWithAI } = require('../services/aiService');
const { logAudit } = require('../services/auditService');

exports.uploadDocument = async (req, res) => {
  try {
    const { id: applicationId } = req.params;
    const { type } = req.body; // 'identity' | 'address' | 'photograph'
    const file = req.file;

    if (!file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    if (!type || !['identity', 'address', 'photograph'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Valid document type (identity, address, photograph) is required' });
    }

    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (req.user.role === 'customer' && String(application.userId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Check versioning: find existing documents of this type
    const existingVersions = await Document.find({ applicationId, type });
    const nextVersion = existingVersions.length + 1;

    // Mark previous active document inactive
    for (const doc of existingVersions) {
      if (doc.isActive) {
        await Document.findByIdAndUpdate(doc._id, { isActive: false });
      }
    }

    // Create new active document
    const document = await Document.create({
      applicationId,
      type,
      filePath: file.path,
      originalName: file.originalname,
      mimeType: file.mimetype,
      fileSize: file.size,
      version: nextVersion,
      isActive: true,
      uploadedAt: new Date()
    });

    await logAudit({
      applicationId,
      actor: req.user.name,
      role: req.user.role,
      action: 'DOCUMENT_UPLOADED',
      details: {
        documentId: document._id,
        type,
        version: nextVersion,
        originalName: file.originalname
      }
    });

    // -------------------------------------------------------------
    // Execute AI Validation Pipeline immediately
    // -------------------------------------------------------------
    console.log(`[Upload] Running AI validation for document ${document._id} (${type})...`);
    const aiResult = await validateDocumentWithAI({
      filePath: file.path,
      documentType: type,
      formData: application.formData,
      originalName: file.originalname
    });

    // Save validation result
    const validationResult = await ValidationResult.create({
      documentId: document._id,
      applicationId,
      documentType: type,
      qualityScore: aiResult.quality_score || 0,
      ocrConfidence: aiResult.ocr_confidence || 0,
      rawText: aiResult.raw_text || '',
      extractedFields: aiResult.extracted_fields || {},
      checks: aiResult.checks || [],
      issues: aiResult.issues || [],
      suggestions: aiResult.suggestions || [],
      summary: aiResult.summary || '',
      status: aiResult.status || 'fix_needed',
      requiresHumanReview: Boolean(aiResult.requires_human_review),
      qualityMetrics: aiResult.quality_metrics || {}
    });

    await logAudit({
      applicationId,
      actor: 'AI_VALIDATION_ENGINE',
      role: 'system',
      action: 'DOCUMENT_VALIDATED',
      details: {
        documentId: document._id,
        type,
        status: aiResult.status,
        qualityScore: aiResult.quality_score,
        issuesCount: (aiResult.issues || []).length
      }
    });

    // Update application status dynamically if appropriate
    if (aiResult.status === 'fix_needed' || aiResult.status === 'unreadable') {
      if (application.status === 'ready_for_review') {
        await Application.findByIdAndUpdate(applicationId, { status: 'needs_action' });
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Document uploaded and validated successfully',
      document,
      validation: validationResult
    });

  } catch (error) {
    console.error('[DocumentController] Upload error:', error);
    return res.status(500).json({ success: false, message: 'Document upload and validation failed', error: error.message });
  }
};

exports.getApplicationResults = async (req, res) => {
  try {
    const { id: applicationId } = req.params;
    const results = await ValidationResult.find({ applicationId });
    return res.status(200).json({ success: true, results });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Could not fetch results', error: error.message });
  }
};

exports.serveDocumentFile = async (req, res) => {
  try {
    const { id: documentId } = req.params;
    const document = await Document.findById(documentId);

    if (!document) {
      return res.status(404).json({ success: false, message: 'Document record not found' });
    }

    const application = await Application.findById(document.applicationId);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Associated application not found' });
    }

    // Role check: customer must own it, or user is reviewer
    if (req.user.role === 'customer' && String(application.userId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    if (!fs.existsSync(document.filePath)) {
      return res.status(404).json({ success: false, message: 'Document file missing on disk' });
    }

    res.setHeader('Content-Type', document.mimeType || 'image/jpeg');
    res.setHeader('Content-Disposition', `inline; filename="${document.originalName}"`);
    const stream = fs.createReadStream(document.filePath);
    stream.pipe(res);
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Could not serve document', error: error.message });
  }
};
