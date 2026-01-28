const express = require('express');
const router = express.Router();
const connectionController = require('../controllers/connectionController');
const { authenticateOptional } = require('../middleware/auth'); // ✅ correct

// Public / kiosk-safe
router.get('/:connectionId', authenticateOptional, connectionController.getConnection);

// Auth-required (user dashboard)
router.get('/citizen', authenticateOptional, connectionController.getCitizenConnections);

// Optional: keep this protected if you want
router.post('/request', authenticateOptional, connectionController.requestNewConnection);

router.get('/:connectionId/analysis', authenticateOptional, connectionController.getConsumptionAnalysis);

module.exports = router;
