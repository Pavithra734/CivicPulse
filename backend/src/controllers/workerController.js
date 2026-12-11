
const Complaint = require('../models/Complaint');
const StatusHistory = require('../models/StatusHistory');
const User = require('../models/User');

// Get complaints assigned to the logged-in worker
const getMyAssignments = async (req, res) => {
  try {
    const assignments = await Complaint.find({
      assignedWorker: req.user.id
    })
      .populate('reportedBy', 'fullName email phone')
      .populate('assignedWorker', 'fullName email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: assignments.length,
      assignments
    });

  } catch (error) {
    console.error('Get worker assignments error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to fetch worker assignments'
    });
  }
};


// Worker updates the status of an assigned complaint
const updateAssignmentStatus = async (req, res) => {
  try {
    const { status, remarks } = req.body;
    const { id } = req.params;

    // Validate requested status
    const allowedStatuses = [
      'IN_PROGRESS',
      'RESOLUTION_SUBMITTED'
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Allowed statuses: IN_PROGRESS, RESOLUTION_SUBMITTED'
      });
    }

    // Find only complaints assigned to this worker
    const complaint = await Complaint.findOne({
      _id: id,
      assignedWorker: req.user.id
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Assigned complaint not found'
      });
    }

    const previousStatus = complaint.status;

    // Validate status transitions
    if (
      status === 'IN_PROGRESS' &&
      previousStatus !== 'ASSIGNED'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Only assigned complaints can be marked as in progress'
      });
    }

    if (
      status === 'RESOLUTION_SUBMITTED' &&
      previousStatus !== 'IN_PROGRESS'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Start the work before submitting a resolution'
      });
    }

    // Update complaint status
    complaint.status = status;
    await complaint.save();

    // Record status history
    await StatusHistory.create({
      complaint: complaint._id,
      previousStatus,
      newStatus: status,
      updatedBy: req.user.id,
      remarks: remarks || ''
    });

    res.status(200).json({
      success: true,
      message: 'Complaint status updated successfully',
      complaint
    });

  } catch (error) {
    console.error('Update assignment status error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to update complaint status'
    });
  }
};

// Admin: Get all active field workers
const getAvailableWorkers = async (req, res) => {
  try {
    const workers = await User.find({
      role: 'WORKER',
      isActive: true
    }).select('fullName email phone');

    res.status(200).json({
      success: true,
      count: workers.length,
      workers
    });

  } catch (error) {
    console.error('Get available workers error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to fetch available workers'
    });
  }
};

module.exports = {
  getMyAssignments,
  updateAssignmentStatus,
  getAvailableWorkers
};
