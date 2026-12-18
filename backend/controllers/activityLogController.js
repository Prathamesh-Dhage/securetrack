const ActivityLog = require('../models/ActivityLog');

/**
 * GET /api/activity-logs
 * Returns audit trail records filtered optionally by entityType or action.
 */
async function getActivityLogs(req, res, next) {
  try {
    const { entityType, action, limit = 50 } = req.query;
    const filter = {};

    if (entityType && entityType !== 'All') {
      filter.entityType = entityType;
    }

    if (action && action !== 'All') {
      filter.action = action;
    }

    const parsedLimit = Math.min(Math.max(Number(limit) || 50, 1), 200);

    const [logs, total] = await Promise.all([
      ActivityLog.find(filter)
        .populate('user', 'name email role')
        .sort({ createdAt: -1 })
        .limit(parsedLimit),
      ActivityLog.countDocuments(filter),
    ]);

    return res.status(200).json({ logs, total });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getActivityLogs };
