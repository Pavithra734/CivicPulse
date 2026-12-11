
const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema(
  {
    complaint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true
    },

    previousStatus: {
      type: String,
      default: null
    },

    newStatus: {
      type: String,
      required: true,
      enum: [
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
      ]
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    remarks: {
      type: String,
      trim: true,
      maxlength: 500
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('StatusHistory', statusHistorySchema);
