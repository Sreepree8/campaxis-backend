const router = require('express').Router();
const { protect, requireRole } = require('../middleware/authMiddleware');
const {
    addMarks, bulkAddMarks,
    getMarks, getMyMarks,
    updateMarks, deleteMarks, deleteBulkMarks
} = require('../controllers/marksController');

router.post('/', protect, requireRole('teacher'), addMarks);
router.post('/bulk', protect, requireRole('teacher'), bulkAddMarks);
router.get('/', protect, requireRole('teacher'), getMarks);
router.put('/:id', protect, requireRole('teacher'), updateMarks);
router.delete('/bulk', protect, requireRole('teacher'), deleteBulkMarks);
router.delete('/:id', protect, requireRole('teacher'), deleteMarks);

router.get('/my', protect, requireRole('student'), getMyMarks);

module.exports = router;
