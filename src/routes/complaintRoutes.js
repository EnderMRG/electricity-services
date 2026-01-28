const express = require('express');
const router = express.Router();
const complaintController = require('../controllers/complaintController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validator');

// Register complaint
router.post('/', validate('complaint'), complaintController.registerComplaint);

// Update complaint status
router.patch('/:complaintNumber/status', authenticate, validate('complaintStatus'), complaintController.updateComplaintStatus);

module.exports = router;