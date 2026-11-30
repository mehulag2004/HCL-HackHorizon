const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://127.0.0.1:5001';

const validateDocumentWithAI = async ({ filePath, documentType, formData, originalName }) => {
  try {
    const form = new FormData();
    form.append('file', fs.createReadStream(filePath));
    form.append('document_type', documentType);
    form.append('form_data', JSON.stringify(formData || {}));
    if (originalName) {
      form.append('original_name', originalName);
    }

    const response = await axios.post(`${AI_SERVICE_URL}/validate`, form, {
      headers: {
        ...form.getHeaders()
      },
      timeout: 25000 // 25s timeout for AI OCR & Vision
    });

    return response.data;
  } catch (error) {
    console.error('[AIService] Call to AI service failed:', error.message);
    if (error.response && error.response.data) {
      console.error('[AIService] Response data:', error.response.data);
      return error.response.data;
    }

    // Return fallback graceful verification result
    return {
      document_type: documentType,
      status: 'fix_needed',
      quality_score: 50,
      ocr_confidence: 0.5,
      extracted_fields: {},
      checks: [
        {
          rule: 'ai_service_availability',
          name: 'AI Engine Connection',
          passed: false,
          severity: 'warning',
          message: 'AI verification engine is starting or temporarily offline. Document queued for human review.'
        }
      ],
      issues: ['AI verification service unavailable at this moment.'],
      suggestions: ['Our human compliance team will manually inspect this document.'],
      summary: 'Automated verification temporarily queued; flagged for human compliance review.',
      requires_human_review: true
    };
  }
};

module.exports = { validateDocumentWithAI };
