const { body, validationResult } = require('express-validator');

const validateTicket = [
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required')
    .isLength({ max: 100 })
    .withMessage('Subject cannot exceed 100 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required'),
  body('customerEmail')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please provide a valid email address'),
  body('priority')
    .trim()
    .notEmpty()
    .withMessage('Priority is required')
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Priority must be low, medium, high, or urgent'),
  
  // Custom middleware to handle results
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const firstError = errors.array()[0];
      let errorMsg = firstError.msg;
      
      // Map to exact QA expected messages where applicable
      if (firstError.path === 'customerEmail' && errorMsg === 'Please provide a valid email address') {
        errorMsg = 'Invalid email format';
      }
      
      return res.status(400).json({ error: errorMsg });
    }
    next();
  }
];

module.exports = {
  validateTicket
};
