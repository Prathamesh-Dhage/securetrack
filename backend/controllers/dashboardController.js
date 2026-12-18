const Vulnerability = require('../models/Vulnerability');
const Incident = require('../models/Incident');
const RiskAssessment = require('../models/RiskAssessment');

const SEVERITY_ORDER = ['Critical', 'High', 'Medium', 'Low'];
const INCIDENT_STATUS_ORDER = ['Open', 'Investigating', 'Contained', 'Resolved', 'Closed'];
const RISK_LEVEL_ORDER = ['Low', 'Medium', 'High', 'Critical'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatMonthLabel(year, month) {
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

/**
 * GET /api/dashboard/summary
 * Aggregates real-time metrics from MongoDB for the main dashboard.
 */
async function getDashboardSummary(req, res, next) {
  try {
    const [
      totalVulnerabilities,
      criticalVulnerabilities,
      highRiskVulnerabilities,
      openIncidents,
      resolvedIncidents,
      severityAgg,
      monthlyAgg,
      riskAvgAgg,
      recentIncidents,
      latestVulnerabilities,
    ] = await Promise.all([
      Vulnerability.countDocuments(),
      Vulnerability.countDocuments({ severity: 'Critical' }),
      Vulnerability.countDocuments({ severity: 'High' }),
      Incident.countDocuments({ status: { $in: ['Open', 'Investigating', 'Contained'] } }),
      Incident.countDocuments({ status: { $in: ['Resolved', 'Closed'] } }),
      Vulnerability.aggregate([{ $group: { _id: '$severity', count: { $sum: 1 } } }]),
      Incident.aggregate([
        {
          $group: {
            _id: {
              year: { $year: '$reportedDate' },
              month: { $month: '$reportedDate' },
            },
            incidents: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
      RiskAssessment.aggregate([{ $group: { _id: null, avgScore: { $avg: '$riskScore' } } }]),
      Incident.find()
        .populate('assignedAnalyst', 'name email')
        .sort({ reportedDate: -1, createdAt: -1 })
        .limit(5),
      Vulnerability.find()
        .populate('assignedAnalyst', 'name email')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const severityMap = new Map(severityAgg.map((item) => [item._id, item.count]));
    const severityDistribution = SEVERITY_ORDER.map((severity) => ({
      severity,
      count: severityMap.get(severity) || 0,
    })).filter((item) => item.count > 0);

    const monthlyIncidentTrend = monthlyAgg.map((item) => ({
      month: formatMonthLabel(item._id.year, item._id.month),
      incidents: item.incidents,
    }));

    const overallRiskScore = riskAvgAgg.length
      ? Number(riskAvgAgg[0].avgScore.toFixed(1))
      : 0;

    return res.status(200).json({
      stats: {
        totalVulnerabilities,
        criticalVulnerabilities,
        highRiskVulnerabilities,
        openIncidents,
        resolvedIncidents,
        overallRiskScore,
      },
      severityDistribution,
      monthlyIncidentTrend,
      recentIncidents,
      latestVulnerabilities,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/dashboard/analytics
 * Aggregates detailed datasets from MongoDB for the Security Analytics page.
 */
async function getAnalyticsData(req, res, next) {
  try {
    const [
      severityAgg,
      incidentStatusAgg,
      monthlyTrendAgg,
      riskLevelAgg,
      resolvedCount,
      unresolvedCount,
    ] = await Promise.all([
      Vulnerability.aggregate([{ $group: { _id: '$severity', count: { $sum: 1 } } }]),
      Incident.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Incident.aggregate([
        {
          $group: {
            _id: {
              year: { $year: '$reportedDate' },
              month: { $month: '$reportedDate' },
            },
            total: { $sum: 1 },
            resolved: {
              $sum: {
                $cond: [{ $in: ['$status', ['Resolved', 'Closed']] }, 1, 0],
              },
            },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
      RiskAssessment.aggregate([{ $group: { _id: '$riskLevel', count: { $sum: 1 } } }]),
      Incident.countDocuments({ status: { $in: ['Resolved', 'Closed'] } }),
      Incident.countDocuments({ status: { $in: ['Open', 'Investigating', 'Contained'] } }),
    ]);

    const sevMap = new Map(severityAgg.map((i) => [i._id, i.count]));
    const vulnerabilitiesBySeverity = SEVERITY_ORDER.map((severity) => ({
      severity,
      count: sevMap.get(severity) || 0,
    }));

    const statusMap = new Map(incidentStatusAgg.map((i) => [i._id, i.count]));
    const incidentsByStatus = INCIDENT_STATUS_ORDER.map((status) => ({
      status,
      count: statusMap.get(status) || 0,
    }));

    const monthlyIncidentTrends = monthlyTrendAgg.map((item) => ({
      month: formatMonthLabel(item._id.year, item._id.month),
      total: item.total,
      resolved: item.resolved,
    }));

    const riskMap = new Map(riskLevelAgg.map((i) => [i._id, i.count]));
    const riskDistribution = RISK_LEVEL_ORDER.map((riskLevel) => ({
      riskLevel,
      count: riskMap.get(riskLevel) || 0,
    }));

    const resolvedVsUnresolved = [
      { name: 'Resolved', count: resolvedCount },
      { name: 'Unresolved', count: unresolvedCount },
    ];

    return res.status(200).json({
      vulnerabilitiesBySeverity,
      incidentsByStatus,
      monthlyIncidentTrends,
      riskDistribution,
      resolvedVsUnresolved,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getDashboardSummary,
  getAnalyticsData,
};
