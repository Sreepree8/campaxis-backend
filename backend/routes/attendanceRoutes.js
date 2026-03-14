const router = require('express').Router();
const { protect, requireRole } = require('../middleware/authMiddleware');
const {
    addAttendance, bulkAddAttendance,
    getAttendance, getMyAttendance,
    updateAttendance, deleteAttendance, deleteBulkAttendance
} = require('../controllers/attendanceController');

// Teacher: manage attendance
router.post('/', protect, requireRole('teacher'), addAttendance);
router.post('/bulk', protect, requireRole('teacher'), bulkAddAttendance);
router.get('/', protect, requireRole('teacher'), getAttendance);
router.put('/:id', protect, requireRole('teacher'), updateAttendance);
router.delete('/bulk', protect, requireRole('teacher'), deleteBulkAttendance);
router.delete('/:id', protect, requireRole('teacher'), deleteAttendance);

// Student: view own attendance
router.get('/my', protect, requireRole('student'), getMyAttendance);

module.exports = router;
