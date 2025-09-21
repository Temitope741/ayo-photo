const express = require('express');
const { body, validationResult } = require('express-validator');
const emailService = require('../services/emailService');
const router = express.Router();

// Validation rules
const contactValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters')
    .matches(/^[a-zA-Z\s'.-]+$/)
    .withMessage('Name can only contain letters, spaces, apostrophes, periods, and hyphens'),
  
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address')
    .isLength({ max: 254 })
    .withMessage('Email address is too long'),
  
  body('phone')
    .optional()
    .trim()
    .isMobilePhone('any', { strictMode: false })
    .withMessage('Please provide a valid phone number'),
  
  body('service')
    .trim()
    .isIn(['wedding', 'portrait', 'commercial', 'event', 'other'])
    .withMessage('Please select a valid service type'),
  
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid date')
    .custom((value) => {
      if (value && new Date(value) < new Date()) {
        throw new Error('Date cannot be in the past');
      }
      return true;
    }),
  
  body('message')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Message must be between 10 and 2000 characters')
];

// POST /api/contacts - Submit contact form
router.post('/', contactValidation, async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Please check your form inputs',
        errors: errors.array(),
        error: 'VALIDATION_ERROR'
      });
    }

    const { name, email, phone, service, date, message } = req.body;

    // Generate unique contact ID
    const contactId = `CONTACT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Prepare email data
    const emailData = {
      contactId,
      name,
      email,
      phone: phone || 'Not provided',
      service,
      date: date || 'Not specified',
      message,
      submittedAt: new Date().toISOString()
    };

    console.log('Processing contact form submission:', {
      contactId,
      name,
      email,
      service,
      timestamp: emailData.submittedAt
    });

    // Send email
    const emailResult = await emailService.sendContactEmail(emailData);

    if (emailResult.success) {
      res.status(200).json({
        success: true,
        message: 'Thank you for your inquiry! I\'ll get back to you within 24 hours.',
        contactId,
        warning: emailResult.warning || null
      });
    } else {
      // Email failed but don't expose internal errors to client
      console.error('Email sending failed:', emailResult.error);
      
      res.status(500).json({
        success: false,
        message: 'Your message was received but there was an issue sending the notification. I\'ll still respond to your inquiry.',
        contactId,
        error: 'EMAIL_DELIVERY_ISSUE'
      });
    }

  } catch (error) {
    console.error('Contact route error:', error);
    
    res.status(500).json({
      success: false,
      message: 'An unexpected error occurred. Please try again later.',
      error: process.env.NODE_ENV === 'production' ? 'INTERNAL_ERROR' : error.message
    });
  }
});

// GET /api/contacts/test - Test endpoint
router.get('/test', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Contact routes are working correctly',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;