const Joi = require('joi');

// User validation schemas
const userSchemas = {
  register: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).required()
      .messages({
        'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
      }),
    role: Joi.string().valid('user', 'admin', 'manager', 'rep').default('user')
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  updateProfile: Joi.object({
    name: Joi.string().min(2).max(100),
    email: Joi.string().email(),
    preferences: Joi.object({
      notifications: Joi.object({
        email: Joi.boolean(),
        push: Joi.boolean(),
        sms: Joi.boolean()
      }),
      timezone: Joi.string(),
      language: Joi.string()
    })
  })
};

// Lead validation schemas
const leadSchemas = {
  create: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().allow(''),
    phone: Joi.string().pattern(/^\+?[\d\s\-\(\)]+$/).required(),
    company: Joi.string().max(200).allow(''),
    industry: Joi.string().valid('technology', 'healthcare', 'finance', 'retail', 'manufacturing', 'education', 'real_estate', 'other'),
    priority: Joi.string().valid('low', 'medium', 'high').default('medium'),
    tags: Joi.array().items(Joi.string()),
    notes: Joi.string().max(1000).allow(''),
    budget: Joi.object({
      amount: Joi.number().min(0),
      currency: Joi.string().default('USD'),
      timeline: Joi.string()
    }),
    painPoints: Joi.string().max(500).allow(''),
    timeToCall: Joi.date()
  }),

  update: Joi.object({
    name: Joi.string().min(2).max(100),
    email: Joi.string().email().allow(''),
    phone: Joi.string().pattern(/^\+?[\d\s\-\(\)]+$/),
    company: Joi.string().max(200).allow(''),
    industry: Joi.string().valid('technology', 'healthcare', 'finance', 'retail', 'manufacturing', 'education', 'real_estate', 'other'),
    status: Joi.string().valid('new', 'contacted', 'qualified', 'not_qualified', 'callback_requested', 'converted', 'do_not_call'),
    priority: Joi.string().valid('low', 'medium', 'high'),
    qualificationScore: Joi.number().min(0).max(100),
    tags: Joi.array().items(Joi.string()),
    notes: Joi.string().max(1000).allow(''),
    budget: Joi.object({
      amount: Joi.number().min(0),
      currency: Joi.string(),
      timeline: Joi.string()
    }),
    painPoints: Joi.string().max(500).allow(''),
    timeToCall: Joi.date(),
    nextFollowUpDate: Joi.date()
  })
};

// Call validation schemas
const callSchemas = {
  initiate: Joi.object({
    leadId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required(),
    phoneNumber: Joi.string().pattern(/^\+?[\d\s\-\(\)]+$/)
  }),

  updateQualification: Joi.object({
    score: Joi.number().min(0).max(100).required(),
    budgetDiscussed: Joi.boolean(),
    timelineDiscussed: Joi.boolean(),
    painPointsIdentified: Joi.boolean(),
    decisionMakerConfirmed: Joi.boolean(),
    nextSteps: Joi.string().max(500)
  })
};

// Validation middleware factory
const createValidationMiddleware = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context?.value
      }));

      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }
    
    next();
  };
};

module.exports = {
  userSchemas,
  leadSchemas,
  callSchemas,
  createValidationMiddleware
};