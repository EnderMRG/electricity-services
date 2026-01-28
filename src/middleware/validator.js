const Joi = require('joi');
const { errorResponse } = require('../utils/responseFormatter');

const schemas = {
  // New connection request validation
  newConnection: Joi.object({
    userId: Joi.number().integer().positive().required(),
    consumerName: Joi.string().min(3).max(100).required(),
    address: Joi.string().min(10).max(500).required(),
    connectionType: Joi.string().valid('residential', 'commercial', 'industrial').required(),
    sanctionedLoad: Joi.number().min(1).max(1000).required()
  }),

  // Bill generation validation
  generateBill: Joi.object({
    connectionId: Joi.string().required(),
    billMonth: Joi.string().pattern(/^\d{4}-\d{2}$/).required(),
    currentReading: Joi.number().min(0).required(),
    previousReading: Joi.number().min(0).required()
  }).custom((value, helpers) => {
    if (value.currentReading < value.previousReading) {
      return helpers.error('any.invalid', { 
        message: 'Current reading must be greater than or equal to previous reading' 
      });
    }
    return value;
  }),

  // Complaint registration validation
  complaint: Joi.object({
    connectionId: Joi.string().required(),
    category: Joi.string().valid('power_outage', 'billing_issue', 'meter_fault', 'line_fault', 'other').required(),
    description: Joi.string().min(10).max(1000).required(),
    priority: Joi.string().valid('low', 'medium', 'high', 'critical').optional().default('medium')
  }),

  // Complaint status update validation
  complaintStatus: Joi.object({
    status: Joi.string().valid('open', 'in_progress', 'resolved', 'closed').required(),
    resolutionNotes: Joi.string().max(1000).optional()
  }),

  // Payment status update validation
  paymentUpdate: Joi.object({
    amount: Joi.number().min(0).required(),
    transactionId: Joi.string().required()
  })
};

const validate = (schemaName) => {
  return (req, res, next) => {
    const schema = schemas[schemaName];
    
    if (!schema) {
      console.error(`Validation schema '${schemaName}' not found`);
      return errorResponse(res, 'Internal server error', 500);
    }

    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return errorResponse(res, 'Validation failed', 400, errors);
    }

    // Attach validated data to request
    req.validatedData = value;
    next();
  };
};

module.exports = { validate };