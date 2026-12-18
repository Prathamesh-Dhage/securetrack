const RiskAssessment = require('../models/RiskAssessment');
const { calculateRisk } = require('../utils/riskCalculator');
const logActivity = require('../utils/logActivity');

/**
 * GET /api/risks
 * Lists saved risk assessments sorted newest first.
 */
async function getRiskAssessments(req, res, next) {
  try {
    const assessments = await RiskAssessment.find()
      .populate('assessedBy', 'name email role')
      .populate('relatedVulnerability', 'title severity cveId')
      .sort({ createdAt: -1 });

    return res.status(200).json({ assessments });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/risks
 * Calculates Risk Score = Likelihood x Impact and persists assessment to MongoDB.
 */
async function createRiskAssessment(req, res, next) {
  try {
    const { title, assetName, likelihood, impact, notes, relatedVulnerability } = req.body;
    const { likelihood: l, impact: i, riskScore, riskLevel } = calculateRisk(likelihood, impact);

    const assessment = await RiskAssessment.create({
      title,
      assetName,
      likelihood: l,
      impact: i,
      riskScore,
      riskLevel,
      notes: notes || '',
      relatedVulnerability: relatedVulnerability || null,
      assessedBy: req.user._id,
    });

    const populated = await RiskAssessment.findById(assessment._id)
      .populate('assessedBy', 'name email role')
      .populate('relatedVulnerability', 'title severity cveId');

    await logActivity({
      user: req.user,
      action: 'RISK_ASSESSED',
      entityType: 'RiskAssessment',
      entityId: assessment._id,
      details: `Assessed "${assessment.title}" on ${assessment.assetName} — Score ${riskScore}/25 (${riskLevel})`,
      ipAddress: req.ip,
    });

    return res.status(201).json({
      message: 'Risk assessment saved successfully.',
      assessment: populated,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/risks/:id
 */
async function deleteRiskAssessment(req, res, next) {
  try {
    const assessment = await RiskAssessment.findById(req.params.id);
    if (!assessment) {
      return res.status(404).json({ message: 'Risk assessment not found.' });
    }

    const assessmentId = assessment._id;
    const title = assessment.title;
    await assessment.deleteOne();

    await logActivity({
      user: req.user,
      action: 'RISK_ASSESSMENT_DELETED',
      entityType: 'RiskAssessment',
      entityId: assessmentId,
      details: `Deleted risk assessment "${title}"`,
      ipAddress: req.ip,
    });

    return res.status(200).json({ message: 'Risk assessment deleted successfully.' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getRiskAssessments,
  createRiskAssessment,
  deleteRiskAssessment,
};
