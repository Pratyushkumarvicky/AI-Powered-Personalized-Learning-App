const { body, param, query, validationResult } = require('express-validator');

/**
 * Middleware to check validation results
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

/* ---------- Auth Validators ---------- */
const loginValidator = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  validate
];

const registerValidator = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2, max: 100 }),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('role').optional().isIn(['student', 'teacher']).withMessage('Invalid role'),
  validate
];

/* ---------- Course Validators ---------- */
const courseValidator = [
  body('title').trim().notEmpty().withMessage('Course title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be non-negative'),
  validate
];

/* ---------- Lesson Validators ---------- */
const lessonValidator = [
  body('title').trim().notEmpty().withMessage('Lesson title is required'),
  body('content').trim().notEmpty().withMessage('Content is required'),
  body('type').isIn(['text', 'video', 'mixed']).withMessage('Lesson type must be text, video, or mixed'),
  validate
];

/* ---------- Quiz Validators ---------- */
const quizValidator = [
  body('title').trim().notEmpty().withMessage('Quiz title is required'),
  body('course').notEmpty().withMessage('Course ID is required'),
  body('questions').isArray({ min: 1 }).withMessage('At least one question is required'),
  validate
];

module.exports = {
  validate,
  loginValidator,
  registerValidator,
  courseValidator,
  lessonValidator,
  quizValidator
};
