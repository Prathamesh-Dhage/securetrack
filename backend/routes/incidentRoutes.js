const express = require('express');
const { body } = require('express-validator');
const {
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
} = require('../controllers/incidentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

const createValidation = [
  body('title').trim().notEmpty().withMessage('Incident title is required.'),
  body('description').trim().notEmpty().withMessage('Description is required.'),
  body('category').trim().notEmpty().withMessage('Incident category is required.'),
  body('severity')
    .isIn(['Critical', 'High', 'Medium', 'Low'])
    .withMessage('Severity must be Critical, High, Medium, or Low.'),
  body('status')
    .optional()
    .isIn(['Open', 'Investigating', 'Contained', 'Resolved', 'Closed'])
    .withMessage('Invalid incident status.'),
];

const updateValidation = [
  body('title').optional().trim().notEmpty().withMessage('Incident title cannot be empty.'),
  body('description').optional().trim().notEmpty().withMessage('Description cannot be empty.'),
  body('category').optional().trim().notEmpty().withMessage('Category cannot be empty.'),
  body('severity')
    .optional()
    .isIn(['Critical', 'High', 'Medium', 'Low'])
    .withMessage('Severity must be Critical, High, Medium, or Low.'),
  body('status')
    .optional()
    .isIn(['Open', 'Investigating', 'Contained', 'Resolved', 'Closed'])
    .withMessage('Invalid incident status.'),
];

router.use(protect);

router
  .route('/')
  .get(getIncidents)
  .post(createValidation, validateRequest, createIncident);

router
  .route('/:id')
  .get(getIncidentById)
  .put(updateValidation, validateRequest, updateIncident)
  .delete(authorize('Admin'), deleteIncident);

module.exports = router;
