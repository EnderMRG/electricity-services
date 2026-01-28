const crypto = require('crypto');

const requestContext = (req, res, next) => {
  // Generate request ID (or accept from gateway)
  req.requestId =
    req.headers['x-request-id'] ||
    `REQ-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;

  // Attach start time
  req.startTime = Date.now();

  // Add request ID to response headers
  res.setHeader('X-Request-ID', req.requestId);

  next();
};

module.exports = requestContext;
