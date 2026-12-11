
const Complaint = require('../models/Complaint');
const StatusHistory = require('../models/StatusHistory');

// Citizen confirms that the complaint is resolved
const confirmResolution = async (req, res) => {
  try {
    const complaint = await Complaint.findOne({
      _id: req.params.id,
      reportedBy: req.user.id
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    if (complaint.status !== 'RESOLUTION_SUBMITTED') {
      return res.status(400).json({
        success: false,
        message: 'Only submitted resolutions can be confirmed'
      });
    }

    const previousStatus = complaint.status;

    complaint.status = 'RESOLVED';
    await complaint.save();

    await StatusHistory.create({
      complaint: complaint._id,
      previousStatus,
      newStatus: 'RESOLVED',
      updatedBy: req.user.id,
      remarks: req.body?.remarks || 'Citizen confirmed the resolution'
    });

    res.status(200).json({
      success: true,
      message: 'Complaint resolution confirmed successfully',
      complaint
    });

  } catch (error) {
    console.error('Confirm resolution error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to confirm complaint resolution'
    });
  }
};


// Citizen reopens an unsatisfactory resolution
const reopenComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findOne({
      _id: req.params.id,
      reportedBy: req.user.id
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    if (complaint.status !== 'RESOLUTION_SUBMITTED') {
      return res.status(400).json({
        success: false,
        message: 'Only submitted resolutions can be reopened'
      });
    }

    const previousStatus = complaint.status;

    complaint.status = 'REOPENED';
    await complaint.save();

    await StatusHistory.create({
      complaint: complaint._id,
      previousStatus,
      newStatus: 'REOPENED',
      updatedBy: req.user.id,
      remarks: req.body?.remarks || 'Citizen requested further repair'
    });

    res.status(200).json({
      success: true,
      message: 'Complaint reopened successfully',
      complaint
    });

  } catch (error) {
    console.error('Reopen complaint error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to reopen complaint'
    });
  }
};

module.exports = {
  confirmResolution,
  reopenComplaint
};
