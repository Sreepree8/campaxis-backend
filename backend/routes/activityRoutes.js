const router = require('express').Router();
const { protect, requireRole } = require('../middleware/authMiddleware');
const {
    addActivity, bulkAddActivity,
    getActivity, getMyActivity,
    updateActivity, deleteActivity, deleteBulkActivity
} = require('../controllers/activityController');

router.post('/', protect, requireRole('teacher'), addActivity);
router.post('/bulk', protect, requireRole('teacher'), bulkAddActivity);
router.get('/', protect, requireRole('teacher'), getActivity);
router.put('/:id', protect, requireRole('teacher'), updateActivity);
router.delete('/bulk', protect, requireRole('teacher'), deleteBulkActivity);
router.delete('/:id', protect, requireRole('teacher'), deleteActivity);

router.get('/my', protect, requireRole('student'), getMyActivity);

module.exports = router;
