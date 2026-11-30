const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const documentController = require('../controllers/documentController');
const { requireAuth } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

router.use(requireAuth);

router.post('/', applicationController.createApplication);
router.get('/', applicationController.getMyApplications);
router.get('/:id', applicationController.getApplicationById);
router.put('/:id', applicationController.updateApplication);
router.post('/:id/submit', applicationController.submitApplication);

// Document upload & results nested under applications as per specification
router.post('/:id/documents', upload.single('file'), documentController.uploadDocument);
router.get('/:id/results', documentController.getApplicationResults);

module.exports = router;
