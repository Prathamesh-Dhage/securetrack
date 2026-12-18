const ActivityLog = require('../models/ActivityLog');

/**
 * Records an audit trail event in MongoDB ActivityLog collection.
 */
async function logActivity({ user, action, entityType, entityId = null, details, ipAddress = '' }) {
  try {
    if (!user || !user._id) return null;

    return await ActivityLog.create({
      user: user._id,
      userName: user.name,
      userRole: user.role,
      action,
      entityType,
      entityId,
      details,
      ipAddress,
    });
  } catch (err) {
    console.error('ActivityLog write error:', err.message);
    return null;
  }
}

module.exports = logActivity;
