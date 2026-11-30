const express = require('express');
const router = express.Router();
const reviewerController = require('../controllers/reviewerController');
const { requireAuth, requireRole } = require('../middleware/auth');

// Protect all reviewer endpoints: must be authenticated and have role 'reviewer' or 'admin'
router.use(requireAuth, requireRole(['reviewer', 'admin']));

router.get('/applications', reviewerController.getReviewerApplications);
router.get('/applications/:id', reviewerController.getApplicationDetails);
router.patch('/applications/:id', reviewerController.reviewApplication);
router.get('/analytics', reviewerController.getAnalytics);

module.exports = router;
