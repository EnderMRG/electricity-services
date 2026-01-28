const express = require('express');
const router = express.Router();
const billController = require('../controllers/billController');
const { authenticateOptional, authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validator');

// --------------------
// PUBLIC / KIOSK (READ-ONLY)
// --------------------
router.get(
  '/connection/:connectionId/current',
  authenticateOptional,
  billController.getCurrentBill
);

router.get(
  '/connection/:connectionId/history',
  authenticateOptional,
  billController.getBillHistory
);

router.get(
  '/:billNumber',
  authenticateOptional,
  billController.getBillByNumber
);

// --------------------
// ADMIN / INTERNAL
// --------------------
router.post(
  '/generate',
  authenticate,
  validate('generateBill'),
  billController.generateBill
);

module.exports = router;
