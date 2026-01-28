const express = require('express');
const router = express.Router();

const billRoutes = require('./billRoutes');
const connectionRoutes = require('./connectionRoutes');
const complaintRoutes = require('./complaintRoutes');

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Electricity Service is running',
    service: 'electricity',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Mount routes
router.use('/bills', billRoutes);
router.use('/connections', connectionRoutes);
router.use('/complaints', complaintRoutes);

module.exports = router;

const { authenticateOptional } = require('../middleware/auth');

router.use(authenticateOptional);