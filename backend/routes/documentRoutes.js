const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/:id/file', documentController.serveDocumentFile);

module.exports = router;
