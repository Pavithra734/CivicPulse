
const Complaint = require('../models/Complaint');
const mongoose = require('mongoose');
const StatusHistory = require('../models/StatusHistory');
const User = require('../models/User');

// 1. Submit a new civic complaint
const createComplaint = async (req, res) => {
  try {
    const {
      title,
      category,
      description,
      location,
      imageUrls,
      priority
    } = req.body;

    const complaint = await Complaint.create({
      title,
      category,
      description,
      location,
      imageUrls,
      priority,
      reportedBy: req.user.id
    });

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      complaint
    });

  } catch (error) {
    console.error('Create complaint error:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Unable to submit complaint'
    });
  }
};


// 2. Get complaints submitted by logged-in citizen
const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({
      reportedBy: req.user.id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: complaints.length,
      complaints
    });

  } catch (error) {
    console.error('Get complaints error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to fetch complaints'
    });
  }
};


// 3. Get a single complaint by ID
const getComplaintById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid complaint ID'
      });
    }

    const complaint = await Complaint.findOne({
      _id: id,
      reportedBy: req.user.id
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    res.status(200).json({
      success: true,
      complaint
    });

  } catch (error) {
    console.error('Get complaint error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to fetch complaint'
    });
  }
};


// 4. Update complaint status (Admin only)
const updateComplaintStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, remarks } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid complaint ID'
      });
    }

    const allowedStatuses = [
      'SUBMITTED',
      'UNDER_REVIEW',
      'APPROVED',
      'ASSIGNED',
      'IN_PROGRESS',
      'RESOLUTION_SUBMITTED',
      'RESOLVED',
      'REJECTED',
      'NEEDS_INFO',
      'REOPENED'
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid complaint status'
      });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    const previousStatus = complaint.status;

    complaint.status = status;
    await complaint.save();

    await StatusHistory.create({
      complaint: complaint._id,
      previousStatus,
      newStatus: status,
      updatedBy: req.user.id,
      remarks
    });

    res.status(200).json({
      success: true,
      message: 'Complaint status updated successfully',
      complaint
    });

  } catch (error) {
    console.error('Update complaint status error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to update complaint status'
    });
  }
};


// 5. Get complaint status history
const getComplaintHistory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid complaint ID'
      });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    // Citizens can only view their own complaint history
    // Admins and workers can view complaint history
    if (
      req.user.role === 'CITIZEN' &&
      complaint.reportedBy.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this history'
      });
    }

    const history = await StatusHistory.find({
      complaint: id
    })
      .populate('updatedBy', 'fullName role')
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: history.length,
      history
    });

  } catch (error) {
    console.error('Get complaint history error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to fetch complaint history'
    });
  }
};


// 6. Assign complaint to a field worker (Admin only)
const assignComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const { workerId, department } = req.body;

    // Validate complaint ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid complaint ID'
      });
    }

    // Validate worker ID
    if (!mongoose.Types.ObjectId.isValid(workerId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid worker ID'
      });
    }

    // Validate department
    if (
      typeof department !== 'string' ||
      !department.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Department is required'
      });
    }

    // Find active worker
    const worker = await User.findOne({
      _id: workerId,
      role: 'WORKER',
      isActive: true
    });

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: 'Active worker not found'
      });
    }

    // Find complaint
    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    // Only approved or already assigned complaints can be assigned
    if (!['APPROVED', 'ASSIGNED'].includes(complaint.status)) {
      return res.status(400).json({
        success: false,
        message: 'Only approved complaints can be assigned'
      });
    }

    const previousStatus = complaint.status;

    // Assign worker and department
    complaint.assignedWorker = worker._id;
    complaint.assignedDepartment = department.trim();
    complaint.status = 'ASSIGNED';

    await complaint.save();

    // Record assignment in status history
    if (previousStatus !== 'ASSIGNED') {
      await StatusHistory.create({
        complaint: complaint._id,
        previousStatus,
        newStatus: 'ASSIGNED',
        updatedBy: req.user.id,
        remarks: `Assigned to ${worker.fullName} - ${department.trim()}`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Complaint assigned successfully',
      complaint
    });

  } catch (error) {
    console.error('Assign complaint error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to assign complaint'
    });
  }
};


// Admin: Get a single complaint with its status history
const getAdminComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('reportedBy', 'fullName email phone')
      .populate('assignedWorker', 'fullName email phone');

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    const history = await StatusHistory.find({
      complaint: complaint._id
    })
      .populate('updatedBy', 'fullName email role')
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      complaint,
      history
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Unable to retrieve complaint details',
      error: error.message
    });
  }
};


// Admin: Get all complaints
const getAllComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate('reportedBy', 'fullName email')
      .populate('assignedWorker', 'fullName email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: complaints.length,
      complaints
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Unable to retrieve complaints',
      error: error.message
    });
  }
};


// 7. Export all controller functions
module.exports = {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  updateComplaintStatus,
  getComplaintHistory,
  assignComplaint,
  getAllComplaints,
  getAdminComplaintById
};