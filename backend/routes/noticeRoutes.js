const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { getNotices, addNotice, updateNotice, deleteNotice } = require('../controllers/noticeController');

// Public: anyone can view notices
router.get('/', getNotices);

// Protected: only logged-in users (teacher or student) can manage notices
router.post('/', protect, addNotice);
router.put('/:id', protect, updateNotice);
router.delete('/:id', protect, deleteNotice);

module.exports = router;
