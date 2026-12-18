const mongoose = require('mongoose');

const riskAssessmentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Assessment title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    assetName: {
      type: String,
      required: [true, 'Asset name is required'],
      trim: true,
    },
    likelihood: {
      type: Number,
      required: [true, 'Likelihood is required'],
      min: [1, 'Likelihood must be between 1 and 5'],
      max: [5, 'Likelihood must be between 1 and 5'],
    },
    impact: {
      type: Number,
      required: [true, 'Impact is required'],
      min: [1, 'Impact must be between 1 and 5'],
      max: [5, 'Impact must be between 1 and 5'],
    },
    riskScore: {
      type: Number,
      required: true,
      min: 1,
      max: 25,
    },
    riskLevel: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      required: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
    },
    relatedVulnerability: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vulnerability',
      default: null,
    },
    assessedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

riskAssessmentSchema.index({ riskLevel: 1, createdAt: -1 });

module.exports = mongoose.model('RiskAssessment', riskAssessmentSchema);
