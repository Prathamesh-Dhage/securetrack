const Incident = require('../models/Incident');
const logActivity = require('../utils/logActivity');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const RESOLVED_STATUSES = ['Resolved', 'Closed'];

/**
 * GET /api/incidents
 */
async function getIncidents(req, res, next) {
  try {
    const { search, severity, status } = req.query;
    const filter = {};

    if (severity && severity !== 'All') {
      filter.severity = severity;
    }

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { category: regex }];
    }

    const incidents = await Incident.find(filter)
      .populate('assignedAnalyst', 'name email role')
      .populate('createdBy', 'name email role')
      .sort({ reportedDate: -1, createdAt: -1 });

    return res.status(200).json({ incidents });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/incidents/:id
 */
async function getIncidentById(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate('assignedAnalyst', 'name email role')
      .populate('createdBy', 'name email role');

    if (!incident) {
      return res.status(404).json({ message: 'Incident not found.' });
    }

    return res.status(200).json({ incident });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/incidents
 */
async function createIncident(req, res, next) {
  try {
    const {
      title,
      description,
      category,
      severity,
      reportedDate,
      assignedAnalyst,
      status,
      resolutionNotes,
    } = req.body;

    const initialStatus = status || 'Open';
    const isResolved = RESOLVED_STATUSES.includes(initialStatus);

    const incident = await Incident.create({
      title,
      description,
      category,
      severity,
      reportedDate: reportedDate || Date.now(),
      assignedAnalyst: assignedAnalyst || null,
      status: initialStatus,
      resolutionNotes: resolutionNotes || '',
      resolvedAt: isResolved ? new Date() : null,
      createdBy: req.user._id,
    });

    const populated = await Incident.findById(incident._id)
      .populate('assignedAnalyst', 'name email role')
      .populate('createdBy', 'name email role');

    await logActivity({
      user: req.user,
      action: 'INCIDENT_CREATED',
      entityType: 'Incident',
      entityId: incident._id,
      details: `Reported ${incident.severity} incident "${incident.title}" (${incident.category})`,
      ipAddress: req.ip,
    });

    return res.status(201).json({
      message: 'Security incident reported successfully.',
      incident: populated,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/incidents/:id
 */
async function updateIncident(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ message: 'Incident not found.' });
    }

    const previousStatus = incident.status;
    const allowedFields = [
      'title',
      'description',
      'category',
      'severity',
      'reportedDate',
      'assignedAnalyst',
      'status',
      'resolutionNotes',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        incident[field] =
          field === 'assignedAnalyst' && req.body[field] === '' ? null : req.body[field];
      }
    });

    const becameResolved =
      !RESOLVED_STATUSES.includes(previousStatus) && RESOLVED_STATUSES.includes(incident.status);

    if (RESOLVED_STATUSES.includes(incident.status) && !incident.resolvedAt) {
      incident.resolvedAt = new Date();
    } else if (!RESOLVED_STATUSES.includes(incident.status)) {
      incident.resolvedAt = null;
    }

    await incident.save();

    const populated = await Incident.findById(incident._id)
      .populate('assignedAnalyst', 'name email role')
      .populate('createdBy', 'name email role');

    await logActivity({
      user: req.user,
      action: becameResolved ? 'INCIDENT_RESOLVED' : 'INCIDENT_UPDATED',
      entityType: 'Incident',
      entityId: incident._id,
      details: becameResolved
        ? `Resolved incident "${incident.title}" with status ${incident.status}`
        : `Updated incident "${incident.title}" (Status: ${incident.status})`,
      ipAddress: req.ip,
    });

    return res.status(200).json({
      message: 'Incident updated successfully.',
      incident: populated,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/incidents/:id
 */
async function deleteIncident(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ message: 'Incident not found.' });
    }

    const title = incident.title;
    const incidentId = incident._id;
    await incident.deleteOne();

    await logActivity({
      user: req.user,
      action: 'INCIDENT_DELETED',
      entityType: 'Incident',
      entityId: incidentId,
      details: `Deleted incident "${title}"`,
      ipAddress: req.ip,
    });

    return res.status(200).json({ message: 'Incident deleted successfully.' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
};
