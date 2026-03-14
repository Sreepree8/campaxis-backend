const router = require('express').Router();
const { protect, requireRole } = require('../middleware/authMiddleware');
const { getMyProfile, getStudentsByClass } = require('../controllers/studentController');

// Student can get own profile
router.get('/me', protect, requireRole('student'), getMyProfile);

// Teacher can list students by class
router.get('/class', protect, requireRole('teacher'), getStudentsByClass);

module.exports = router;
