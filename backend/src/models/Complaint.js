
const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      unique: true,
      trim: true
    },

    title: {
      type: String,
      required: [true, 'Complaint title is required'],
      trim: true,
      minlength: 5,
      maxlength: 100
    },

    category: {
      type: String,
      required: [true, 'Complaint category is required'],
      enum: [
        'POTHOLE',
        'GARBAGE',
        'STREETLIGHT',
        'WATER_LEAKAGE',
        'DRAINAGE',
        'OTHER'
      ]
    },

    description: {
      type: String,
      required: [true, 'Complaint description is required'],
      trim: true,
      minlength: 10,
      maxlength: 1000
    },

    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },

      coordinates: {
        type: [Number],
        required: [true, 'Location coordinates are required'],
        validate: {
          validator: function (coordinates) {
            return (
              coordinates.length === 2 &&
              coordinates[0] >= -180 &&
              coordinates[0] <= 180 &&
              coordinates[1] >= -90 &&
              coordinates[1] <= 90
            );
          },
          message: 'Coordinates must contain valid longitude and latitude'
        }
      },

      address: {
        type: String,
        trim: true
      }
    },

    imageUrls: {
      type: [String],
      default: []
    },

    status: {
      type: String,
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
      ],
      default: 'SUBMITTED'
    },

    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
      default: 'MEDIUM'
    },

    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    assignedDepartment: {
      type: String,
      trim: true,
      default: null
    },

    assignedWorker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Generate a unique complaint reference
complaintSchema.pre('validate', async function () {
  if (!this.complaintId && this.isNew) {
    this.complaintId =
      'CP-' + Date.now() + '-' +
      Math.floor(1000 + Math.random() * 9000);
  }
});

// Geospatial index for nearby complaints
complaintSchema.index({
  location: '2dsphere'
});

module.exports = mongoose.model('Complaint', complaintSchema);
