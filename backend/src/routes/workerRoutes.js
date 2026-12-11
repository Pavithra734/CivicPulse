
const express = require('express');

const {
  getMyAssignments,
  updateAssignmentStatus,
  getAvailableWorkers
} = require('../controllers/workerController');

const {
  protect,
  authorize
} = require('../middleware/authMiddleware');

const router = express.Router();

// Admin: View available field workers
router.get(
  '/available',
  protect,
  authorize('ADMIN'),
  getAvailableWorkers
);

// Worker: View assigned complaints
router.get(
  '/assignments',
  protect,
  authorize('WORKER'),
  getMyAssignments
);

// Worker: Update assigned complaint status
router.patch(
  '/assignments/:id/status',
  protect,
  authorize('WORKER'),
  updateAssignmentStatus
);

module.exports = router;
