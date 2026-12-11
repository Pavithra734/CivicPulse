
const express = require('express');

const {
  confirmResolution,
  reopenComplaint
} = require('../controllers/citizenController');

const {
  protect,
  authorize
} = require('../middleware/authMiddleware');

const router = express.Router();

// Citizen confirms completed repair
router.patch(
  '/complaints/:id/confirm',
  protect,
  authorize('CITIZEN'),
  confirmResolution
);

// Citizen reopens an unsatisfactory repair
router.patch(
  '/complaints/:id/reopen',
  protect,
  authorize('CITIZEN'),
  reopenComplaint
);

module.exports = router;
