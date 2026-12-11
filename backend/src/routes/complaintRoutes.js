
const express = require('express');

const {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  updateComplaintStatus,
  getComplaintHistory,
  assignComplaint,
  getAllComplaints,
  getAdminComplaintById
} = require('../controllers/complaintController');

const {
  protect,
  authorize
} = require('../middleware/authMiddleware');

const router = express.Router();

// Citizen routes
router.post('/', protect, createComplaint);
router.get('/my', protect, getMyComplaints);

// Admin routes - keep these before generic ID routes
router.get(
  '/admin/all',
  protect,
  authorize('ADMIN'),
  getAllComplaints
);

router.get(
  '/admin/:id',
  protect,
  authorize('ADMIN'),
  getAdminComplaintById
);

// Complaint management
router.patch(
  '/:id/status',
  protect,
  authorize('ADMIN'),
  updateComplaintStatus
);

router.patch(
  '/:id/assign',
  protect,
  authorize('ADMIN'),
  assignComplaint
);

// Complaint history and details
router.get('/:id/history', protect, getComplaintHistory);
router.get('/:id', protect, getComplaintById);

module.exports = router;
