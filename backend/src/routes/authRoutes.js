
const express = require('express');

const {
  registerUser,
  loginUser
} = require('../controllers/authController');

const {
  body,
  validationResult
} = require('express-validator');

const router = express.Router();


// Validate registration input
const validateRegistration = [
  body('fullName')
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Name must contain 2 to 60 characters'),

  body('email')
    .trim()
    .isEmail()
    .withMessage('Enter a valid email address'),

  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must contain at least 8 characters'),

  body('phone')
    .optional({ values: 'falsy' })
    .isMobilePhone('any')
    .withMessage('Enter a valid phone number')
];


// Validate login input
const validateLogin = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Enter a valid email address'),

  body('password')
    .notEmpty()
    .withMessage('Password is required')
];


// Handle validation errors
const checkValidation = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }

  next();
};


// Register API
router.post(
  '/register',
  validateRegistration,
  checkValidation,
  registerUser
);


// Login API
router.post(
  '/login',
  validateLogin,
  checkValidation,
  loginUser
);


module.exports = router;
