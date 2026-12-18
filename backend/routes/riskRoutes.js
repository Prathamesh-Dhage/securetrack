const express = require('express');
const { body } = require('express-validator');
const {
  getRiskAssessments,
  createRiskAssessment,
  deleteRiskAssessment,
} = require('../controllers/riskController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

const createRiskValidation = [
  body('title').trim().notEmpty().withMessage('Assessment title is required.'),
  body('assetName').trim().notEmpty().withMessage('Asset name is required.'),
  body('likelihood')
    .isInt({ min: 1, max: 5 })
    .withMessage('Likelihood must be an integer between 1 and 5.'),
  body('impact')
    .isInt({ min: 1, max: 5 })
    .withMessage('Impact must be an integer between 1 and 5.'),
];

router.use(protect);

router
  .route('/')
  .get(getRiskAssessments)
  .post(createRiskValidation, validateRequest, createRiskAssessment);

router.delete('/:id', authorize('Admin'), deleteRiskAssessment);

module.exports = router;
