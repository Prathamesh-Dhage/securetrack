const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Incident title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Incident category is required'],
      trim: true,
    },
    severity: {
      type: String,
      enum: {
        values: ['Critical', 'High', 'Medium', 'Low'],
        message: 'Severity must be Critical, High, Medium, or Low',
      },
      required: [true, 'Severity is required'],
    },
    reportedDate: {
      type: Date,
      default: Date.now,
    },
    assignedAnalyst: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    status: {
      type: String,
      enum: {
        values: ['Open', 'Investigating', 'Contained', 'Resolved', 'Closed'],
        message: 'Status must be Open, Investigating, Contained, Resolved, or Closed',
      },
      default: 'Open',
    },
    resolutionNotes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Resolution notes cannot exceed 2000 characters'],
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

incidentSchema.index({ status: 1, severity: 1, reportedDate: -1 });

module.exports = mongoose.model('Incident', incidentSchema);
