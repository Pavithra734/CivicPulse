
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

    if (typeof status !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Invalid complaint status'
      });
    }

    // Validate remarks before changing the complaint
    if (
      remarks !== undefined &&
      (typeof remarks !== 'string' || remarks.trim().length > 500)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Remarks must be text and cannot exceed 500 characters'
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

    const allowedTransitions = {
      SUBMITTED: ['UNDER_REVIEW'],
      UNDER_REVIEW: ['APPROVED', 'REJECTED', 'NEEDS_INFO'],
      NEEDS_INFO: ['UNDER_REVIEW'],
      REOPENED: ['UNDER_REVIEW']
    };
    const nextStatuses = Object.prototype.hasOwnProperty.call(
      allowedTransitions,
      previousStatus
    )
      ? allowedTransitions[previousStatus]
      : [];

    if (!nextStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from ${previousStatus} to ${status}`
      });
    }

    const cleanRemarks = remarks?.trim();

    // Create history first so validation failures do not change complaint status
    await StatusHistory.create({
      complaint: complaint._id,
      previousStatus,
      newStatus: status,
      updatedBy: req.user.id,
      remarks: cleanRemarks
    });

    complaint.status = status;
    await complaint.save();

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

    const userId = String(req.user.id);
    const isAdmin = req.user.role === 'ADMIN';
    const isCitizenOwner =
      req.user.role === 'CITIZEN' &&
      complaint.reportedBy &&
      String(complaint.reportedBy) === userId;
    const isAssignedWorker =
      req.user.role === 'WORKER' &&
      complaint.assignedWorker &&
      String(complaint.assignedWorker) === userId;

    if (!isAdmin && !isCitizenOwner && !isAssignedWorker) {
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
    if (typeof department !== 'string' || !department.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Department is required'
      });
    }

    const normalizedDepartment = department.trim();

    if (normalizedDepartment.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Department must not exceed 100 characters'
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

    // Load complaint while preserving original stored field values
    const complaint = await Complaint.findById(id).lean();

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

    // Capture previous assignment details
    const previousWorkerExists =
      Object.prototype.hasOwnProperty.call(
        complaint,
        'assignedWorker'
      );

    const previousWorkerValue = complaint.assignedWorker;

    const previousWorkerId = previousWorkerValue
      ? previousWorkerValue.toString()
      : null;

    const previousDepartmentExists =
      Object.prototype.hasOwnProperty.call(
        complaint,
        'assignedDepartment'
      );

    const previousDepartment = complaint.assignedDepartment;

    const workerChanged =
      previousWorkerId !== worker._id.toString();

    const departmentChanged =
      previousDepartment !== normalizedDepartment;

    // Avoid unnecessary updates and duplicate history
    if (
      complaint.status === 'ASSIGNED' &&
      !workerChanged &&
      !departmentChanged
    ) {
      return res.status(200).json({
        success: true,
        message: 'Complaint assigned successfully',
        complaint
      });
    }

    // Fetch previous worker's name
    let previousWorkerName = 'Unknown worker';

    if (previousWorkerId) {
      const previousAssignment = {
        assignedWorker: previousWorkerValue
      };

      await Complaint.populate(previousAssignment, {
        path: 'assignedWorker',
        select: 'fullName'
      });

      if (
        previousAssignment.assignedWorker &&
        previousAssignment.assignedWorker.fullName
      ) {
        previousWorkerName =
          previousAssignment.assignedWorker.fullName;
      }
    }

    // Prepare previous department label
    const previousDepartmentLabel =
      typeof previousDepartment === 'string' &&
      previousDepartment.trim()
        ? previousDepartment.trim()
        : 'unassigned';

    // Generate assignment history remarks
    let remarks;

    if (complaint.status !== 'ASSIGNED') {
      remarks =
        `Assigned to ${worker.fullName} - ${normalizedDepartment}`;
    } else if (workerChanged && departmentChanged) {
      remarks =
        `Reassigned from ${previousWorkerName} ` +
        `(${previousDepartmentLabel}) to ${worker.fullName} ` +
        `(${normalizedDepartment})`;
    } else if (workerChanged) {
      remarks =
        `Reassigned from ${previousWorkerName} to ${worker.fullName} ` +
        `- ${normalizedDepartment}`;
    } else {
      remarks =
        `Changed department from ${previousDepartmentLabel} ` +
        `to ${normalizedDepartment} for ${previousWorkerName}`;
    }

    // Validate generated remarks
    if (remarks.length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Assignment history remarks must not exceed 500 characters'
      });
    }

    // Prepare history document
    const history = new StatusHistory({
      complaint: complaint._id,
      previousStatus: complaint.status,
      newStatus: 'ASSIGNED',
      updatedBy: req.user.id,
      remarks
    });

    // Validate history before database writes
    try {
      await history.validate();
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    // Save history first
    await history.save();

    // Build conditions to match the exact previous assignment
    const exactFieldConditions = (field, exists, value) => {
      if (!exists) {
        return [
          { [field]: { $exists: false } }
        ];
      }

      if (value === null) {
        return [
          { [field]: null },
          { [field]: { $exists: true } }
        ];
      }

      return [
        { [field]: value }
      ];
    };

    // Conditional update prevents overwriting a concurrent assignment
    const updateFilter = {
      _id: id,
      status: complaint.status,
      $and: [
        ...exactFieldConditions(
          'assignedWorker',
          previousWorkerExists,
          previousWorkerValue
        ),
        ...exactFieldConditions(
          'assignedDepartment',
          previousDepartmentExists,
          previousDepartment
        )
      ]
    };

    let updatedComplaint;

    try {
      updatedComplaint = await Complaint.findOneAndUpdate(
        updateFilter,
        {
          $set: {
            assignedWorker: worker._id,
            assignedDepartment: normalizedDepartment,
            status: 'ASSIGNED'
          }
        },
        {
          new: true,
          runValidators: true
        }
      );
    } catch (error) {
      // The database may have applied the update even if
      // the connection failed before confirmation.
      // Do not delete history when the outcome is uncertain.
      console.error(
        'Complaint assignment update failed after history was saved; ' +
        'the outcome may be uncertain and requires reconciliation:',
        {
          complaintId: id,
          historyId: history._id,
          error
        }
      );

      return res.status(500).json({
        success: false,
        message: 'Unable to assign complaint'
      });
    }

    // Handle concurrent assignment changes
    if (!updatedComplaint) {
      try {
        const deletion = await StatusHistory.deleteOne({
          _id: history._id
        });

        if (deletion.deletedCount !== 1) {
          console.error(
            'Assignment conflict occurred but its history record ' +
            'was not deleted; reconciliation is required:',
            {
              complaintId: id,
              historyId: history._id
            }
          );
        }
      } catch (error) {
        console.error(
          'Unable to delete assignment history after a conditional ' +
          'update conflict; reconciliation is required:',
          {
            complaintId: id,
            historyId: history._id,
            error
          }
        );
      }

      return res.status(409).json({
        success: false,
        message: 'Complaint assignment changed while the request was processed'
      });
    }

    // Successful assignment
    return res.status(200).json({
      success: true,
      message: 'Complaint assigned successfully',
      complaint: updatedComplaint
    });

  } catch (error) {
    console.error('Assign complaint error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to assign complaint'
    });
  }
};


// 7. Admin: Get a single complaint with its status history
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
    console.error('Get admin complaint error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve complaint details'
    });
  }
};


// 8. Admin: Get all complaints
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
    console.error('Get all complaints error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve complaints'
    });
  }
};


// Export all controller functions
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
